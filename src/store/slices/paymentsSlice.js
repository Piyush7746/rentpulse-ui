import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { paymentsService } from '../../backend/services/payments'
import { createPropertyHistoryRecord, createTenantHistoryRecord } from './historySlice'

// Async thunks
export const fetchPayments = createAsyncThunk(
  'payments/fetchPayments',
  async ({ userId, page = 1, limit = 20, searchTerm = '', sortBy = 'due_date', sortOrder = 'desc', tenantId, propertyId, month }, { rejectWithValue }) => {
    try {
      const result = await paymentsService.fetchPayments({ userId, page, limit, searchTerm, sortBy, sortOrder, tenantId, propertyId, month })
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const createPayment = createAsyncThunk(
  'payments/createPayment',
  async ({ paymentData, userId }, { rejectWithValue, dispatch }) => {
    try {
      const newPayment = await paymentsService.createPayment({ paymentData, userId })

      // Create history records
      if (newPayment) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: newPayment.lease?.property_id,
            tenant_id: newPayment.tenant_id,
            lease_id: newPayment.lease_id,
            activity_type: 'payment_scheduled',
            title: `Payment scheduled from ${newPayment.tenant?.name}`,
            description: `Payment of $${newPayment.amount} due on ${newPayment.due_date}`,
            metadata: { payment_id: newPayment.id, amount: newPayment.amount, due_date: newPayment.due_date }
          },
          userId
        }))
      }

      return newPayment
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const updatePayment = createAsyncThunk(
  'payments/updatePayment',
  async ({ id, paymentData, userId }, { rejectWithValue, dispatch }) => {
    try {
      const updatedPayment = await paymentsService.updatePayment({ id, paymentData })

      // Create history record
      if (updatedPayment && userId) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: updatedPayment.lease?.property_id,
            tenant_id: updatedPayment.tenant_id,
            lease_id: updatedPayment.lease_id,
            activity_type: 'payment_updated',
            title: `Payment updated for ${updatedPayment.tenant?.name}`,
            description: `Payment details modified for $${updatedPayment.amount}`,
            metadata: { payment_id: updatedPayment.id, ...paymentData }
          },
          userId
        }))
      }

      return updatedPayment
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const markPaymentAsPaid = createAsyncThunk(
  'payments/markPaymentAsPaid',
  async (id, { rejectWithValue, dispatch, getState }) => {
    try {
      const updatedPayment = await paymentsService.markPaymentAsPaid(id)

      // Create history records for payment
      const state = getState()
      const userId = state.auth.user?.id

      if (updatedPayment && userId) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: updatedPayment.lease?.property_id,
            tenant_id: updatedPayment.tenant_id,
            lease_id: updatedPayment.lease_id,
            activity_type: 'payment_received',
            title: `Payment received from ${updatedPayment.tenant?.name}`,
            description: `Rent payment of $${updatedPayment.amount} received`,
            metadata: {
              amount: updatedPayment.amount,
              payment_method: updatedPayment.payment_method,
              due_date: updatedPayment.due_date,
              paid_date: updatedPayment.paid_date
            }
          },
          userId
        }))

        dispatch(createTenantHistoryRecord({
          historyData: {
            tenant_id: updatedPayment.tenant_id,
            property_id: updatedPayment.lease?.property_id,
            lease_id: updatedPayment.lease_id,
            activity_type: 'payment_made',
            title: `Payment made for ${updatedPayment.lease?.property?.title}`,
            description: `Rent payment of $${updatedPayment.amount} processed`,
            amount: parseFloat(updatedPayment.amount),
            metadata: {
              payment_method: updatedPayment.payment_method,
              due_date: updatedPayment.due_date,
              paid_date: updatedPayment.paid_date
            }
          },
          userId
        }))
      }

      return updatedPayment
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const deletePayment = createAsyncThunk(
  'payments/deletePayment',
  async ({ id, userId }, { rejectWithValue, dispatch }) => {
    try {
      // Get payment data before deletion
      const paymentData = await paymentsService.getPaymentById(id)

      await paymentsService.deletePayment(id)

      // Create history record
      if (paymentData && userId) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: paymentData.lease?.property_id,
            tenant_id: paymentData.tenant_id,
            lease_id: paymentData.lease_id,
            activity_type: 'payment_deleted',
            title: `Payment record deleted`,
            description: `Payment of $${paymentData.amount} was removed`,
            metadata: { deleted_payment: paymentData }
          },
          userId
        }))
      }

      return id
    } catch (error) {
      // Check for foreign key constraint violation
      if (error.code === '23503') {
        return rejectWithValue('Cannot delete payment because it has associated records. Please delete them first.')
      }
      return rejectWithValue(error.message)
    }
  }
)

const initialState = {
  items: [],
  totalCount: 0,
  totalPaidAmount: 0,
  currentPage: 1,
  sortBy: 'due_date',
  sortOrder: 'desc',
  loading: false,
  loaded: false,
  error: null,
  propertyBreakdown: [], // Add breakdown to state
}

const paymentsSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {
    addPaymentItem: (state, action) => {
      if (!state.items.find(item => item.id === action.payload.id)) {
        state.items.unshift(action.payload)
      }
    },
    clearError: (state) => {
      state.error = null
    },
    setSorting: (state, action) => {
      const { sortBy, sortOrder } = action.payload
      state.sortBy = sortBy
      state.sortOrder = sortOrder
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch payments
      .addCase(fetchPayments.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPayments.fulfilled, (state, action) => {
        state.loading = false
        state.loaded = true
        // If page 1, replace items. If > 1, append? 
        // For standard pagination table, we usually replace.
        // For infinite scroll, we append.
        // Let's assume standard pagination for now.
        state.items = action.payload.items
        state.totalCount = action.payload.count
        state.totalPaidAmount = action.payload.totalPaidAmount || 0
        state.propertyBreakdown = action.payload.propertyBreakdown || [] // Store breakdown
        state.currentPage = action.payload.page
      })
      .addCase(fetchPayments.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Create payment
      .addCase(createPayment.fulfilled, (state, action) => {
        if (!state.items.find(item => item.id === action.payload.id)) {
          state.items.unshift(action.payload)
        }
      })
      .addCase(createPayment.rejected, (state, action) => {
        state.error = action.payload
      })
      // Update payment
      .addCase(updatePayment.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(updatePayment.rejected, (state, action) => {
        state.error = action.payload
      })
      // Mark as paid
      .addCase(markPaymentAsPaid.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(markPaymentAsPaid.rejected, (state, action) => {
        state.error = action.payload
      })
      // Delete payment
      .addCase(deletePayment.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload)
      })
      .addCase(deletePayment.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { clearError, addPaymentItem, setSorting } = paymentsSlice.actions

export const selectOverduePayments = (state) => {
  const today = new Date()
  return state.payments.items.filter(payment => {
    const dueDate = new Date(payment.due_date)
    return payment.status === 'pending' && dueDate < today
  })
}

export default paymentsSlice.reducer