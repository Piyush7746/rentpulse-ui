import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { expensesService } from '../../backend/services/expenses'

// Async thunks
export const fetchExpenses = createAsyncThunk(
    'expenses/fetchExpenses',
    async (userId, { rejectWithValue }) => {
        try {
            const data = await expensesService.fetchExpenses(userId)
            return data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const createExpense = createAsyncThunk(
    'expenses/createExpense',
    async ({ expenseData, userId }, { rejectWithValue }) => {
        try {
            const data = await expensesService.createExpense({ expenseData, userId })
            return data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const updateExpense = createAsyncThunk(
    'expenses/updateExpense',
    async ({ id, expenseData }, { rejectWithValue }) => {
        try {
            const data = await expensesService.updateExpense({ id, expenseData })
            return data
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const deleteExpense = createAsyncThunk(
    'expenses/deleteExpense',
    async (id, { rejectWithValue }) => {
        try {
            const deletedId = await expensesService.deleteExpense(id)
            return deletedId
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState = {
    items: [],
    loading: false,
    loaded: false, // Track if data has been fetched
    error: null,
}

const expensesSlice = createSlice({
    name: 'expenses',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null
        },
    },
    extraReducers: (builder) => {
        builder
            // Fetch expenses
            .addCase(fetchExpenses.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(fetchExpenses.fulfilled, (state, action) => {
                state.loading = false
                state.loaded = true
                state.items = action.payload
            })
            .addCase(fetchExpenses.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            // Create expense
            .addCase(createExpense.fulfilled, (state, action) => {
                state.items.unshift(action.payload)
            })
            .addCase(createExpense.rejected, (state, action) => {
                state.error = action.payload
            })
            // Update expense
            .addCase(updateExpense.fulfilled, (state, action) => {
                const index = state.items.findIndex(item => item.id === action.payload.id)
                if (index !== -1) {
                    state.items[index] = action.payload
                }
            })
            .addCase(updateExpense.rejected, (state, action) => {
                state.error = action.payload
            })
            // Delete expense
            .addCase(deleteExpense.fulfilled, (state, action) => {
                state.items = state.items.filter(item => item.id !== action.payload)
            })
            .addCase(deleteExpense.rejected, (state, action) => {
                state.error = action.payload
            })
    },
})

export const { clearError } = expensesSlice.actions
export default expensesSlice.reducer
