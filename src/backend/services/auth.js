import { API_URL } from '../../config/api';

export const authService = {
    signUp: async (email, password, userType = 'landlord', fullName, captchaToken, consentMetadata = {}) => {
        try {
            const response = await fetch(`${API_URL}/auth/signup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password, userType, fullName, captchaToken, ...consentMetadata }),
            });
            const data = await response.json();
            if (!response.ok) return { error: data.error };

            if (data?.session) {
                localStorage.setItem('session', JSON.stringify(data.session));
            }
            return { data };
        } catch (error) {
            return { error };
        }
    },

    signIn: async (email, password, captchaToken) => {
        try {
            const response = await fetch(`${API_URL}/auth/signin`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password, captchaToken }),
            });
            const data = await response.json();
            if (!response.ok) return { error: data.error };

            if (data?.session) {
                localStorage.setItem('session', JSON.stringify(data.session));
            }
            return { data };
        } catch (error) {
            return { error };
        }
    },

    verifyOtp: async (email, token, type = 'signup') => {
        try {
            const response = await fetch(`${API_URL}/auth/verify-otp`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, token, type }),
            });
            const data = await response.json();
            if (!response.ok) return { error: data.error };

            if (data?.session) {
                localStorage.setItem('session', JSON.stringify(data.session));
            }
            return { data };
        } catch (error) {
            return { error };
        }
    },

    signOut: async () => {
        try {
            localStorage.removeItem('session');
            const response = await fetch(`${API_URL}/auth/signout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            const data = await response.json();
            if (!response.ok) return { error: data.error };
            return { error: null };
        } catch (error) {
            // Even if backend fails, we cleared local session
            return { error };
        }
    },

    refreshToken: async (refreshToken) => {
        try {
            const response = await fetch(`${API_URL}/auth/refresh`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ refresh_token: refreshToken }),
            });
            const data = await response.json();
            if (!response.ok) return { error: data.error };

            if (data?.session) {
                localStorage.setItem('session', JSON.stringify(data.session));
            }
            return { data, session: data.session, error: null };
        } catch (error) {
            return { error };
        }
    },

    getSession: async () => {
        try {
            const storedSession = localStorage.getItem('session');
            if (storedSession) {
                const session = JSON.parse(storedSession);
                // Check if session access_token is expired or near expiration (within 2 minutes)
                const isNearExpiry = session?.expires_at && (session.expires_at * 1000 - Date.now() < 120000);
                
                if (isNearExpiry && session?.refresh_token) {
                    const refreshRes = await authService.refreshToken(session.refresh_token);
                    if (refreshRes.session) {
                        return { session: refreshRes.session, error: null };
                    }
                }
                return { session, error: null };
            }
            return { session: null, error: null };
        } catch (error) {
            return { error };
        }
    },

    resetPassword: async (email, captchaToken) => {
        try {
            const response = await fetch(`${API_URL}/auth/reset-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, captchaToken }),
            });
            const data = await response.json();
            if (!response.ok) return { error: data.error };
            return { data, error: null };
        } catch (error) {
            return { error };
        }
    },

    updatePassword: async (newPassword, token) => {
        try {
            const response = await fetch(`${API_URL}/auth/update-password`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ password: newPassword }),
            });
            const data = await response.json();
            if (!response.ok) return { error: data.error };
            return { data, error: null };
        } catch (error) {
            return { error };
        }
    },

    onAuthStateChange: (callback) => {
        // This is the hardest part. Supabase client used WebSocket/LocalStorage listeners.
        // An HTTP API cannot replicate `onAuthStateChange` easily without a socket.
        // For this refactor to work "independently", we might need to compromise.
        // OPTION A: Keep using Supabase Client ONLY for Auth State Listener (Hybrid).
        // OPTION B: Implement a polling mechanism (bad).
        // OPTION C: Return a dummy subscription that does nothing, and rely on manual state updates.

        // Given the constraints and the user's request for "independent backend",
        // OPTION A defeats the purpose if we import supabase-js in frontend.

        // However, if `onAuthStateChange` is vital for the app (updates UI on login),
        // and we are handling login via API `signIn`, we can manually trigger state updates in `AuthContext`
        // instead of relying on this listener.

        // I will return a dummy subscription for now to prevent crashes,
        // and ensure AuthContext updates state after `signIn`/`signUp` calls.

        console.warn('onAuthStateChange is not fully supported in API-only mode. State updates rely on explicit actions.');
        return {
            data: {
                subscription: {
                    unsubscribe: () => { }
                }
            }
        };
    }
}
