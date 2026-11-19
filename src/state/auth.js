import { createAction, createReducer } from './core'

export const setUser = createAction('auth/setUser')
export const setLoading = createAction('auth/setLoading')
export const setError = createAction('auth/setError')
// Also resets every other domain (handled in the root reducer).
export const clearAuth = createAction('auth/clearAuth')

const initialState = {
  user: null,
  loading: true,
  error: null,
}

export default createReducer(initialState, {
  [setUser.type]: (state, action) => ({ ...state, user: action.payload, loading: false, error: null }),
  [setLoading.type]: (state, action) => ({ ...state, loading: action.payload }),
  [setError.type]: (state, action) => ({ ...state, error: action.payload, loading: false }),
  [clearAuth.type]: (state) => ({ ...state, user: null, loading: false, error: null }),
})
