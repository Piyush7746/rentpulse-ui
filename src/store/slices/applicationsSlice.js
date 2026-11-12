import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { applicationsService } from '../../backend/services/applications'

// Async Thunks
export const fetchApplications = createAsyncThunk(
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

export const createApplication = createAsyncThunk(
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

export const submitPublicApplication = createAsyncThunk(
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

export const updateApplicationStatus = createAsyncThunk(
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

export const deleteApplication = createAsyncThunk(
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

const applicationsSlice = createSlice({
    name: 'applications',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            // Fetch
            .addCase(fetchApplications.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchApplications.fulfilled, (state, action) => {
                state.loading = false
                state.items = action.payload
                state.loaded = true
            })
            .addCase(fetchApplications.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            // Create
            .addCase(createApplication.pending, (state) => {
                state.loading = true
            })
            .addCase(createApplication.fulfilled, (state, action) => {
                state.loading = false
                state.items.unshift(action.payload)
            })
            .addCase(createApplication.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            // Update Status
            .addCase(updateApplicationStatus.fulfilled, (state, action) => {
                const index = state.items.findIndex(item => item.id === action.payload.id)
                if (index !== -1) {
                    state.items[index] = action.payload
                }
            })
            // Delete
            .addCase(deleteApplication.fulfilled, (state, action) => {
                state.items = state.items.filter(item => item.id !== action.payload)
            })
    }
})

export default applicationsSlice.reducer
