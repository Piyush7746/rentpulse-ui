import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { historyService } from '../../backend/services/history'

// Async thunks
export const fetchPropertyHistory = createAsyncThunk(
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

export const fetchTenantHistory = createAsyncThunk(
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

export const createPropertyHistoryRecord = createAsyncThunk(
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

export const createTenantHistoryRecord = createAsyncThunk(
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

const initialState = {
  propertyHistory: [],
  tenantHistory: [],
  loading: false,
  propertyHistoryLoaded: false,
  tenantHistoryLoaded: false,
  error: null,
}

const historySlice = createSlice({
  name: 'history',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearHistory: (state) => {
      state.propertyHistory = []
      state.tenantHistory = []
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch property history
      .addCase(fetchPropertyHistory.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPropertyHistory.fulfilled, (state, action) => {
        state.loading = false
        state.propertyHistoryLoaded = true
        state.propertyHistory = action.payload
      })
      .addCase(fetchPropertyHistory.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch tenant history
      .addCase(fetchTenantHistory.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTenantHistory.fulfilled, (state, action) => {
        state.loading = false
        state.tenantHistoryLoaded = true
        state.tenantHistory = action.payload
      })
      .addCase(fetchTenantHistory.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Create property history record
      .addCase(createPropertyHistoryRecord.fulfilled, (state) => {
        // Refresh will be handled by parent component
      })
      .addCase(createPropertyHistoryRecord.rejected, (state, action) => {
        state.error = action.payload
      })
      // Create tenant history record
      .addCase(createTenantHistoryRecord.fulfilled, (state) => {
        // Refresh will be handled by parent component
      })
      .addCase(createTenantHistoryRecord.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { clearError, clearHistory } = historySlice.actions
export default historySlice.reducer