import { createAction, createAsyncAction, createReducer, prependIfMissing, replaceById, removeById } from './core'
import { paymentsService } from '../backend/services/payments'
import { createPropertyHistoryRecord, createTenantHistoryRecord } from './history'

// Async actions
export const fetchPayments = createAsyncAction(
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

export const createPayment = createAsyncAction(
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

export const updatePayment = createAsyncAction(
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

export const markPaymentAsPaid = createAsyncAction(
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

export const deletePayment = createAsyncAction(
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

// Plain actions
export const addPaymentItem = createAction('payments/addPaymentItem')
export const clearError = createAction('payments/clearError')
export const setSorting = createAction('payments/setSorting')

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
  propertyBreakdown: [],
}

const setError = (state, action) => ({ ...state, error: action.payload })
const replaceItem = (state, action) => ({ ...state, items: replaceById(state.items, action.payload) })

export default createReducer(initialState, {
  [addPaymentItem.type]: (state, action) => ({ ...state, items: prependIfMissing(state.items, action.payload) }),
  [clearError.type]: (state) => ({ ...state, error: null }),
  [setSorting.type]: (state, action) => ({ ...state, sortBy: action.payload.sortBy, sortOrder: action.payload.sortOrder }),

  [fetchPayments.pending]: (state) => ({ ...state, loading: true, error: null }),
  // Standard pagination: each page replaces the current items.
  [fetchPayments.fulfilled]: (state, action) => ({
    ...state,
    loading: false,
    loaded: true,
    items: action.payload.items,
    totalCount: action.payload.count,
    totalPaidAmount: action.payload.totalPaidAmount || 0,
    propertyBreakdown: action.payload.propertyBreakdown || [],
    currentPage: action.payload.page,
  }),
  [fetchPayments.rejected]: (state, action) => ({ ...state, loading: false, error: action.payload }),

  [createPayment.fulfilled]: (state, action) => ({ ...state, items: prependIfMissing(state.items, action.payload) }),
  [createPayment.rejected]: setError,

  [updatePayment.fulfilled]: replaceItem,
  [updatePayment.rejected]: setError,

  [markPaymentAsPaid.fulfilled]: replaceItem,
  [markPaymentAsPaid.rejected]: setError,

  [deletePayment.fulfilled]: (state, action) => ({ ...state, items: removeById(state.items, action.payload) }),
  [deletePayment.rejected]: setError,
})

export const selectOverduePayments = (state) => {
  const today = new Date()
  return state.payments.items.filter(payment => {
    const dueDate = new Date(payment.due_date)
    return payment.status === 'pending' && dueDate < today
  })
}
