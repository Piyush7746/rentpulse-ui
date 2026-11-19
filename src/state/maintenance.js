import { createAction, createAsyncAction, createReducer, prependIfMissing, replaceById, removeById } from './core'
import { maintenanceService } from '../backend/services/maintenance'
import { createPropertyHistoryRecord } from './history'

// Async actions
export const fetchMaintenanceRequests = createAsyncAction(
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

export const createMaintenanceRequest = createAsyncAction(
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

export const updateMaintenanceRequest = createAsyncAction(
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

export const updateMaintenanceStatus = createAsyncAction(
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

export const deleteMaintenanceRequest = createAsyncAction(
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

// Plain actions
export const addMaintenanceRequest = createAction('maintenance/addMaintenanceRequest')
export const updateMaintenanceRequestItem = createAction('maintenance/updateMaintenanceRequestItem')
export const clearError = createAction('maintenance/clearError')

const initialState = {
  items: [],
  loading: false,
  loaded: false,
  error: null,
}

const setError = (state, action) => ({ ...state, error: action.payload })
const addItem = (state, action) => ({ ...state, items: prependIfMissing(state.items, action.payload) })
const replaceItem = (state, action) => ({ ...state, items: replaceById(state.items, action.payload) })

export default createReducer(initialState, {
  [addMaintenanceRequest.type]: addItem,
  [updateMaintenanceRequestItem.type]: replaceItem,
  [clearError.type]: (state) => ({ ...state, error: null }),

  [fetchMaintenanceRequests.pending]: (state) => ({ ...state, loading: true, error: null }),
  [fetchMaintenanceRequests.fulfilled]: (state, action) => ({ ...state, loading: false, loaded: true, items: action.payload }),
  [fetchMaintenanceRequests.rejected]: (state, action) => ({ ...state, loading: false, error: action.payload }),

  [createMaintenanceRequest.fulfilled]: addItem,
  [createMaintenanceRequest.rejected]: setError,

  [updateMaintenanceRequest.fulfilled]: replaceItem,
  [updateMaintenanceRequest.rejected]: setError,

  [updateMaintenanceStatus.fulfilled]: replaceItem,
  [updateMaintenanceStatus.rejected]: setError,

  [deleteMaintenanceRequest.fulfilled]: (state, action) => ({ ...state, items: removeById(state.items, action.payload) }),
  [deleteMaintenanceRequest.rejected]: setError,
})
