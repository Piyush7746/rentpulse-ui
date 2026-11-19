import { createAsyncAction, createReducer, prependItem, replaceById, removeById } from './core'
import { applicationsService } from '../backend/services/applications'

// Async actions
export const fetchApplications = createAsyncAction(
    'applications/fetchApplications',
    async (userId, { rejectWithValue }) => {
        try {
            const result = await applicationsService.fetchApplications(userId)
            return result
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const createApplication = createAsyncAction(
    'applications/createApplication',
    async (applicationData, { rejectWithValue }) => {
        try {
            const result = await applicationsService.createApplication(applicationData)
            return result
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const submitPublicApplication = createAsyncAction(
    'applications/submitPublic',
    async (applicationData, { rejectWithValue }) => {
        try {
            const result = await applicationsService.submitPublicApplication(applicationData)
            return result
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const updateApplicationStatus = createAsyncAction(
    'applications/updateStatus',
    async ({ id, status }, { rejectWithValue }) => {
        try {
            const result = await applicationsService.updateApplicationStatus({ id, status })
            return result
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const deleteApplication = createAsyncAction(
    'applications/deleteApplication',
    async (id, { rejectWithValue }) => {
        try {
            const result = await applicationsService.deleteApplication(id)
            return result
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState = {
    items: [],
    loading: false,
    error: null,
    loaded: false
}

export default createReducer(initialState, {
    [fetchApplications.pending]: (state) => ({ ...state, loading: true, error: null }),
    [fetchApplications.fulfilled]: (state, action) => ({ ...state, loading: false, items: action.payload, loaded: true }),
    [fetchApplications.rejected]: (state, action) => ({ ...state, loading: false, error: action.payload }),

    [createApplication.pending]: (state) => ({ ...state, loading: true }),
    [createApplication.fulfilled]: (state, action) => ({ ...state, loading: false, items: prependItem(state.items, action.payload) }),
    [createApplication.rejected]: (state, action) => ({ ...state, loading: false, error: action.payload }),

    [updateApplicationStatus.fulfilled]: (state, action) => ({ ...state, items: replaceById(state.items, action.payload) }),

    [deleteApplication.fulfilled]: (state, action) => ({ ...state, items: removeById(state.items, action.payload) }),
})
