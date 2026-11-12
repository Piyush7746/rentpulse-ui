// Application Constants
// This file centralizes all magic strings and numbers used throughout the application

// Payment Status
export const PAYMENT_STATUS = {
    PENDING: 'pending',
    PAID: 'paid',
    OVERDUE: 'overdue',
    CANCELLED: 'cancelled'
}

// Maintenance Status
export const MAINTENANCE_STATUS = {
    PENDING: 'pending',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
}

// Maintenance Priority
export const MAINTENANCE_PRIORITY = {
    LOW: 'low',
    MEDIUM: 'medium',
    HIGH: 'high',
    URGENT: 'urgent'
}

// Maintenance Categories
export const MAINTENANCE_CATEGORY = {
    PLUMBING: 'plumbing',
    ELECTRICAL: 'electrical',
    HVAC: 'hvac',
    APPLIANCE: 'appliance',
    STRUCTURAL: 'structural',
    GENERAL: 'general',
    OTHER: 'other'
}

// Expense Categories
export const EXPENSE_CATEGORY = {
    MAINTENANCE: 'maintenance',
    TAX: 'tax',
    INSURANCE: 'insurance',
    UTILITY: 'utility',
    MORTGAGE: 'mortgage',
    OTHER: 'other'
}

// Lease Status
export const LEASE_STATUS = {
    ACTIVE: 'active',
    EXPIRED: 'expired',
    TERMINATED: 'terminated',
    PENDING: 'pending'
}

// Property Types
export const PROPERTY_TYPE = {
    APARTMENT: 'apartment',
    HOUSE: 'house',
    CONDO: 'condo',
    TOWNHOUSE: 'townhouse',
    COMMERCIAL: 'commercial',
    OTHER: 'other'
}

// User Types
export const USER_TYPE = {
    LANDLORD: 'landlord',
    TENANT: 'tenant',
    ADMIN: 'admin'
}

// Activity Types for History
export const ACTIVITY_TYPE = {
    // Property
    PROPERTY_CREATED: 'property_created',
    PROPERTY_UPDATED: 'property_updated',
    PROPERTY_DELETED: 'property_deleted',

    // Tenant
    TENANT_MOVED_IN: 'tenant_moved_in',
    TENANT_MOVED_OUT: 'tenant_moved_out',
    MOVE_IN: 'move_in',
    MOVE_OUT: 'move_out',

    // Payment
    PAYMENT_RECEIVED: 'payment_received',
    PAYMENT_MADE: 'payment_made',
    PAYMENT_OVERDUE: 'payment_overdue',
    PAYMENT_LATE: 'payment_late',
    PAYMENT_SCHEDULED: 'payment_scheduled',
    PAYMENT_UPDATED: 'payment_updated',
    PAYMENT_DELETED: 'payment_deleted',

    // Maintenance
    MAINTENANCE_REQUESTED: 'maintenance_requested',
    MAINTENANCE_REQUEST: 'maintenance_request',
    MAINTENANCE_COMPLETED: 'maintenance_completed',
    MAINTENANCE_UPDATED: 'maintenance_updated',
    MAINTENANCE_DELETED: 'maintenance_deleted',

    // Lease
    LEASE_CREATED: 'lease_created',
    LEASE_RENEWAL: 'lease_renewal',
    LEASE_TERMINATED: 'lease_terminated',

    // Document
    DOCUMENT_UPLOADED: 'document_uploaded'
}

// Date Ranges
export const DATE_RANGE = {
    ALL: 'all',
    SEVEN_DAYS: '7days',
    THIRTY_DAYS: '30days',
    NINETY_DAYS: '90days',
    SIX_MONTHS: '6months',
    TWELVE_MONTHS: '12months'
}

// Notification Types
export const NOTIFICATION_TYPE = {
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning',
    INFO: 'info'
}

// API Error Messages
export const ERROR_MESSAGES = {
    NETWORK_ERROR: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    NOT_FOUND: 'The requested resource was not found.',
    SERVER_ERROR: 'Server error. Please try again later.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    GENERIC_ERROR: 'Something went wrong. Please try again.'
}

// Success Messages
export const SUCCESS_MESSAGES = {
    CREATED: 'Created successfully',
    UPDATED: 'Updated successfully',
    DELETED: 'Deleted successfully',
    SAVED: 'Saved successfully'
}

// Validation Rules
export const VALIDATION = {
    MIN_PASSWORD_LENGTH: 8,
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    MAX_DOCUMENT_SIZE: 2 * 1024 * 1024, // 2MB for documents
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'image/jpeg', 'image/png']
}

// File Upload
export const FILE_UPLOAD = {
    MAX_SIZE: 2 * 1024 * 1024, // 2MB in bytes
    MAX_SIZE_MB: 2,
    ACCEPTED_TYPES: {
        'application/pdf': ['.pdf'],
        'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
        'application/msword': ['.doc'],
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    }
}

// Document Types
export const DOCUMENT_TYPE = {
    LEASE_AGREEMENT: 'lease_agreement',
    TENANT_APPLICATION: 'tenant_application',
    INSPECTION_REPORT: 'inspection_report',
    INVOICE: 'invoice',
    RECEIPT: 'receipt',
    PHOTO: 'photo',
    OTHER: 'other'
}

// Document Type Labels (for display)
export const DOCUMENT_TYPE_LABELS = {
    [DOCUMENT_TYPE.LEASE_AGREEMENT]: 'Lease Agreement',
    [DOCUMENT_TYPE.TENANT_APPLICATION]: 'Tenant Application',
    [DOCUMENT_TYPE.INSPECTION_REPORT]: 'Inspection Report',
    [DOCUMENT_TYPE.INVOICE]: 'Invoice',
    [DOCUMENT_TYPE.RECEIPT]: 'Receipt',
    [DOCUMENT_TYPE.PHOTO]: 'Photo',
    [DOCUMENT_TYPE.OTHER]: 'Other'
}

