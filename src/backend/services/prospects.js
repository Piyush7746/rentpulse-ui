import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

const BASE = `${API_URL}/prospects`;

export const prospectsService = {
    /** List all prospects for an org, optionally filtered */
    list: async ({ propertyId, status, search } = {}) => {
        const params = new URLSearchParams();
        if (propertyId) params.set('propertyId', propertyId);
        if (status) params.set('status', status);
        if (search) params.set('search', search);
        const res = await fetchWithAuth(`${BASE}?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch prospects');
        return data;
    },

    /** Get a single prospect with showings and application */
    get: async (id) => {
        const res = await fetchWithAuth(`${BASE}/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch prospect');
        return data;
    },

    /** Create a new prospect */
    create: async (payload) => {
        const res = await fetchWithAuth(BASE, {
            method: 'POST',
            body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create prospect');
        return data;
    },

    /** Update prospect info or status */
    update: async (id, updates) => {
        const res = await fetchWithAuth(`${BASE}/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update prospect');
        return data;
    },

    /** Delete a prospect */
    delete: async (id) => {
        const res = await fetchWithAuth(`${BASE}/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete prospect');
        return data;
    },

    /** Mark prospect as applied and link to an application */
    convertToApplicant: async (id, applicationId) => {
        const res = await fetchWithAuth(`${BASE}/${id}/convert`, {
            method: 'POST',
            body: JSON.stringify({ application_id: applicationId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to convert prospect');
        return data;
    },
};
