import { configureStore, combineReducers } from '@reduxjs/toolkit'
import authSlice from './slices/authSlice'
import propertiesSlice from './slices/propertiesSlice'
import tenantsSlice from './slices/tenantsSlice'
import leasesSlice from './slices/leasesSlice'
import paymentsSlice from './slices/paymentsSlice'
import maintenanceSlice from './slices/maintenanceSlice'
import documentsSlice from './slices/documentsSlice'
import uiSlice from './slices/uiSlice'
import historySlice from './slices/historySlice'
import expensesSlice from './slices/expensesSlice'
import notificationSlice from './slices/notificationSlice'
import applicationsSlice from './slices/applicationsSlice'
import subscriptionSlice from './slices/subscriptionSlice'
import rentalHistorySlice from './slices/rentalHistorySlice'

const appReducer = combineReducers({
  auth: authSlice,
  properties: propertiesSlice,
  tenants: tenantsSlice,
  leases: leasesSlice,
  payments: paymentsSlice,
  maintenance: maintenanceSlice,
  documents: documentsSlice,
  ui: uiSlice,
  history: historySlice,
  expenses: expensesSlice,
  notifications: notificationSlice,
  applications: applicationsSlice,
  subscription: subscriptionSlice,
  rentalHistory: rentalHistorySlice,
})

const rootReducer = (state, action) => {
  if (action.type === 'auth/clearAuth') {
    return appReducer(undefined, action)
  }
  if (action.type === 'organization/clearOrganizationData') {
    // Preserve authentication, subscription, notifications, and base UI while resetting domain data
    return appReducer({
      auth: state?.auth,
      subscription: state?.subscription,
      notifications: state?.notifications,
      ui: state?.ui,
    }, action)
  }
  return appReducer(state, action)
}

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'ui/showConfirmMessage'],
        ignoredPaths: ['ui.messageModal.onConfirm'],
      },
    }),
})