// Phase 19: Document Categories
export const DOCUMENT_CATEGORIES = {
    LEASE: 'lease',
    MOVE_IN: 'move_in',
    MOVE_OUT: 'move_out',
    TENANT_ID: 'tenant_id',
    INSURANCE: 'insurance',
    PET: 'pet',
    VEHICLE: 'vehicle',
    INSPECTION: 'inspection',
    MAINTENANCE: 'maintenance',
    PROPERTY: 'property',
    BUILDING: 'building',
    VENDOR: 'vendor',
    INVOICE: 'invoice',
    RECEIPT: 'receipt',
    OTHER: 'other'
}

export const DOCUMENT_CATEGORY_LABELS = {
    [DOCUMENT_CATEGORIES.LEASE]: 'Lease Agreement',
    [DOCUMENT_CATEGORIES.MOVE_IN]: 'Move-in Document',
    [DOCUMENT_CATEGORIES.MOVE_OUT]: 'Move-out Document',
    [DOCUMENT_CATEGORIES.TENANT_ID]: 'Tenant Identification',
    [DOCUMENT_CATEGORIES.INSURANCE]: "Renter's Insurance",
    [DOCUMENT_CATEGORIES.PET]: 'Pet Documentation',
    [DOCUMENT_CATEGORIES.VEHICLE]: 'Vehicle Documentation',
    [DOCUMENT_CATEGORIES.INSPECTION]: 'Inspection Document',
    [DOCUMENT_CATEGORIES.MAINTENANCE]: 'Maintenance Document',
    [DOCUMENT_CATEGORIES.PROPERTY]: 'Property Document',
    [DOCUMENT_CATEGORIES.BUILDING]: 'Building Document',
    [DOCUMENT_CATEGORIES.VENDOR]: 'Vendor Document',
    [DOCUMENT_CATEGORIES.INVOICE]: 'Invoice',
    [DOCUMENT_CATEGORIES.RECEIPT]: 'Receipt',
    [DOCUMENT_CATEGORIES.OTHER]: 'Other'
}

// Document & Compliance Statuses
export const DOCUMENT_STATUS = {
    ACTIVE: 'active',
    APPROVED: 'approved',
    PENDING_REVIEW: 'pending_review',
    EXPIRING_SOON: 'expiring_soon',
    EXPIRED: 'expired',
    MISSING: 'missing',
    REJECTED: 'rejected'
}

export const DOCUMENT_STATUS_CONFIG = {
    [DOCUMENT_STATUS.ACTIVE]: {
        label: 'Active',
        badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        dotClass: 'bg-emerald-500'
    },
    [DOCUMENT_STATUS.APPROVED]: {
        label: 'Approved',
        badgeClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
        dotClass: 'bg-emerald-500'
    },
    [DOCUMENT_STATUS.PENDING_REVIEW]: {
        label: 'Pending Review',
        badgeClass: 'bg-blue-50 text-blue-700 border border-blue-200',
        dotClass: 'bg-blue-500'
    },
    [DOCUMENT_STATUS.EXPIRING_SOON]: {
        label: 'Expiring Soon',
        badgeClass: 'bg-amber-50 text-amber-700 border border-amber-200',
        dotClass: 'bg-amber-500'
    },
    [DOCUMENT_STATUS.EXPIRED]: {
        label: 'Expired',
        badgeClass: 'bg-red-50 text-red-700 border border-red-200',
        dotClass: 'bg-red-500'
    },
    [DOCUMENT_STATUS.MISSING]: {
        label: 'Missing',
        badgeClass: 'bg-rose-50 text-rose-700 border border-rose-200',
        dotClass: 'bg-rose-500'
    },
    [DOCUMENT_STATUS.REJECTED]: {
        label: 'Rejected',
        badgeClass: 'bg-red-50 text-red-700 border border-red-200',
        dotClass: 'bg-red-500'
    }
}

// Configurable warning windows
export const DOCUMENT_WARNING_WINDOWS = [7, 30, 60, 90]

// Document Request Statuses
export const DOCUMENT_REQUEST_STATUS = {
    REQUESTED: 'requested',
    SUBMITTED: 'submitted',
    UNDER_REVIEW: 'under_review',
    APPROVED: 'approved',
    REJECTED: 'rejected',
    OVERDUE: 'overdue'
}

// Pagination
export const PAGINATION = {
    DEFAULT_PAGE_SIZE: 10,
    PAGE_SIZE_OPTIONS: [10, 25, 50, 100]
}

// Chart Colors
export const CHART_COLORS = {
    PRIMARY: ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'],
    GREEN: '#10B981',
    RED: '#EF4444',
    BLUE: '#3B82F6',
    ORANGE: '#F59E0B',
    PURPLE: '#8B5CF6'
}

// UI Constants
export const UI = {
    Z_INDEX: {
        MODAL: 50,
        DROPDOWN: 40,
        HEADER: 30,
        OVERLAY: 45
    },
    ANIMATION_DELAY: {
        SHORT: 100,
        MEDIUM: 300,
        LONG: 500
    },
    DEBOUNCE_DELAY: 300
}

// Payment Methods
export const PAYMENT_METHOD = {
    CASH: 'cash',
    CHECK: 'check',
    BANK_TRANSFER: 'bank_transfer',
    CREDIT_CARD: 'credit_card',
    DEBIT_CARD: 'debit_card',
    ONLINE: 'online',
    OTHER: 'other'
}
