import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { supabase } from '../../lib/supabase'


const initialState = {
  activeTab: 'dashboard',
  showForm: false,
  editingItem: null,
  searchTerm: '',
  messageModal: {
    isOpen: false,
    type: '',
    title: '',
    message: '',
    onConfirm: null,
    isLoading: false
  },
  loading: false,
  loading: false,
  notifications: [],
  toasts: [],
  pricingModal: {
    isOpen: false,
    message: ''
  }
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActiveTab: (state, action) => {
      state.activeTab = action.payload
    },
    setShowForm: (state, action) => {
      state.showForm = action.payload
    },
    setEditingItem: (state, action) => {
      state.editingItem = action.payload
    },
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload
    },
    showSuccessMessage: (state, action) => {
      const id = Date.now()
      state.toasts.push({
        id,
        type: 'success',
        title: 'Success',
        message: action.payload,
      })
    },
    showErrorMessage: (state, action) => {
      const id = Date.now()
      state.toasts.push({
        id,
        type: 'error',
        title: 'Error',
        message: action.payload,
      })
    },
    showInfoMessage: (state, action) => {
      const id = Date.now()
      state.toasts.push({
        id,
        type: 'info',
        title: action.payload.title || 'Info',
        message: action.payload.message || action.payload,
      })
    },
    showNotification: (state, action) => {
      const id = Date.now()
      // Add to Bell History
      state.notifications.push({
        id,
        type: action.payload.type || 'info',
        title: action.payload.title,
        message: action.payload.message,
        meta: action.payload.meta || null
      })
      // ALSO Add to Toast Popups
      state.toasts.push({
        id: id + 1, // distinct ID for toast
        type: action.payload.type || 'info',
        title: action.payload.title,
        message: action.payload.message,
      })
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(n => n.id !== action.payload)
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter(n => n.id !== action.payload)
    },
    showConfirmMessage: (state, action) => {
      state.messageModal = {
        isOpen: true,
        type: action.payload.type || 'confirm',
        title: action.payload.title || 'Confirm Action',
        message: action.payload.message,
        onConfirm: action.payload.onConfirm,
        confirmText: action.payload.confirmText || 'OK',
        cancelText: action.payload.cancelText || 'Cancel'
      }
    },
    hideMessageModal: (state) => {
      state.messageModal = {
        isOpen: false,
        type: '',
        title: '',
        message: '',
        onConfirm: null,
        confirmText: 'OK',
        cancelText: 'Cancel'
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload
    },
    setMessageModalLoading: (state, action) => {
      state.messageModal.isLoading = action.payload
    },
    showPricingModal: (state, action) => {
      state.pricingModal = {
        isOpen: true,
        message: action.payload || ''
      }
    },
    hidePricingModal: (state) => {
      state.pricingModal = {
        isOpen: false,
        message: ''
      }
    }
  },
  extraReducers: (builder) => {
  }
})

export const {
  setActiveTab,
  setShowForm,
  setEditingItem,
  setSearchTerm,
  showSuccessMessage,
  showErrorMessage,
  showInfoMessage,
  showNotification,
  showConfirmMessage,
  hideMessageModal,
  setLoading,
  setMessageModalLoading,
  removeNotification,
  removeToast,
  showPricingModal,
  hidePricingModal
} = uiSlice.actions

export default uiSlice.reducer