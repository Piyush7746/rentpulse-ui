import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

const BASE = `${API_URL}/leasing`;

export const leasingService = {
    /** Get aggregated leasing dashboard KPIs for a property */
    getDashboard: async (propertyId) => {
        const res = await fetchWithAuth(`${BASE}/dashboard?propertyId=${propertyId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch leasing dashboard');
        return data;
    },

    /** Get enriched vacant/near-vacant units with application + showing counts */
    getVacancies: async ({ propertyId, buildingId, floor, bedrooms, minRent, maxRent, status } = {}) => {
        const params = new URLSearchParams({ propertyId });
        if (buildingId) params.set('buildingId', buildingId);
        if (floor) params.set('floor', floor);
        if (bedrooms) params.set('bedrooms', bedrooms);
        if (minRent) params.set('minRent', minRent);
        if (maxRent) params.set('maxRent', maxRent);
        if (status) params.set('status', status);
        const res = await fetchWithAuth(`${BASE}/vacancies?${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to fetch vacancies');
        return data;
    },

    /** Transition a unit through the leasing pipeline */
    updateUnitStatus: async (unitId, { status, available_date, reason } = {}) => {
        const res = await fetchWithAuth(`${BASE}/units/${unitId}/status`, {
            method: 'PATCH',
            body: JSON.stringify({ status, available_date, reason }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to update unit status');
        return data;
    },
};
