import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const maintenanceService = {
    fetchMaintenanceRequests: async (userId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/maintenance?userId=${userId}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    createMaintenanceRequest: async ({ requestData, userId }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/maintenance`, {
                method: 'POST',
                body: JSON.stringify({ requestData, userId })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    updateMaintenanceRequest: async ({ id, requestData }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/maintenance/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ requestData })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    updateMaintenanceStatus: async ({ id, status }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/maintenance/${id}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    deleteMaintenanceRequest: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/maintenance/${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    }
}
