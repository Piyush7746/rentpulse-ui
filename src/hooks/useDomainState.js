import { useAppState } from '../state/AppStateProvider'

// Convenience hooks: the current state of one app-state domain.
export const useAuthState = () => useAppState('auth')
export const useProperties = () => useAppState('properties')
export const useTenants = () => useAppState('tenants')
export const useLeases = () => useAppState('leases')
export const usePayments = () => useAppState('payments')
export const useMaintenance = () => useAppState('maintenance')
export const useDocuments = () => useAppState('documents')
export const useUI = () => useAppState('ui')
export const useHistory = () => useAppState('history')
export const useExpenses = () => useAppState('expenses')
export const useApplications = () => useAppState('applications')
export const useSubscription = () => useAppState('subscription')
export const useRentalHistory = () => useAppState('rentalHistory')
