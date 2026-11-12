import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { maintenanceService } from '../../backend/services/maintenance'
import { createPropertyHistoryRecord } from './historySlice'

// Async thunks
export const fetchMaintenanceRequests = createAsyncThunk(
  'maintenance/fetchMaintenanceRequests',
  async (userId, { rejectWithValue }) => {
    try {
      const result = await maintenanceService.fetchMaintenanceRequests(userId)
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const createMaintenanceRequest = createAsyncThunk(
  'maintenance/createMaintenanceRequest',
  async ({ requestData, userId }, { rejectWithValue, dispatch }) => {
    try {
      const { result, cleanedData } = await maintenanceService.createMaintenanceRequest({ requestData, userId })

      // Create history record
      if (result) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: result.property_id,
            tenant_id: result.tenant_id,
            lease_id: null,
            activity_type: 'maintenance_requested',
            title: `Maintenance Request: ${result.title}`,
            description: result.description,
            metadata: { priority: result.priority, category: result.category, request_id: result.id }
          },
          userId
        }))
      }

      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const updateMaintenanceRequest = createAsyncThunk(
  'maintenance/updateMaintenanceRequest',
  async ({ id, requestData, userId }, { rejectWithValue, dispatch }) => {
    try {
      const { result, cleanedData } = await maintenanceService.updateMaintenanceRequest({ id, requestData })

      // Create history record
      if (result && userId) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: result.property_id,
            tenant_id: result.tenant_id,
            lease_id: null,
            activity_type: 'maintenance_updated',
            title: `Maintenance Updated: ${result.title}`,
            description: `Request details updated`,
            metadata: { request_id: result.id, ...cleanedData }
          },
          userId
        }))
      }

      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const updateMaintenanceStatus = createAsyncThunk(
  'maintenance/updateMaintenanceStatus',
  async ({ id, status, userId }, { rejectWithValue, dispatch, getState }) => {
    try {
      const result = await maintenanceService.updateMaintenanceStatus({ id, status })

      // Create history record
      const state = getState()
      const currentUserId = userId || state.auth.user?.id

      if (result && currentUserId) {
        const activityType = status === 'completed' ? 'maintenance_completed' : 'maintenance_status_changed'
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: result.property_id,
            tenant_id: result.tenant_id,
            lease_id: null,
            activity_type: activityType,
            title: `Maintenance ${status === 'completed' ? 'Completed' : 'Status Changed'}: ${result.title}`,
            description: `Status changed to ${status}`,
            metadata: { request_id: result.id, new_status: status }
          },
          userId: currentUserId
        }))
      }

      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const deleteMaintenanceRequest = createAsyncThunk(
  'maintenance/deleteMaintenanceRequest',
  async ({ id, userId }, { rejectWithValue, dispatch }) => {
    try {
      const requestData = await maintenanceService.deleteMaintenanceRequest(id)

      // Create history record
      if (requestData && userId) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: requestData.property_id,
            tenant_id: requestData.tenant_id,
            lease_id: null,
            activity_type: 'maintenance_deleted',
            title: `Maintenance Request Deleted: ${requestData.title}`,
            description: `Request was removed from the system`,
            metadata: { deleted_request: requestData }
          },
          userId
        }))
      }

      return id
    } catch (error) {
      // Check for foreign key constraint violation
      if (error.code === '23503') {
        return rejectWithValue('Cannot delete maintenance request because it has associated records. Please delete them first.')
      }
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

const maintenanceSlice = createSlice({
  name: 'maintenance',
  initialState,
  reducers: {
    addMaintenanceRequest: (state, action) => {
      if (!state.items.find(item => item.id === action.payload.id)) {
        state.items.unshift(action.payload)
      }
    },
    updateMaintenanceRequestItem: (state, action) => {
      const index = state.items.findIndex(item => item.id === action.payload.id)
      if (index !== -1) {
        state.items[index] = action.payload
      }
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch maintenance requests
      .addCase(fetchMaintenanceRequests.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchMaintenanceRequests.fulfilled, (state, action) => {
        state.loading = false
        state.loaded = true
        state.items = action.payload
      })
      .addCase(fetchMaintenanceRequests.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Create maintenance request
      .addCase(createMaintenanceRequest.fulfilled, (state, action) => {
        if (!state.items.find(item => item.id === action.payload.id)) {
          state.items.unshift(action.payload)
        }
      })
      .addCase(createMaintenanceRequest.rejected, (state, action) => {
        state.error = action.payload
      })
      // Update maintenance request
      .addCase(updateMaintenanceRequest.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(updateMaintenanceRequest.rejected, (state, action) => {
        state.error = action.payload
      })
      // Update status
      .addCase(updateMaintenanceStatus.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(updateMaintenanceStatus.rejected, (state, action) => {
        state.error = action.payload
      })
      // Delete maintenance request
      .addCase(deleteMaintenanceRequest.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload)
      })
      .addCase(deleteMaintenanceRequest.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { clearError, addMaintenanceRequest, updateMaintenanceRequestItem } = maintenanceSlice.actions
export default maintenanceSlice.reducer