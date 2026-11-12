import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const amenitiesService = {
    fetchAmenities: async (propertyId) => {
        const params = propertyId ? `?propertyId=${propertyId}` : '';
        const res = await fetchWithAuth(`${API_URL}/amenities${params}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    createAmenity: async (amenityData) => {
        const res = await fetchWithAuth(`${API_URL}/amenities`, {
            method: 'POST',
            body: JSON.stringify(amenityData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    updateAmenity: async (id, updates) => {
        const res = await fetchWithAuth(`${API_URL}/amenities/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    deleteAmenity: async (id) => {
        const res = await fetchWithAuth(`${API_URL}/amenities/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error);
        }
        return id;
    },

    createBlockout: async (amenityId, blockoutData) => {
        const res = await fetchWithAuth(`${API_URL}/amenities/${amenityId}/blockouts`, {
            method: 'POST',
            body: JSON.stringify(blockoutData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    fetchReservations: async (params = {}) => {
        const qs = new URLSearchParams(params).toString();
        const res = await fetchWithAuth(`${API_URL}/reservations?${qs}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    createReservation: async (reservationData) => {
        const res = await fetchWithAuth(`${API_URL}/reservations`, {
            method: 'POST',
            body: JSON.stringify(reservationData),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    updateReservationStatus: async (id, updates) => {
        const res = await fetchWithAuth(`${API_URL}/reservations/${id}/status`, {
            method: 'PATCH',
            body: JSON.stringify(updates),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },
};
