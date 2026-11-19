import { createAction, createAsyncAction, createReducer } from './core'
import { historyService } from '../backend/services/history'

// Async actions
export const fetchPropertyHistory = createAsyncAction(
  'history/fetchPropertyHistory',
  async ({ userId, propertyId = null }, { rejectWithValue }) => {
    try {
      const result = await historyService.fetchPropertyHistory({ userId, propertyId })
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const fetchTenantHistory = createAsyncAction(
  'history/fetchTenantHistory',
  async ({ userId, tenantId = null }, { rejectWithValue }) => {
    try {
      const result = await historyService.fetchTenantHistory({ userId, tenantId })
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const createPropertyHistoryRecord = createAsyncAction(
  'history/createPropertyHistoryRecord',
  async ({ historyData, userId }, { rejectWithValue }) => {
    try {
      const result = await historyService.createPropertyHistoryRecord({ historyData, userId })
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const createTenantHistoryRecord = createAsyncAction(
  'history/createTenantHistoryRecord',
  async ({ historyData, userId }, { rejectWithValue }) => {
    try {
      const result = await historyService.createTenantHistoryRecord({ historyData, userId })
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

// Plain actions
export const clearError = createAction('history/clearError')
export const clearHistory = createAction('history/clearHistory')

const initialState = {
  propertyHistory: [],
  tenantHistory: [],
  loading: false,
  propertyHistoryLoaded: false,
  tenantHistoryLoaded: false,
  error: null,
}

const setError = (state, action) => ({ ...state, error: action.payload })

export default createReducer(initialState, {
  [clearError.type]: (state) => ({ ...state, error: null }),
  [clearHistory.type]: (state) => ({ ...state, propertyHistory: [], tenantHistory: [] }),

  [fetchPropertyHistory.pending]: (state) => ({ ...state, loading: true, error: null }),
  [fetchPropertyHistory.fulfilled]: (state, action) => ({
    ...state, loading: false, propertyHistoryLoaded: true, propertyHistory: action.payload,
  }),
  [fetchPropertyHistory.rejected]: (state, action) => ({ ...state, loading: false, error: action.payload }),

  [fetchTenantHistory.pending]: (state) => ({ ...state, loading: true, error: null }),
  [fetchTenantHistory.fulfilled]: (state, action) => ({
    ...state, loading: false, tenantHistoryLoaded: true, tenantHistory: action.payload,
  }),
  [fetchTenantHistory.rejected]: (state, action) => ({ ...state, loading: false, error: action.payload }),

  // Refreshing after a new record is handled by the parent component.
  [createPropertyHistoryRecord.rejected]: setError,
  [createTenantHistoryRecord.rejected]: setError,
})
