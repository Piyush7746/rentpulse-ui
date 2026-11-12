import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { documentsService } from '../../backend/services/documents'
import { createPropertyHistoryRecord } from './historySlice'

// Async thunks
export const fetchDocuments = createAsyncThunk(
  'documents/fetchDocuments',
  async (userId, { rejectWithValue }) => {
    try {
      const result = await documentsService.fetchDocuments(userId)
      return result
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const createDocument = createAsyncThunk(
  'documents/createDocument',
  async ({ documentData, userId }, { rejectWithValue, dispatch }) => {
    try {
      const enrichedDoc = await documentsService.createDocument({ documentData, userId })

      // Create history record with enriched data
      if (enrichedDoc) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: enrichedDoc.property_id,
            tenant_id: enrichedDoc.tenant_id,
            lease_id: enrichedDoc.lease_id,
            activity_type: 'document_uploaded',
            title: `Document Uploaded: ${enrichedDoc.name}`,
            description: `${enrichedDoc.type.replace(/_/g, ' ')} document added`,
            metadata: { document_id: enrichedDoc.id, type: enrichedDoc.type }
          },
          userId
        }))
      }

      return enrichedDoc
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const updateDocument = createAsyncThunk(
  'documents/updateDocument',
  async ({ id, documentData }, { rejectWithValue }) => {
    try {
      const enrichedDoc = await documentsService.updateDocument({ id, documentData })
      return enrichedDoc
    } catch (error) {
      return rejectWithValue(error.message)
    }
  }
)

export const deleteDocument = createAsyncThunk(
  'documents/deleteDocument',
  async ({ id, userId }, { rejectWithValue, dispatch }) => {
    try {
      const docData = await documentsService.deleteDocument(id)

      // Create history record
      if (docData && userId) {
        dispatch(createPropertyHistoryRecord({
          historyData: {
            property_id: docData.property_id,
            tenant_id: docData.tenant_id,
            lease_id: docData.lease_id,
            activity_type: 'document_deleted',
            title: `Document Deleted: ${docData.name}`,
            description: `${docData.type.replace(/_/g, ' ')} document removed`,
            metadata: { deleted_document: docData }
          },
          userId
        }))
      }

      return id
    } catch (error) {
      // Check for foreign key constraint violation
      if (error.code === '23503') {
        return rejectWithValue('Cannot delete document because it has associated records. Please delete them first.')
      }
      return rejectWithValue(error.message)
    }
  }
)

const initialState = {
  items: [],
  loading: false,
  loaded: false, // Track if data has been fetched
  error: null,
}

const documentsSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    addDocument: (state, action) => {
      state.items.unshift(action.payload)
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch documents
      .addCase(fetchDocuments.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchDocuments.fulfilled, (state, action) => {
        state.loading = false
        state.loaded = true
        state.items = action.payload
      })
      .addCase(fetchDocuments.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Create document
      .addCase(createDocument.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
      })
      .addCase(createDocument.rejected, (state, action) => {
        state.error = action.payload
      })
      // Update document
      .addCase(updateDocument.fulfilled, (state, action) => {
        const index = state.items.findIndex(item => item.id === action.payload.id)
        if (index !== -1) {
          state.items[index] = action.payload
        }
      })
      .addCase(updateDocument.rejected, (state, action) => {
        state.error = action.payload
      })
      // Delete document
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.items = state.items.filter(item => item.id !== action.payload)
      })
      .addCase(deleteDocument.rejected, (state, action) => {
        state.error = action.payload
      })
  },
})

export const { clearError, addDocument } = documentsSlice.actions
export default documentsSlice.reducer