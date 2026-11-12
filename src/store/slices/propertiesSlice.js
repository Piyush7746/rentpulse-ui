import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { propertiesService } from '../../backend/services/properties'
import { createPropertyHistoryRecord } from './historySlice'

// Async thunks
export const fetchProperties = createAsyncThunk(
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

export const createProperty = createAsyncThunk(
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

export const updateProperty = createAsyncThunk(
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

export const deleteProperty = createAsyncThunk(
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

const initialState = {
  items: [],
  totalCount: 0,
  currentPage: 1,
  loading: false,
  loaded: false,
  error: null,
}

const propertiesSlice = createSlice({
  name: 'properties',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch properties
      .addCase(fetchProperties.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false
        state.loaded = true
        state.items = action.payload.items
        state.totalCount = action.payload.count
        state.currentPage = action.payload.page
      })
      .addCase(fetchProperties.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Create property
      .addCase(createProperty.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
      })
      .addCase(createProperty.rejected, (state, action) => {
        state.error = action.payload
      })
      // Update property
      .addCase(updateProperty.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(updateProperty.rejected, (state, action) => {
        state.error = action.payload
      })
      // Delete property
      .addCase(deleteProperty.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload)
      })
      .addCase(deleteProperty.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { clearError } = propertiesSlice.actions
export default propertiesSlice.reducer