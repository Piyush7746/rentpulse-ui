import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const floorsService = {
    /**
     * Get a single floor
     */
    getFloor: async (floorId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/floors/${floorId}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch floor');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Update a floor
     */
    updateFloor: async (floorId, floorData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/floors/${floorId}`, {
                method: 'PATCH',
                body: JSON.stringify(floorData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to update floor');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Delete a floor
     */
    deleteFloor: async (floorId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/floors/${floorId}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to delete floor');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get units on a floor
     */
    getFloorUnits: async (floorId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/floors/${floorId}/units`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch floor units');
            return Array.isArray(data) ? data : [];
        } catch (error) {
            throw error;
        }
    }
};
