
import { API_URL } from '../config/api';

export const fetchWithAuth = async (url, options = {}) => {
    const storedSession = localStorage.getItem('session');
    let session = storedSession ? JSON.parse(storedSession) : null;
    let token = session?.access_token;

    const headers = { ...options.headers };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const activeOrgId = localStorage.getItem('active_organization_id');
    if (activeOrgId && !headers['X-Organization-Id']) {
        headers['X-Organization-Id'] = activeOrgId;
    }

    // Only set Content-Type mapping if it's NOT FormData and not already set
    if (!(options.body instanceof FormData) && !headers['Content-Type'] && options.body) {
        headers['Content-Type'] = 'application/json';
    }

    let response = await fetch(url, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        // Try refreshing the session before logging out
        if (session?.refresh_token) {
            try {
                const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refresh_token: session.refresh_token })
                });

                const refreshData = await refreshResponse.json();

                if (refreshResponse.ok && refreshData?.session) {
                    // Update stored session with new access & refresh tokens
                    localStorage.setItem('session', JSON.stringify(refreshData.session));
                    
                    // Retry original request with the fresh token
                    headers['Authorization'] = `Bearer ${refreshData.session.access_token}`;
                    response = await fetch(url, {
                        ...options,
                        headers,
                    });

                    // If retry succeeded, return the successful response
                    if (response.status !== 401) {
                        return response;
                    }
                }
            } catch (err) {
                console.error('Auto-refresh failed:', err);
            }
        }

        // If refresh failed or no refresh token exists, clear session & redirect
        localStorage.removeItem('session');
        window.location.href = '/auth';
    }

    return response;
};
