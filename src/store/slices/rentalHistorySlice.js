import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { rentalHistoryService } from '../../backend/services/rentalHistory'

// ── Async Thunks ─────────────────────────────────────────────────────────────

export const fetchRentalHistoryRequests = createAsyncThunk(
    'rentalHistory/fetchRequests',
    async (_, { rejectWithValue }) => {
        try {
            return await rentalHistoryService.fetchRequests()
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)

export const fetchRentalHistoryLimit = createAsyncThunk(
    'rentalHistory/fetchLimit',
    async (_, { rejectWithValue }) => {
        try {
            return await rentalHistoryService.fetchLimit()
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)

export const createRentalHistoryRequest = createAsyncThunk(
    'rentalHistory/createRequest',
    async (payload, { rejectWithValue }) => {
        try {
            return await rentalHistoryService.createRequest(payload)
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)

export const deleteRentalHistoryRequest = createAsyncThunk(
    'rentalHistory/deleteRequest',
    async (id, { rejectWithValue }) => {
        try {
            await rentalHistoryService.deleteRequest(id)
            return id
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)

export const fetchMyRentalHistoryRecords = createAsyncThunk(
    'rentalHistory/fetchMyRecords',
    async (_, { rejectWithValue }) => {
        try {
            return await rentalHistoryService.fetchMyRecords()
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)

export const submitRentalHistoryDispute = createAsyncThunk(
    'rentalHistory/submitDispute',
    async ({ recordId, tenant_dispute }, { rejectWithValue }) => {
        try {
            await rentalHistoryService.submitDispute(recordId, tenant_dispute)
            return { recordId, tenant_dispute }
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)

// ── Slice ────────────────────────────────────────────────────────────────────

const rentalHistorySlice = createSlice({
    name: 'rentalHistory',
    initialState: {
        // Landlord side
        requests: [],
        requestsLoading: false,
        requestsLoaded: false,
        // Subscription limit info
        limitInfo: null,
        limitLoading: false,
        // Tenant side
        myRecords: [],
        myRecordsLoading: false,
        myRecordsLoaded: false,
        error: null
    },
    reducers: {
        clearError: (state) => { state.error = null }
    },
    extraReducers: (builder) => {
        builder
            // fetchRequests
            .addCase(fetchRentalHistoryRequests.pending, (state) => {
                state.requestsLoading = true; state.error = null
            })
            .addCase(fetchRentalHistoryRequests.fulfilled, (state, action) => {
                state.requestsLoading = false
                state.requests = action.payload
                state.requestsLoaded = true
            })
            .addCase(fetchRentalHistoryRequests.rejected, (state, action) => {
                state.requestsLoading = false; state.error = action.payload
            })

            // fetchLimit
            .addCase(fetchRentalHistoryLimit.pending, (state) => {
                state.limitLoading = true
            })
            .addCase(fetchRentalHistoryLimit.fulfilled, (state, action) => {
                state.limitLoading = false; state.limitInfo = action.payload
            })
            .addCase(fetchRentalHistoryLimit.rejected, (state) => {
                state.limitLoading = false
            })

            // createRequest
            .addCase(createRentalHistoryRequest.fulfilled, (state, action) => {
                state.requests.unshift(action.payload.request)
                // Increment used count in limitInfo
                if (state.limitInfo) {
                    state.limitInfo = { ...state.limitInfo, used: (state.limitInfo.used || 0) + 1 }
                }
            })

            // deleteRequest
            .addCase(deleteRentalHistoryRequest.fulfilled, (state, action) => {
                state.requests = state.requests.filter(r => r.id !== action.payload)
            })

            // fetchMyRecords (tenant side)
            .addCase(fetchMyRentalHistoryRecords.pending, (state) => {
                state.myRecordsLoading = true; state.error = null
            })
            .addCase(fetchMyRentalHistoryRecords.fulfilled, (state, action) => {
                state.myRecordsLoading = false
                state.myRecords = action.payload
                state.myRecordsLoaded = true
            })
            .addCase(fetchMyRentalHistoryRecords.rejected, (state, action) => {
                state.myRecordsLoading = false; state.error = action.payload
            })

            // submitDispute
            .addCase(submitRentalHistoryDispute.fulfilled, (state, action) => {
                const { recordId, tenant_dispute } = action.payload
                const record = state.myRecords.find(r => r.id === recordId)
                if (record) {
                    record.tenant_dispute = tenant_dispute
                    record.tenant_disputed_at = new Date().toISOString()
                }
            })
    }
})

export const { clearError } = rentalHistorySlice.actions
export default rentalHistorySlice.reducer
