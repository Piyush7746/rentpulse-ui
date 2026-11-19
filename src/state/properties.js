import { createAction, createAsyncAction, createReducer, prependItem, replaceById, removeById } from './core'
import { propertiesService } from '../backend/services/properties'
import { createPropertyHistoryRecord } from './history'

// Async actions
export const fetchProperties = createAsyncAction(
  'properties/fetchProperties',
  async ({ userId, page = 1, limit = 20, searchTerm = '' }, { rejectWithValue }) => {
    try {
      const result = await propertiesService.fetchProperties({ userId, page, limit, searchTerm })
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const createProperty = createAsyncAction(
  'properties/createProperty',
  async ({ propertyData, userId }, { rejectWithValue, dispatch }) => {
    try {
      const newProperty = await propertiesService.createProperty({ propertyData, userId })

      // Create history record
      dispatch(createPropertyHistoryRecord({
        historyData: {
          property_id: newProperty.id,
          tenant_id: null,
          lease_id: null,
          activity_type: 'property_created',
          title: `Property Created: ${newProperty.title}`,
          description: `New property added at ${newProperty.address}`,
          metadata: {},
          property_snapshot: newProperty,
          tenant_snapshot: {}
        },
        userId
      }))

      return newProperty
    } catch (error) {
      // Preserve error code for subscription limit detection
      return rejectWithValue({ message: error.message, code: error.code })
    }
  }
)

export const updateProperty = createAsyncAction(
  'properties/updateProperty',
  async ({ id, propertyData, userId }, { rejectWithValue, dispatch }) => {
    try {
      // Get OLD property data before update
      const oldProperty = await propertiesService.getPropertyById(id)

      const updatedProperty = await propertiesService.updateProperty({ id, propertyData })

      // Create history record with BOTH old and new snapshots
      dispatch(createPropertyHistoryRecord({
        historyData: {
          property_id: updatedProperty.id,
          tenant_id: null,
          lease_id: null,
          activity_type: 'property_updated',
          title: `Property Updated: ${updatedProperty.title}`,
          description: `Property details updated for ${updatedProperty.address}`,
          metadata: {
            old_snapshot: oldProperty,
            new_snapshot: updatedProperty
          },
          property_snapshot: updatedProperty,
          tenant_snapshot: {}
        },
        userId
      }))

      return updatedProperty
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const deleteProperty = createAsyncAction(
  'properties/deleteProperty',
  async ({ id, userId }, { rejectWithValue, dispatch }) => {
    try {
      // Get property data before deletion
      const propertyData = await propertiesService.getPropertyById(id)

      await propertiesService.deleteProperty(id)

      // Create history record with snapshot
      if (propertyData) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: null,
            tenant_id: null,
            lease_id: null,
            activity_type: 'property_deleted',
            title: `Property Deleted: ${propertyData.title}`,
            description: `Property at ${propertyData.address} was removed from the system`,
            metadata: {},
            property_snapshot: propertyData,
            tenant_snapshot: {}
          },
          userId
        }))
      }

      return id
    } catch (error) {
      // Check for foreign key constraint violation
      if (error.code === '23503') {
        return rejectWithValue('Cannot delete property because it has associated records (leases, maintenance requests, etc.). Please delete them first.')
      }
      return rejectWithValue(error.message)
    }
  }
)

// Plain actions
export const clearError = createAction('properties/clearError')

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

  [fetchProperties.pending]: (state) => ({ ...state, loading: true, error: null }),
  [fetchProperties.fulfilled]: (state, action) => ({
    ...state,
    loading: false,
    loaded: true,
    items: action.payload.items,
    totalCount: action.payload.count,
    currentPage: action.payload.page,
  }),
  [fetchProperties.rejected]: (state, action) => ({ ...state, loading: false, error: action.payload }),

  [createProperty.fulfilled]: (state, action) => ({ ...state, items: prependItem(state.items, action.payload) }),
  [createProperty.rejected]: setError,

  [updateProperty.fulfilled]: (state, action) => ({ ...state, items: replaceById(state.items, action.payload) }),
  [updateProperty.rejected]: setError,

  [deleteProperty.fulfilled]: (state, action) => ({ ...state, items: removeById(state.items, action.payload) }),
  [deleteProperty.rejected]: setError,
})
