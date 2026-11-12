import { fetchWithAuth } from '../apiUtils';
import { API_URL } from '../../config/api';

const handle = async (res) => {
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
};

export const facilitiesService = {
    fetchDashboard: async (propertyId) => {
        const res = await fetchWithAuth(`${API_URL}/facilities/dashboard?propertyId=${propertyId}`);
        return handle(res);
    },

    fetchAssignments: async (filters = {}) => {
        const clean = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== ''));
        const qs = new URLSearchParams(clean).toString();
        const res = await fetchWithAuth(`${API_URL}/facilities/assignments${qs ? `?${qs}` : ''}`);
        return handle(res);
    },

    approveReservation: async (id, manager_notes = '') => {
        const res = await fetchWithAuth(`${API_URL}/reservations/${id}/approve`, {
            method: 'POST',
            body: JSON.stringify({ manager_notes })
        });
        return handle(res);
    },

    declineReservation: async (id, manager_notes = '') => {
        const res = await fetchWithAuth(`${API_URL}/reservations/${id}/decline`, {
            method: 'POST',
            body: JSON.stringify({ manager_notes })
        });
        return handle(res);
    },

    cancelReservation: async (id) => {
        const res = await fetchWithAuth(`${API_URL}/reservations/${id}/cancel`, {
            method: 'POST'
        });
        return handle(res);
    }
};
