import { useSelector, useDispatch } from 'react-redux'

// Custom hooks for convenience
export const useAppSelector = useSelector
export const useAppDispatch = () => useDispatch()

// Selector hooks for each slice
export const useAuth = () => useAppSelector(state => state.auth)
export const useProperties = () => useAppSelector(state => state.properties)
export const useTenants = () => useAppSelector(state => state.tenants)
export const useLeases = () => useAppSelector(state => state.leases)
export const usePayments = () => useAppSelector(state => state.payments)
export const useMaintenance = () => useAppSelector(state => state.maintenance)
export const useDocuments = () => useAppSelector(state => state.documents)
export const useUI = () => useAppSelector(state => state.ui)
export const useHistory = () => useAppSelector(state => state.history)
export const useExpenses = () => useAppSelector(state => state.expenses)
export const useApplications = () => useAppSelector(state => state.applications)