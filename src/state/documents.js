import { createAction, createAsyncAction, createReducer, prependItem, replaceById, removeById } from './core'
import { documentsService } from '../backend/services/documents'
import { createPropertyHistoryRecord } from './history'

// Async actions
export const fetchDocuments = createAsyncAction(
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

export const createDocument = createAsyncAction(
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

export const updateDocument = createAsyncAction(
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

export const deleteDocument = createAsyncAction(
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

// Plain actions
export const addDocument = createAction('documents/addDocument')
export const clearError = createAction('documents/clearError')

const initialState = {
  items: [],
  loading: false,
  loaded: false, // Track if data has been fetched
  error: null,
}

const setError = (state, action) => ({ ...state, error: action.payload })
const addItem = (state, action) => ({ ...state, items: prependItem(state.items, action.payload) })

export default createReducer(initialState, {
  [addDocument.type]: addItem,
  [clearError.type]: (state) => ({ ...state, error: null }),

  [fetchDocuments.pending]: (state) => ({ ...state, loading: true, error: null }),
  [fetchDocuments.fulfilled]: (state, action) => ({ ...state, loading: false, loaded: true, items: action.payload }),
  [fetchDocuments.rejected]: (state, action) => ({ ...state, loading: false, error: action.payload }),

  [createDocument.fulfilled]: addItem,
  [createDocument.rejected]: setError,

  [updateDocument.fulfilled]: (state, action) => ({ ...state, items: replaceById(state.items, action.payload) }),
  [updateDocument.rejected]: setError,

  [deleteDocument.fulfilled]: (state, action) => ({ ...state, items: removeById(state.items, action.payload) }),
  [deleteDocument.rejected]: setError,
})
