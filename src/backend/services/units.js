import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const unitsService = {
    /**
     * Get all units for a property
     */
    getUnitsForProperty: async (propertyId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/properties/${propertyId}/units`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch property units');
            return data.units || [];
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get unit overview for a multi-unit property (Stacking Grid data)
     */
    getUnitOverview: async (propertyId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/properties/${propertyId}/unit-overview`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch unit overview');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Get a single unit
     */
    getUnit: async (unitId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/units/${unitId}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch unit');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Create a single unit
     */
    createUnit: async (propertyId, unitData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/properties/${propertyId}/units`, {
                method: 'POST',
                body: JSON.stringify(unitData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to create unit');
            return data.unit;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Bulk create units for a property (supports grid floor/unitsPerFloor or explicit list)
     */
    bulkCreateUnits: async (propertyId, payload) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/properties/${propertyId}/units/bulk`, {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to bulk create units');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Update a unit
     */
    updateUnit: async (unitId, unitData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/units/${unitId}`, {
                method: 'PATCH',
                body: JSON.stringify(unitData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to update unit');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Delete a unit
     */
    deleteUnit: async (unitId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/units/${unitId}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to delete unit');
            return data;
        } catch (error) {
            throw error;
        }
    }
};
