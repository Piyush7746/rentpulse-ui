import { createContext, useContext, useRef, useState } from 'react'
import { DOMAINS, rootReducer } from './rootReducer'

const INIT_ACTION = { type: '@@app/init' }

const StoreContext = createContext(null)
const domainContexts = Object.fromEntries(DOMAINS.map((key) => [key, createContext(undefined)]))

/**
 * Holds all app state. `initialState` may preload some domains (used by tests).
 */
export function AppStateProvider({ children, initialState }) {
  const [state, setState] = useState(() => rootReducer(initialState, INIT_ACTION))
  // The latest state, updated synchronously on every dispatch so async actions
  // can read it via getState() before React re-renders.
  const stateRef = useRef(state)

  const [store] = useState(() => {
    const getState = () => stateRef.current
    const dispatch = (action) => {
      if (typeof action === 'function') return action(dispatch, getState)
      const next = rootReducer(stateRef.current, action)
      if (next !== stateRef.current) {
        stateRef.current = next
        setState(next)
      }
      return action
    }
    return { dispatch, getState }
  })

  let tree = children
  for (const key of DOMAINS) {
    const DomainContext = domainContexts[key]
    tree = <DomainContext.Provider value={state[key]}>{tree}</DomainContext.Provider>
  }
  return <StoreContext.Provider value={store}>{tree}</StoreContext.Provider>
}

function useStore() {
  const store = useContext(StoreContext)
  if (!store) throw new Error('App state hooks must be used inside <AppStateProvider>')
  return store
}

/** `{ dispatch, getState }`: stable for the provider's lifetime. */
export const useAppStore = useStore

/** Dispatch a plain action or an async action. */
export const useAppDispatch = () => useStore().dispatch

/** The current state of one domain, e.g. `useAppState('ui').searchTerm`. */
export function useAppState(domain) {
  useStore()
  const context = domainContexts[domain]
  if (!context) throw new Error(`Unknown app state domain: ${domain}`)
  return useContext(context)
}
