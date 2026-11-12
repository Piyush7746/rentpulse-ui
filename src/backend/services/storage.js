import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

const BASE = `${API_URL}/storage`;

export const storageService = {
    fetchLockers: async ({ propertyId, status, buildingId } = {}) => {
        const params = new URLSearchParams({ propertyId });
        if (status) params.set('status', status);
        if (buildingId) params.set('building_id', buildingId);
        const res = await fetchWithAuth(`${BASE}?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch storage');
        return data; // { lockers, summary }
    },

    fetchUnitLockers: async (unitId) => {
        const res = await fetchWithAuth(`${BASE}/unit/${unitId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch unit storage');
        return data;
    },

    createLockers: async (payload) => {
        const res = await fetchWithAuth(BASE, { method: 'POST', body: JSON.stringify(payload) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create lockers');
        return data;
    },

    updateLocker: async (id, updates) => {
        const res = await fetchWithAuth(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update locker');
        return data;
    },

    deleteLocker: async (id) => {
        const res = await fetchWithAuth(`${BASE}/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete locker');
        return data;
    },

    assignLocker: async (id, { unitId, tenantId, notes }) => {
        const res = await fetchWithAuth(`${BASE}/${id}/assign`, {
            method: 'POST',
            body: JSON.stringify({ unit_id: unitId, tenant_id: tenantId, notes })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to assign locker');
        return data;
    },

    releaseLocker: async (id) => {
        const res = await fetchWithAuth(`${BASE}/${id}/release`, { method: 'POST' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to release locker');
        return data;
    }
};

export const vehiclesService = {
    fetchVehicles: async (tenantId) => {
        const params = new URLSearchParams({ tenantId });
        const res = await fetchWithAuth(`${API_URL}/vehicles?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch vehicles');
        return data;
    },

    addVehicle: async (payload) => {
        const res = await fetchWithAuth(`${API_URL}/vehicles`, { method: 'POST', body: JSON.stringify(payload) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to add vehicle');
        return data;
    },

    deleteVehicle: async (id) => {
        const res = await fetchWithAuth(`${API_URL}/vehicles/${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to delete vehicle');
        return data;
    },

    fetchVisitorPasses: async ({ propertyId, unitId, tenantId } = {}) => {
        const params = new URLSearchParams();
        if (propertyId) params.set('propertyId', propertyId);
        if (unitId) params.set('unitId', unitId);
        if (tenantId) params.set('tenantId', tenantId);
        const res = await fetchWithAuth(`${API_URL}/vehicles/visitor-passes?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch visitor passes');
        return data;
    },

    createVisitorPass: async (payload) => {
        const res = await fetchWithAuth(`${API_URL}/vehicles/visitor-passes`, { method: 'POST', body: JSON.stringify(payload) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to create visitor pass');
        return data;
    },

    cancelVisitorPass: async (id) => {
        const res = await fetchWithAuth(`${API_URL}/vehicles/visitor-passes/${id}/cancel`, { method: 'PATCH' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to cancel visitor pass');
        return data;
    }
};
