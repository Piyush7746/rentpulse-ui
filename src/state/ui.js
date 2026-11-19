import { createAction, createReducer } from './core'

export const setActiveTab = createAction('ui/setActiveTab')
export const setShowForm = createAction('ui/setShowForm')
export const setEditingItem = createAction('ui/setEditingItem')
export const setSearchTerm = createAction('ui/setSearchTerm')
export const showSuccessMessage = createAction('ui/showSuccessMessage')
export const showErrorMessage = createAction('ui/showErrorMessage')
export const showInfoMessage = createAction('ui/showInfoMessage')
export const showNotification = createAction('ui/showNotification')
export const removeNotification = createAction('ui/removeNotification')
export const removeToast = createAction('ui/removeToast')
export const showConfirmMessage = createAction('ui/showConfirmMessage')
export const hideMessageModal = createAction('ui/hideMessageModal')
export const setLoading = createAction('ui/setLoading')
export const setMessageModalLoading = createAction('ui/setMessageModalLoading')
export const showPricingModal = createAction('ui/showPricingModal')
export const hidePricingModal = createAction('ui/hidePricingModal')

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
  notifications: [],
  toasts: [],
  pricingModal: {
    isOpen: false,
    message: ''
  }
}

const addToast = (state, toast) => ({ ...state, toasts: [...state.toasts, toast] })

export default createReducer(initialState, {
  [setActiveTab.type]: (state, action) => ({ ...state, activeTab: action.payload }),
  [setShowForm.type]: (state, action) => ({ ...state, showForm: action.payload }),
  [setEditingItem.type]: (state, action) => ({ ...state, editingItem: action.payload }),
  [setSearchTerm.type]: (state, action) => ({ ...state, searchTerm: action.payload }),

  [showSuccessMessage.type]: (state, action) =>
    addToast(state, { id: Date.now(), type: 'success', title: 'Success', message: action.payload }),
  [showErrorMessage.type]: (state, action) =>
    addToast(state, { id: Date.now(), type: 'error', title: 'Error', message: action.payload }),
  [showInfoMessage.type]: (state, action) =>
    addToast(state, {
      id: Date.now(),
      type: 'info',
      title: action.payload.title || 'Info',
      message: action.payload.message || action.payload,
    }),

  // Adds to the bell history AND shows a toast popup.
  [showNotification.type]: (state, action) => {
    const id = Date.now()
    const type = action.payload.type || 'info'
    return {
      ...state,
      notifications: [...state.notifications, {
        id,
        type,
        title: action.payload.title,
        message: action.payload.message,
        meta: action.payload.meta || null
      }],
      toasts: [...state.toasts, {
        id: id + 1, // distinct ID for toast
        type,
        title: action.payload.title,
        message: action.payload.message,
      }],
    }
  },
  [removeNotification.type]: (state, action) => ({
    ...state,
    notifications: state.notifications.filter(n => n.id !== action.payload),
  }),
  [removeToast.type]: (state, action) => ({ ...state, toasts: state.toasts.filter(n => n.id !== action.payload) }),

  [showConfirmMessage.type]: (state, action) => ({
    ...state,
    messageModal: {
      isOpen: true,
      type: action.payload.type || 'confirm',
      title: action.payload.title || 'Confirm Action',
      message: action.payload.message,
      onConfirm: action.payload.onConfirm,
      confirmText: action.payload.confirmText || 'OK',
      cancelText: action.payload.cancelText || 'Cancel'
    },
  }),
  [hideMessageModal.type]: (state) => ({
    ...state,
    messageModal: {
      isOpen: false,
      type: '',
      title: '',
      message: '',
      onConfirm: null,
      confirmText: 'OK',
      cancelText: 'Cancel'
    },
  }),
  [setLoading.type]: (state, action) => ({ ...state, loading: action.payload }),
  [setMessageModalLoading.type]: (state, action) => ({
    ...state,
    messageModal: { ...state.messageModal, isLoading: action.payload },
  }),
  [showPricingModal.type]: (state, action) => ({
    ...state,
    pricingModal: { isOpen: true, message: action.payload || '' },
  }),
  [hidePricingModal.type]: (state) => ({ ...state, pricingModal: { isOpen: false, message: '' } }),
})
