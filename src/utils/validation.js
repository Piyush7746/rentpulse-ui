/**
 * Validates a Canadian Postal Code.
 * Acceptable formats: "A1A 1A1", "A1A1A1", "a1a 1a1", "a1a1a1"
 * @param {string} postalCode 
 * @returns {boolean}
 */
export const isValidCanadianPostalCode = (postalCode) => {
    if (!postalCode) return false;
    // Regex: Letter, Digit, Letter, Optional Space/Hyphen, Digit, Letter, Digit
    const regex = /^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/;
    return regex.test(postalCode);
};

/**
 * Formats a postal code to standard uppercase format "A1A 1A1"
 * @param {string} postalCode 
 * @returns {string} formatted postal code
 */
export const formatPostalCode = (postalCode) => {
    if (!postalCode) return '';
    const cleaned = postalCode.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (cleaned.length !== 6) return postalCode; // Return original if not valid length
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`;
};

/**
 * Validates a Canadian phone number.
 * Acceptable formats: (XXX) XXX-XXXX, XXX-XXX-XXXX, XXXXXXXXXX, +1XXXXXXXXXX
 * @param {string} phone 
 * @returns {boolean}
 */
export const isValidPhoneNumber = (phone) => {
    if (!phone) return false;
    const regex = /^(\+?1)?[\s.-]?\(?([0-9]{3})\)?[\s.-]?([0-9]{3})[\s.-]?([0-9]{4})$/;
    return regex.test(phone);
};

/**
 * Formats a phone number to standard format: (XXX) XXX-XXXX
 * @param {string} phone 
 * @returns {string} formatted phone number
 */
export const formatPhoneNumber = (phone) => {
    if (!phone) return '';
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11 && cleaned.startsWith('1')) {
        const withoutCountry = cleaned.substring(1);
        return `(${withoutCountry.slice(0, 3)}) ${withoutCountry.slice(3, 6)}-${withoutCountry.slice(6)}`;
    }
    if (cleaned.length === 10) {
        return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
};

/**
 * Validates string length
 * @param {string} value 
 * @param {number} min 
 * @param {number} max 
 * @returns {boolean}
 */
export const isValidLength = (value, min = 0, max = Infinity) => {
    if (!value) return min === 0;
    const length = value.trim().length;
    return length >= min && length <= max;
};

/**
 * Validates email format
 * @param {string} email 
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
    if (!email) return false;
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
};

