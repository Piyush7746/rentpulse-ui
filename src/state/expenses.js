import { createAction, createAsyncAction, createReducer, prependItem, replaceById, removeById } from './core'
import { expensesService } from '../backend/services/expenses'

// Async actions
export const fetchExpenses = createAsyncAction(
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

export const createExpense = createAsyncAction(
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

export const updateExpense = createAsyncAction(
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

export const deleteExpense = createAsyncAction(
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

// Plain actions
export const clearError = createAction('expenses/clearError')

const initialState = {
    items: [],
    loading: false,
    loaded: false, // Track if data has been fetched
    error: null,
}

const setError = (state, action) => ({ ...state, error: action.payload })

export default createReducer(initialState, {
    [clearError.type]: (state) => ({ ...state, error: null }),

    [fetchExpenses.pending]: (state) => ({ ...state, loading: true, error: null }),
    [fetchExpenses.fulfilled]: (state, action) => ({ ...state, loading: false, loaded: true, items: action.payload }),
    [fetchExpenses.rejected]: (state, action) => ({ ...state, loading: false, error: action.payload }),

    [createExpense.fulfilled]: (state, action) => ({ ...state, items: prependItem(state.items, action.payload) }),
    [createExpense.rejected]: setError,

    [updateExpense.fulfilled]: (state, action) => ({ ...state, items: replaceById(state.items, action.payload) }),
    [updateExpense.rejected]: setError,

    [deleteExpense.fulfilled]: (state, action) => ({ ...state, items: removeById(state.items, action.payload) }),
    [deleteExpense.rejected]: setError,
})
