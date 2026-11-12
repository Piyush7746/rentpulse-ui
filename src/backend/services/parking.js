import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

const BASE = `${API_URL}/parking`;

export const parkingService = {
    /** Fetch all spaces for a property with live assignment info */
    fetchSpaces: async ({ propertyId, type, status, buildingId } = {}) => {
        const params = new URLSearchParams({ propertyId });
        if (type) params.set('type', type);
        if (status) params.set('status', status);
        if (buildingId) params.set('building_id', buildingId);
        const res = await fetchWithAuth(`${BASE}?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch parking');
        return data; // { spaces, summary }
    },

    /** Fetch spaces assigned to a specific unit */
    fetchUnitSpaces: async (unitId) => {
        const res = await fetchWithAuth(`${BASE}/unit/${unitId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch unit parking');
        return data;
    },

    /** Fetch assignment history for a space */
    fetchHistory: async (spaceId) => {
        const res = await fetchWithAuth(`${BASE}/${spaceId}/history`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch history');
        return data;
    },

    /** Create single or bulk spaces */
    createSpaces: async (payload) => {
        const res = await fetchWithAuth(BASE, { method: 'POST', body: JSON.stringify(payload) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create parking spaces');
        return data;
    },

    /** Update space metadata */
    updateSpace: async (id, updates) => {
        const res = await fetchWithAuth(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update space');
        return data;
    },

    /** Delete space */
    deleteSpace: async (id) => {
        const res = await fetchWithAuth(`${BASE}/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete space');
        return data;
    },

    /** Assign space to unit/tenant */
    assignSpace: async (id, { unitId, tenantId, notes }) => {
        const res = await fetchWithAuth(`${BASE}/${id}/assign`, {
            method: 'POST',
            body: JSON.stringify({ unit_id: unitId, tenant_id: tenantId, notes })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to assign space');
        return data;
    },

    /** Release space back to available */
    releaseSpace: async (id) => {
        const res = await fetchWithAuth(`${BASE}/${id}/release`, { method: 'POST' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to release space');
        return data;
    },

    /** Record a violation */
    reportViolation: async (payload) => {
        const res = await fetchWithAuth(`${BASE}/violations`, {
            method: 'POST',
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to report violation');
        return data;
    }
};
