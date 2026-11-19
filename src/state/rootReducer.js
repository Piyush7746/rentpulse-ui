import { createAction } from './core'
import auth from './auth'
import properties from './properties'
import tenants from './tenants'
import leases from './leases'
import payments from './payments'
import maintenance from './maintenance'
import documents from './documents'
import ui from './ui'
import history from './history'
import expenses from './expenses'
import notifications from './notifications'
import applications from './applications'
import subscription from './subscription'
import rentalHistory from './rentalHistory'

// Each key is one domain of app state, managed by its reducer and exposed
// through its own React context (so a component re-renders only when the
// domains it reads change).
const reducers = {
  auth,
  properties,
  tenants,
  leases,
  payments,
  maintenance,
  documents,
  ui,
  history,
  expenses,
  notifications,
  applications,
  subscription,
  rentalHistory,
}

export const DOMAINS = Object.keys(reducers)

/** Resets every domain except auth, subscription, notifications and ui (on organization switch). */
export const clearOrganizationData = createAction('organization/clearOrganizationData')

const PRESERVED_ON_ORG_CHANGE = ['auth', 'subscription', 'notifications', 'ui']

const combinedReducer = (state = {}, action) => {
  let changed = false
  const next = {}
  for (const key of DOMAINS) {
    next[key] = reducers[key](state[key], action)
    if (next[key] !== state[key]) changed = true
  }
  return changed ? next : state
}

export function rootReducer(state, action) {
  if (action.type === 'auth/clearAuth') {
    return combinedReducer(undefined, action)
  }
  if (action.type === clearOrganizationData.type) {
    const preserved = Object.fromEntries(PRESERVED_ON_ORG_CHANGE.map((key) => [key, state?.[key]]))
    return combinedReducer(preserved, action)
  }
  return combinedReducer(state, action)
}
