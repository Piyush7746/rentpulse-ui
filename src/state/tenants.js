import { createAction, createAsyncAction, createReducer, prependItem, replaceById, removeById } from './core'
import { tenantsService } from '../backend/services/tenants'
import { createTenantHistoryRecord } from './history'

// Async actions
export const fetchTenants = createAsyncAction(
  'tenants/fetchTenants',
  async ({ userId, page = 1, limit = 20, searchTerm = '' }, { rejectWithValue }) => {
    try {
      const result = await tenantsService.fetchTenants({ userId, page, limit, searchTerm })
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const createTenant = createAsyncAction(
  'tenants/createTenant',
  async ({ tenantData, userId }, { rejectWithValue, dispatch }) => {
    try {
      const newTenant = await tenantsService.createTenant({ tenantData, userId })

      // Create history record
      dispatch(createTenantHistoryRecord({
        historyData: {
          tenant_id: newTenant.id,
          property_id: null,
          lease_id: null,
          activity_type: 'tenant_created',
          title: `New Tenant Added: ${newTenant.name}`,
          description: `Tenant ${newTenant.name} (${newTenant.email}) was added to the system`,
          amount: 0,
          metadata: {},
          tenant_snapshot: newTenant,
          property_snapshot: {}
        },
        userId
      }))

      return newTenant
    } catch (error) {
      // Preserve error code for subscription limit detection
      return rejectWithValue({ message: error.message, code: error.code })
    }
  }
)

export const updateTenant = createAsyncAction(
  'tenants/updateTenant',
  async ({ id, tenantData, userId }, { rejectWithValue, dispatch }) => {
    try {
      // Get OLD tenant data before update
      const oldTenant = await tenantsService.getTenantById(id)

      const updatedTenant = await tenantsService.updateTenant({ id, tenantData, userId })

      // Create history record with BOTH old and new snapshots
      dispatch(createTenantHistoryRecord({
        historyData: {
          tenant_id: updatedTenant.id,
          property_id: null,
          lease_id: null,
          activity_type: 'tenant_updated',
          title: `Tenant Updated: ${updatedTenant.name}`,
          description: `Tenant information updated for ${updatedTenant.name}`,
          amount: 0,
          metadata: {
            old_snapshot: oldTenant,
            new_snapshot: updatedTenant
          },
          tenant_snapshot: updatedTenant,
          property_snapshot: {}
        },
        userId
      }))

      return updatedTenant
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const deleteTenant = createAsyncAction(
  'tenants/deleteTenant',
  async ({ id, userId }, { rejectWithValue, dispatch }) => {
    try {
      // Get tenant data before deletion
      const tenantData = await tenantsService.getTenantById(id)

      await tenantsService.deleteTenant(id)

      // Create history record with snapshot
      if (tenantData) {
        dispatch(createTenantHistoryRecord({
          historyData: {
            tenant_id: null, // Now allowed by DB schema
            property_id: null,
            lease_id: null,
            activity_type: 'tenant_deleted',
            title: `Tenant Deleted: ${tenantData.name}`,
            description: `Tenant ${tenantData.name} (${tenantData.email}) was removed from the system`,
            amount: 0,
            metadata: {},
            tenant_snapshot: tenantData,
            property_snapshot: {}
          },
          userId
        }))
      }

      return id
    } catch (error) {
      // Check for foreign key constraint violation
      if (error.code === '23503') {
        return rejectWithValue('Cannot delete tenant because they have associated records (leases, payments, etc.). Please delete them first.')
      }
      return rejectWithValue(error.message)
    }
  }
)

// Plain actions
export const clearError = createAction('tenants/clearError')

const initialState = {
  items: [],
  totalCount: 0,
  currentPage: 1,
  loading: false,
  loaded: false,
  error: null,
}

const setError = (state, action) => ({ ...state, error: action.payload })

export default createReducer(initialState, {
  [clearError.type]: (state) => ({ ...state, error: null }),

  [fetchTenants.pending]: (state) => ({ ...state, loading: true, error: null }),
  [fetchTenants.fulfilled]: (state, action) => ({
    ...state,
    loading: false,
    loaded: true,
    items: action.payload.items,
    totalCount: action.payload.count,
    currentPage: action.payload.page,
  }),
  [fetchTenants.rejected]: (state, action) => ({ ...state, loading: false, error: action.payload }),

  [createTenant.fulfilled]: (state, action) => ({ ...state, items: prependItem(state.items, action.payload) }),
  [createTenant.rejected]: setError,

  [updateTenant.fulfilled]: (state, action) => ({ ...state, items: replaceById(state.items, action.payload) }),
  [updateTenant.rejected]: setError,

  [deleteTenant.fulfilled]: (state, action) => ({ ...state, items: removeById(state.items, action.payload) }),
  [deleteTenant.rejected]: setError,
})
