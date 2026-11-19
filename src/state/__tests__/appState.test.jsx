import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { createAsyncAction } from '../core'
import { rootReducer } from '../rootReducer'
import { AppStateProvider, useAppDispatch, useAppState, useAppStore } from '../AppStateProvider'
import { setSearchTerm, showSuccessMessage } from '../ui'
import { setUser, clearAuth } from '../auth'

const succeed = createAsyncAction('properties/fetchProperties', async (arg) => ({ items: [{ id: arg }], count: 1, page: 1 }))
const rejectWith = createAsyncAction('properties/createProperty', async (_, { rejectWithValue }) =>
  rejectWithValue({ message: 'limit', code: 'SUBSCRIPTION_LIMIT' }))
const throws = createAsyncAction('properties/updateProperty', async () => { throw Object.assign(new Error('boom'), { code: 'X1' }) })

function setup(initialState) {
  let store
  const Capture = () => { store = useAppStore(); return null }
  render(<AppStateProvider initialState={initialState}><Capture /></AppStateProvider>)
  return store
}

describe('async actions', () => {
  it('dispatches pending then fulfilled, and unwrap() resolves to the payload', async () => {
    const store = setup()
    let promise
    act(() => { promise = store.dispatch(succeed('p1')) })
    expect(store.getState().properties.loading).toBe(true)
    let payload
    await act(async () => { payload = await promise.unwrap() })
    expect(payload).toEqual({ items: [{ id: 'p1' }], count: 1, page: 1 })
    expect(store.getState().properties).toMatchObject({ loading: false, loaded: true, items: [{ id: 'p1' }] })
  })

  it('resolves to the final action without throwing when not unwrapped', async () => {
    const store = setup()
    let action
    await act(async () => { action = await store.dispatch(rejectWith()) })
    expect(action.type).toBe('properties/createProperty/rejected')
    expect(action.payload).toEqual({ message: 'limit', code: 'SUBSCRIPTION_LIMIT' })
  })

  it('unwrap() throws the rejectWithValue value as-is and stores it as the error', async () => {
    const store = setup()
    await act(async () => {
      await expect(store.dispatch(rejectWith()).unwrap()).rejects.toEqual({ message: 'limit', code: 'SUBSCRIPTION_LIMIT' })
    })
    expect(store.getState().properties.error).toEqual({ message: 'limit', code: 'SUBSCRIPTION_LIMIT' })
  })

  it('unwrap() throws a serialized error when the action throws', async () => {
    const store = setup()
    await act(async () => {
      await expect(store.dispatch(throws()).unwrap()).rejects.toMatchObject({ name: 'Error', message: 'boom', code: 'X1' })
    })
  })

  it('gives async actions dispatch and an up-to-date getState', async () => {
    const store = setup()
    const probe = createAsyncAction('test/probe', async (_, { dispatch, getState }) => {
      dispatch(setUser({ id: 'u1' }))
      return getState().auth.user.id
    })
    let seen
    await act(async () => { seen = await store.dispatch(probe()).unwrap() })
    expect(seen).toBe('u1')
  })
})

describe('root reducer', () => {
  it('clearAuth resets every domain', () => {
    let state = rootReducer(undefined, { type: '@@init' })
    state = rootReducer(state, setSearchTerm('abc'))
    state = rootReducer(state, setUser({ id: 'u1' }))
    state = rootReducer(state, clearAuth())
    expect(state.ui.searchTerm).toBe('')
    expect(state.auth.user).toBeNull()
  })

  it('returns the same state object for unknown actions', () => {
    const state = rootReducer(undefined, { type: '@@init' })
    expect(rootReducer(state, { type: 'nothing/here' })).toBe(state)
  })

  it('only replaces the domain an action touches', () => {
    const state = rootReducer(undefined, { type: '@@init' })
    const next = rootReducer(state, setSearchTerm('x'))
    expect(next.ui).not.toBe(state.ui)
    expect(next.properties).toBe(state.properties)
  })
})

describe('AppStateProvider', () => {
  it('re-renders consumers when their domain changes', () => {
    const Search = () => {
      const dispatch = useAppDispatch()
      const { searchTerm, toasts } = useAppState('ui')
      return (
        <div>
          <span data-testid="term">{searchTerm}</span>
          <span data-testid="toasts">{toasts.length}</span>
          <button onClick={() => { dispatch(setSearchTerm('Main')); dispatch(showSuccessMessage('Saved')) }}>go</button>
        </div>
      )
    }
    render(<AppStateProvider><Search /></AppStateProvider>)
    act(() => screen.getByText('go').click())
    expect(screen.getByTestId('term').textContent).toBe('Main')
    expect(screen.getByTestId('toasts').textContent).toBe('1')
  })

  it('throws a clear error outside the provider', () => {
    const Bad = () => { useAppDispatch(); return null }
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Bad />)).toThrow(/inside <AppStateProvider>/)
    spy.mockRestore()
  })
})
