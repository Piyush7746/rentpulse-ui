import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { leasesService } from '../../backend/services/leases'
import { createPropertyHistoryRecord, createTenantHistoryRecord } from './historySlice'
import { addDocument } from './documentsSlice'

// Async thunks
export const fetchLeases = createAsyncThunk(
  'leases/fetchLeases',
  async (userId, { rejectWithValue }) => {
    try {
      const result = await leasesService.fetchLeases(userId)
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const fetchLeaseById = createAsyncThunk(
  'leases/fetchLeaseById',
  async (leaseId, { rejectWithValue }) => {
    try {
      const result = await leasesService.fetchLeaseById(leaseId)
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const fetchPublicLeaseById = createAsyncThunk(
  'leases/fetchPublicLeaseById',
  async (leaseId, { rejectWithValue }) => {
    try {
      const result = await leasesService.fetchPublicLeaseById(leaseId)
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const createLease = createAsyncThunk(
  'leases/createLease',
  async ({ leaseData, userId }, { rejectWithValue, dispatch }) => {
    try {
      const { lease, document } = await leasesService.createLease({ leaseData, userId })

      // Handle lease agreement file if provided (document created in service)
      if (document) {
        dispatch(addDocument(document))
      }

      // Create history records
      if (lease) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: lease.property_id,
            tenant_id: lease.tenant_id,
            lease_id: lease.id,
            activity_type: 'lease_created',
            title: `New lease created for ${lease.tenant?.name}`,
            description: `Lease agreement created for ${lease.property?.address} with monthly rent of $${lease.monthly_rent}`,
            metadata: {
              monthly_rent: lease.monthly_rent,
              security_deposit: lease.security_deposit,
              start_date: lease.start_date,
              end_date: lease.end_date
            }
          },
          userId
        }))

        dispatch(createTenantHistoryRecord({
          historyData: {
            tenant_id: lease.tenant_id,
            property_id: lease.property_id,
            lease_id: lease.id,
            activity_type: 'move_in',
            title: `Moved into ${lease.property?.address}`,
            description: `Tenant moved into property with lease starting ${lease.start_date}`,
            amount: lease.monthly_rent,
            metadata: {
              lease_start: lease.start_date,
              lease_end: lease.end_date,
              security_deposit: lease.security_deposit
            }
          },
          userId
        }))
      }

      return lease
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const updateLease = createAsyncThunk(
  'leases/updateLease',
  async ({ id, leaseData }, { rejectWithValue, dispatch, getState }) => {
    try {
      const { lease, document } = await leasesService.updateLease({ id, leaseData })

      if (document) {
        dispatch(addDocument(document))
      }

      // Create history record for lease update
      const state = getState()
      const userId = state.auth.user?.id

      if (lease && userId) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: lease.property_id,
            tenant_id: lease.tenant_id,
            lease_id: lease.id,
            activity_type: 'lease_updated',
            title: `Lease updated for ${lease.tenant?.name}`,
            description: `Lease agreement updated for ${lease.property?.address}`,
            metadata: lease
          },
          userId
        }))
      }

      return lease
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const deleteLease = createAsyncThunk(
  'leases/deleteLease',
  async ({ id, userId }, { rejectWithValue, dispatch }) => {
    try {
      const enrichedLeaseData = await leasesService.deleteLease(id)

      // Create history records
      if (enrichedLeaseData && userId) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: enrichedLeaseData.property_id,
            tenant_id: enrichedLeaseData.tenant_id,
            lease_id: null,
            activity_type: 'lease_terminated',
            title: `Lease Terminated`,
            description: `Lease for ${enrichedLeaseData.property?.address} was terminated`,
            metadata: { deleted_lease: enrichedLeaseData }
          },
          userId
        }))

        dispatch(createTenantHistoryRecord({
          historyData: {
            tenant_id: enrichedLeaseData.tenant_id,
            property_id: enrichedLeaseData.property_id,
            lease_id: null,
            activity_type: 'move_out',
            title: `Moved out of ${enrichedLeaseData.property?.address}`,
            description: `Lease terminated`,
            amount: 0,
            metadata: { deleted_lease: enrichedLeaseData }
          },
          userId
        }))
      }

      return id
    } catch (error) {
      // Check for foreign key constraint violation
      if (error.code === '23503') {
        return rejectWithValue('Cannot delete lease because it has associated records (payments, etc.). Please delete them first.')
      }
      return rejectWithValue(error.message)
    }
  }
)

export const finalizeTenantSigning = createAsyncThunk(
  'leases/finalizeTenantSigning',
  async ({ leaseId, pdfBytes, tenantSignedAt }, { rejectWithValue, dispatch }) => {
    try {
      const lease = await leasesService.finalizeTenantSigning({ leaseId, pdfBytes, tenantSignedAt })
      return lease
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const finalizePublicTenantSigning = createAsyncThunk(
  'leases/finalizePublicTenantSigning',
  async ({ leaseId, pdfBytes, tenantSignedAt }, { rejectWithValue }) => {
    try {
      const lease = await leasesService.finalizePublicTenantSigning({ leaseId, pdfBytes, tenantSignedAt })
      return lease
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

const initialState = {
  items: [],
  loading: false,
  loaded: false,
  error: null,
}

const leasesSlice = createSlice({
  name: 'leases',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch leases
      .addCase(fetchLeases.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchLeases.fulfilled, (state, action) => {
        state.loading = false
        state.loaded = true
        state.items = action.payload
      })
      .addCase(fetchLeases.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Create lease
      .addCase(createLease.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
      })
      .addCase(createLease.rejected, (state, action) => {
        state.error = action.payload
      })
      // Update lease
      .addCase(updateLease.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(updateLease.rejected, (state, action) => {
        state.error = action.payload
      })
      // Delete lease
      .addCase(deleteLease.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload)
      })
      .addCase(deleteLease.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { clearError } = leasesSlice.actions

export const selectExpiredLeases = (state) => {
  const today = new Date()
  return state.leases.items.filter(lease => {
    const endDate = new Date(lease.end_date)
    // Check if expired AND status is still 'active'
    return endDate < today && lease.status === 'active'
  })
}

export default leasesSlice.reducer