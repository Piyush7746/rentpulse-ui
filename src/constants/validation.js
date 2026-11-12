// Input validation constants with industry-standard limits

export const VALIDATION_LIMITS = {
    // Text Fields
    PROPERTY_TITLE: { min: 3, max: 100 },
    PROPERTY_DESCRIPTION: { min: 0, max: 1000 },
    STREET_ADDRESS: { min: 3, max: 200 },
    APARTMENT_NUMBER: { min: 0, max: 20 },
    POSTAL_CODE: { min: 6, max: 7 }, // Canadian format

    // Names
    PERSON_NAME: { min: 2, max: 100 },
    COMPANY_NAME: { min: 2, max: 200 },

    // Contact
    PHONE: { min: 10, max: 15 },
    EMAIL: { min: 5, max: 254 }, // RFC 5321

    // Financial
    MONEY_AMOUNT: { min: 0, max: 999999999 },

    // General
    NOTES: { min: 0, max: 2000 },
    SHORT_TEXT: { min: 0, max: 50 },
    MEDIUM_TEXT: { min: 0, max: 255 },
    LONG_TEXT: { min: 0, max: 1000 },
}

export const VALIDATION_PATTERNS = {
    // Canadian phone: (XXX) XXX-XXXX or XXX-XXX-XXXX or XXXXXXXXXX
    PHONE: /^(\+?1)?[\s.-]?\(?([0-9]{3})\)?[\s.-]?([0-9]{3})[\s.-]?([0-9]{4})$/,

    // Email pattern (basic but comprehensive)
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

    // Canadian postal code: A1A 1A1 or A1A1A1
    POSTAL_CODE: /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/,

    // Numbers only
    NUMBERS_ONLY: /^\d+$/,

    // Letters and spaces only
    LETTERS_SPACES: /^[a-zA-Z\s]+$/,
}

export const VALIDATION_MESSAGES = {
    REQUIRED: 'This field is required',
    TOO_SHORT: (field, min) => `${field} must be at least ${min} characters`,
    TOO_LONG: (field, max) => `${field} must be less than ${max} characters`,
    INVALID_PHONE: 'Please enter a valid phone number (e.g., 416-555-1234)',
    INVALID_EMAIL: 'Please enter a valid email address',
    INVALID_POSTAL_CODE: 'Invalid postal code format (e.g., A1A 1A1)',
    INVALID_NUMBER: 'Please enter a valid number',
    MIN_VALUE: (field, min) => `${field} must be at least ${min}`,
    MAX_VALUE: (field, max) => `${field} cannot exceed ${max}`,
}
