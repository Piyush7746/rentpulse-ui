import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const tenantsService = {
    fetchTenants: async ({ userId, page = 1, limit = 20, searchTerm = '' }) => {
        try {
            const queryParams = new URLSearchParams({
                userId,
                page,
                limit,
                searchTerm
            }).toString();

            const response = await fetchWithAuth(`${API_URL}/tenants?${queryParams}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    createTenant: async ({ tenantData, userId }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/tenants`, {
                method: 'POST',
                body: JSON.stringify({ tenantData, userId })
            });
            const data = await response.json();
            if (!response.ok) {
                const error = new Error(data.message || data.error);
                if (data.code) error.code = data.code;
                throw error;
            }
            return data;
        } catch (error) {
            throw error;
        }
    },

    updateTenant: async ({ id, tenantData, userId }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/tenants/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ tenantData, userId })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    getTenantById: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/tenants/${id}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    deleteTenant: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/tenants/${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data.id;
        } catch (error) {
            throw error;
        }
    }
}
