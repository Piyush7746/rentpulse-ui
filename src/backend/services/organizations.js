import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const organizationService = {
    /**
     * Fetch all organizations the authenticated user belongs to.
     */
    getOrganizations: async () => {
        try {
            const response = await fetchWithAuth(`${API_URL}/organizations`);
            const data = await response.json();
            if (!response.ok) {
                return { error: data.error || 'Failed to fetch organizations', organizations: [] };
            }
            return { data: data.organizations || [], organizations: data.organizations || [] };
        } catch (error) {
            return { error: error.message, organizations: [] };
        }
    },

    /**
     * Create a new organization.
     */
    createOrganization: async (name) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/organizations`, {
                method: 'POST',
                body: JSON.stringify({ name })
            });
            const data = await response.json();
            if (!response.ok) {
                return { error: data.error || 'Failed to create organization' };
            }
            return { data: data.organization };
        } catch (error) {
            return { error: error.message };
        }
    },

    /**
     * Get details of a specific organization.
     */
    getOrganization: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/organizations/${id}`);
            const data = await response.json();
            if (!response.ok) {
                return { error: data.error || 'Failed to fetch organization' };
            }
            return { data: data.organization };
        } catch (error) {
            return { error: error.message };
        }
    },

    /**
     * Update an organization's name.
     */
    updateOrganization: async (id, name) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/organizations/${id}`, {
                method: 'PATCH',
                body: JSON.stringify({ name })
            });
            const data = await response.json();
            if (!response.ok) {
                return { error: data.error || 'Failed to update organization' };
            }
            return { data: data.organization };
        } catch (error) {
            return { error: error.message };
        }
    }
};
