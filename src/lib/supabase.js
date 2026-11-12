import { createClient } from '@supabase/supabase-js'

// Validate environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
        'Missing required environment variables: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. ' +
        'Please check your .env file.'
    )
}

// Validate URL format
try {
    new URL(supabaseUrl)
} catch (error) {
    throw new Error('VITE_SUPABASE_URL is not a valid URL')
}

// Create Supabase client with options
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
    },
    global: {
        headers: {
            'x-application-name': 'property-management-app'
        }
    }
})

// Helper function to handle Supabase errors
export const handleSupabaseError = (error) => {
    if (!error) return null

    // Log error in development
    if (process.env.NODE_ENV === 'development') {
        console.error('Supabase Error:', error)
    }

    // Map common Supabase errors to user-friendly messages
    const errorMessages = {
        'Invalid login credentials': 'Invalid email or password',
        'User already registered': 'An account with this email already exists',
        'Email not confirmed': 'Please confirm your email address',
        'Invalid email': 'Please enter a valid email address',
        'Password should be at least 6 characters': 'Password must be at least 6 characters long'
    }

    return errorMessages[error.message] || error.message || 'An unexpected error occurred'
}

// Helper to check if user is authenticated
export const isAuthenticated = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    return !!session
}

// Helper to get current user
export const getCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    return user
}