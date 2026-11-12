import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const buildingsService = {
    /**
     * Get all buildings for a property
     */
    getBuildingsForProperty: async (propertyId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/properties/${propertyId}/buildings`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch buildings');
            return Array.isArray(data) ? data : [];
        } catch (error) {
            throw error;
        }
    },

    /**
     * Create a building for a property
     */
    createBuilding: async (propertyId, buildingData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/properties/${propertyId}/buildings`, {
                method: 'POST',
                body: JSON.stringify(buildingData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to create building');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get a single building
     */
    getBuilding: async (buildingId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/buildings/${buildingId}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch building');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Update a building
     */
    updateBuilding: async (buildingId, buildingData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/buildings/${buildingId}`, {
                method: 'PATCH',
                body: JSON.stringify(buildingData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to update building');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Delete a building
     */
    deleteBuilding: async (buildingId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/buildings/${buildingId}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to delete building');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get floors for a building
     */
    getBuildingFloors: async (buildingId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/buildings/${buildingId}/floors`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch floors');
            return Array.isArray(data) ? data : [];
        } catch (error) {
            throw error;
        }
    },

    /**
     * Create a floor for a building
     */
    createBuildingFloor: async (buildingId, floorData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/buildings/${buildingId}/floors`, {
                method: 'POST',
                body: JSON.stringify(floorData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to create floor');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Delete a floor for a building
     */
    deleteBuildingFloor: async (buildingId, floorId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/buildings/${buildingId}/floors/${floorId}`, {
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
     * Get units for a building
     */
    getBuildingUnits: async (buildingId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/buildings/${buildingId}/units`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch building units');
            return Array.isArray(data) ? data : [];
        } catch (error) {
            throw error;
        }
    }
};
