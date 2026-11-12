import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const historyService = {
    fetchPropertyHistory: async ({ userId, propertyId = null }) => {
        try {
            const queryParams = new URLSearchParams({ userId });
            if (propertyId) queryParams.append('propertyId', propertyId);

            const response = await fetchWithAuth(`${API_URL}/history/properties?${queryParams}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    fetchTenantHistory: async ({ userId, tenantId = null }) => {
        try {
            const queryParams = new URLSearchParams({ userId });
            if (tenantId) queryParams.append('tenantId', tenantId);

            const response = await fetchWithAuth(`${API_URL}/history/tenants?${queryParams}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    createPropertyHistoryRecord: async ({ historyData, userId }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/history/properties`, {
                method: 'POST',
                body: JSON.stringify({ historyData, userId })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    createTenantHistoryRecord: async ({ historyData, userId }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/history/tenants`, {
                method: 'POST',
                body: JSON.stringify({ historyData, userId })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    }
}
