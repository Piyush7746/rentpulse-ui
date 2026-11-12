import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

const BASE = `${API_URL}/showings`;

export const showingsService = {
    /** List showings, optionally filtered */
    list: async ({ propertyId, unitId, prospectId, status, startDate, endDate } = {}) => {
        const params = new URLSearchParams();
        if (propertyId) params.set('propertyId', propertyId);
        if (unitId) params.set('unitId', unitId);
        if (prospectId) params.set('prospectId', prospectId);
        if (status) params.set('status', status);
        if (startDate) params.set('startDate', startDate);
        if (endDate) params.set('endDate', endDate);
        const res = await fetchWithAuth(`${BASE}?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch showings');
        return data;
    },

    /** Get a single showing */
    get: async (id) => {
        const res = await fetchWithAuth(`${BASE}/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch showing');
        return data;
    },

    /** Schedule a new showing (returns 409 on conflict) */
    schedule: async (payload) => {
        const res = await fetchWithAuth(BASE, {
            method: 'POST',
            body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
            const err = new Error(data.message || data.error || 'Failed to schedule showing');
            err.status = res.status;
            err.conflicts = data.conflicts;
            throw err;
        }
        return data;
    },

    /** Update a showing (cancel, complete, reschedule) */
    update: async (id, updates) => {
        const res = await fetchWithAuth(`${BASE}/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update showing');
        return data;
    },

    /** Delete a showing */
    delete: async (id) => {
        const res = await fetchWithAuth(`${BASE}/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete showing');
        return data;
    },
};
