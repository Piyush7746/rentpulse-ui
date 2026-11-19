import { createAction, createAsyncAction, createReducer, prependItem, removeById } from './core'
import { rentalHistoryService } from '../backend/services/rentalHistory'

// Async actions

export const fetchRentalHistoryRequests = createAsyncAction(
    'rentalHistory/fetchRequests',
    async (_, { rejectWithValue }) => {
        try {
            return await rentalHistoryService.fetchRequests()
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)

export const fetchRentalHistoryLimit = createAsyncAction(
    'rentalHistory/fetchLimit',
    async (_, { rejectWithValue }) => {
        try {
            return await rentalHistoryService.fetchLimit()
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)

export const createRentalHistoryRequest = createAsyncAction(
    'rentalHistory/createRequest',
    async (payload, { rejectWithValue }) => {
        try {
            return await rentalHistoryService.createRequest(payload)
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)

export const deleteRentalHistoryRequest = createAsyncAction(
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

export const fetchMyRentalHistoryRecords = createAsyncAction(
    'rentalHistory/fetchMyRecords',
    async (_, { rejectWithValue }) => {
        try {
            return await rentalHistoryService.fetchMyRecords()
        } catch (err) {
            return rejectWithValue(err.message)
        }
    }
)

export const submitRentalHistoryDispute = createAsyncAction(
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

// Plain actions
export const clearError = createAction('rentalHistory/clearError')

const initialState = {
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
}

export default createReducer(initialState, {
    [clearError.type]: (state) => ({ ...state, error: null }),

    [fetchRentalHistoryRequests.pending]: (state) => ({ ...state, requestsLoading: true, error: null }),
    [fetchRentalHistoryRequests.fulfilled]: (state, action) => ({
        ...state, requestsLoading: false, requests: action.payload, requestsLoaded: true,
    }),
    [fetchRentalHistoryRequests.rejected]: (state, action) => ({ ...state, requestsLoading: false, error: action.payload }),

    [fetchRentalHistoryLimit.pending]: (state) => ({ ...state, limitLoading: true }),
    [fetchRentalHistoryLimit.fulfilled]: (state, action) => ({ ...state, limitLoading: false, limitInfo: action.payload }),
    [fetchRentalHistoryLimit.rejected]: (state) => ({ ...state, limitLoading: false }),

    [createRentalHistoryRequest.fulfilled]: (state, action) => ({
        ...state,
        requests: prependItem(state.requests, action.payload.request),
        // Increment used count in limitInfo
        limitInfo: state.limitInfo
            ? { ...state.limitInfo, used: (state.limitInfo.used || 0) + 1 }
            : state.limitInfo,
    }),

    [deleteRentalHistoryRequest.fulfilled]: (state, action) => ({ ...state, requests: removeById(state.requests, action.payload) }),

    [fetchMyRentalHistoryRecords.pending]: (state) => ({ ...state, myRecordsLoading: true, error: null }),
    [fetchMyRentalHistoryRecords.fulfilled]: (state, action) => ({
        ...state, myRecordsLoading: false, myRecords: action.payload, myRecordsLoaded: true,
    }),
    [fetchMyRentalHistoryRecords.rejected]: (state, action) => ({ ...state, myRecordsLoading: false, error: action.payload }),

    [submitRentalHistoryDispute.fulfilled]: (state, action) => {
        const { recordId, tenant_dispute } = action.payload
        return {
            ...state,
            myRecords: state.myRecords.map(record => record.id === recordId
                ? { ...record, tenant_dispute, tenant_disputed_at: new Date().toISOString() }
                : record),
        }
    },
})
