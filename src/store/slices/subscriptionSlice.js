import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { supabase } from '../../lib/supabase'
import { API_URL } from '../../config/api'

// Fetch user subscription
export const fetchSubscription = createAsyncThunk(
    'subscription/fetchSubscription',
    async (params, { rejectWithValue }) => {
        try {
            const storedSession = localStorage.getItem('session')
            const session = storedSession ? JSON.parse(storedSession) : null
            if (!session) throw new Error('No session found. Please log in again.')

            const url = new URL(`${API_URL}/subscription`)
            if (params?.sessionId) {
                url.searchParams.append('session_id', params.sessionId)
            }

            const response = await fetch(url.toString(), {
                headers: {
                    Authorization: `Bearer ${session.access_token}`
                }
            })

            if (!response.ok) {
                throw new Error('Failed to fetch subscription')
            }

            return await response.json()
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

export const createCheckoutSession = createAsyncThunk(
    'subscription/createCheckoutSession',
    async ({ priceId, planId }, { rejectWithValue }) => {
        try {
            const storedSession = localStorage.getItem('session')
            const session = storedSession ? JSON.parse(storedSession) : null
            if (!session) throw new Error('No session found. Please log in again.')

            const response = await fetch(`${API_URL}/subscription/create-checkout-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${session.access_token}`
                },
                body: JSON.stringify({ priceId, planId })
            })

            // Check response status first
            if (!response.ok) {
                // Read the response body once as text, then try to parse as JSON
                const responseText = await response.text()
                let errorMessage = `HTTP ${response.status}: ${response.statusText}`

                if (responseText) {
                    try {
                        const errorData = JSON.parse(responseText)
                        errorMessage = errorData.error || errorData.message || responseText
                    } catch (e) {
                        // Response wasn't valid JSON, use the text itself
                        errorMessage = responseText
                    }
                }
                throw new Error(errorMessage)
            }

            const data = await response.json()
            if (data.url) {
                window.location.href = data.url
            } else {
                throw new Error('No checkout URL returned from server')
            }
        } catch (error) {
            console.error('Checkout session error:', error)
            return rejectWithValue(error.message)
        }
    }
)

export const cancelSubscription = createAsyncThunk(
    'subscription/cancel',
    async (_, { rejectWithValue }) => {
        try {
            const storedSession = localStorage.getItem('session')
            const session = storedSession ? JSON.parse(storedSession) : null
            if (!session) throw new Error('No session found. Please log in again.')

            const response = await fetch(`${API_URL}/subscription/cancel`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${session.access_token}`,
                    'Content-Type': 'application/json'
                }
            })

            const data = await response.json()
            if (!response.ok) throw new Error(data.error || 'Failed to cancel subscription')
            return data.subscription
        } catch (error) {
            return rejectWithValue(error.message)
        }
    }
)

const initialState = {
    plan: 'free',
    status: 'active',
    cancel_at_period_end: false,
    current_period_end: null,
    stripe_price_id: null,
    stripe_interval: null,
    isReadOnly: false,
    loading: false,
    error: null,
    limits: {
        free: { properties: 1, tenants: 2 },
        starter: { properties: 3, tenants: 9999 },
        growth: { properties: 15, tenants: 9999 },
        pro: { properties: 9999, tenants: 9999 }
    }
}

const subscriptionSlice = createSlice({
    name: 'subscription',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchSubscription.pending, (state) => {
                state.loading = true
            })
            .addCase(fetchSubscription.fulfilled, (state, action) => {
                state.loading = false
                state.plan = action.payload.plan_id || 'free'
                state.status = action.payload.status || 'active'
                state.cancel_at_period_end = action.payload.cancel_at_period_end || false
                state.current_period_end = action.payload.current_period_end || null
                state.stripe_price_id = action.payload.stripe_price_id || null
                state.stripe_interval = action.payload.stripe_interval || null
                state.isReadOnly = action.payload.isReadOnly || false
            })
            .addCase(fetchSubscription.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            .addCase(createCheckoutSession.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(createCheckoutSession.fulfilled, (state) => {
                state.loading = false
            })
            .addCase(createCheckoutSession.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
            // Cancel Subscription
            .addCase(cancelSubscription.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(cancelSubscription.fulfilled, (state, action) => {
                state.loading = false
                state.plan = action.payload.plan_id || state.plan
                state.status = action.payload.status || state.status
                state.cancel_at_period_end = action.payload.cancel_at_period_end === true
                state.current_period_end = action.payload.current_period_end || null
                state.isReadOnly = action.payload.isReadOnly || false
            })
            .addCase(cancelSubscription.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload
            })
    }
})

export default subscriptionSlice.reducer
