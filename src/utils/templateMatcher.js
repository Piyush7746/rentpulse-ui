import { supabase } from '../lib/supabase'

/**
 * Fetches the correct lease template URL based on the property's province.
 * Falls back to the default standard lease if no specific template is found.
 * 
 * @param {string} province - The two-letter province code (e.g., 'NL', 'BC')
 * @returns {Promise<string>} The URL of the PDF template
 */
export const getLeaseTemplateByProvince = async (province) => {
    const DEFAULT_TEMPLATE = '/standard-lease.pdf'

    if (!province) return DEFAULT_TEMPLATE
    const provCode = province.toUpperCase()

    // Local static templates load instantly and never expire with InvalidJWT
    if (provCode === 'NL') return DEFAULT_TEMPLATE
    if (provCode === 'BC') return '/bc-lease.pdf'

    try {
        const { data, error } = await supabase
            .from('lease_templates')
            .select('file_url')
            .eq('province', provCode)
            .maybeSingle()

        if (error) {
            console.error('Error fetching lease template:', error)
            return DEFAULT_TEMPLATE
        }

        const fileUrl = data?.file_url || DEFAULT_TEMPLATE

        // If it's a storage path (e.g. storage://lease-templates/bc-lease.pdf)
        if (fileUrl.startsWith('storage://')) {
            const path = fileUrl.replace('storage://', '')
            const [bucket, ...rest] = path.split('/')
            const fileName = rest.join('/')

            const { data: signedData, error: signedError } = await supabase
                .storage
                .from(bucket)
                .createSignedUrl(fileName, 60 * 60 * 24 * 7) // 7 days expiry

            if (signedError) {
                console.error('Error creating signed URL:', signedError)
                return DEFAULT_TEMPLATE
            }
            return signedData.signedUrl
        }

        return fileUrl
    } catch (err) {
        console.error('Failed to get lease template:', err)
        return DEFAULT_TEMPLATE
    }
}

export const getProvinceName = (code) => {
    const provinces = {
        'NL': 'Newfoundland and Labrador',
        'BC': 'British Columbia',
        'ON': 'Ontario',
        'QC': 'Quebec',
        'NS': 'Nova Scotia',
        'NB': 'New Brunswick',
        'MB': 'Manitoba',
        'PE': 'Prince Edward Island',
        'SK': 'Saskatchewan',
        'AB': 'Alberta'
    }
    return provinces[code?.toUpperCase()] || code || 'Standard'
}
