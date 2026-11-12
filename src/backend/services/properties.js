import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const propertiesService = {
    fetchProperties: async ({ userId, page = 1, limit = 20, searchTerm = '' }) => {
        try {
            const queryParams = new URLSearchParams({
                userId,
                page,
                limit,
                searchTerm
            }).toString();

            const response = await fetchWithAuth(`${API_URL}/properties?${queryParams}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    createProperty: async ({ propertyData, userId }) => {
        try {
            let body;
            const headers = {};

            // Always strip imageFiles to avoid sending it to the database
            const { imageFiles, ...restData } = propertyData;

            if (imageFiles && imageFiles.length > 0) {
                const formData = new FormData();
                // Send files
                imageFiles.forEach(file => {
                    formData.append('images', file);
                });
                
                formData.append('propertyData', JSON.stringify(restData));
                formData.append('userId', userId);
                body = formData;
            } else {
                body = JSON.stringify({ propertyData: restData, userId });
            }

            const response = await fetchWithAuth(`${API_URL}/properties`, {
                method: 'POST',
                body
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

    updateProperty: async ({ id, propertyData }) => {
        try {
            let body;
            // Always strip imageFiles to avoid sending it to the database
            const { imageFiles, ...restData } = propertyData;

            if (imageFiles && imageFiles.length > 0) {
                const formData = new FormData();
                imageFiles.forEach(file => {
                    formData.append('images', file);
                });
                
                formData.append('propertyData', JSON.stringify(restData));
                body = formData;
            } else {
                body = JSON.stringify({ propertyData: restData });
            }

            const response = await fetchWithAuth(`${API_URL}/properties/${id}`, {
                method: 'PUT',
                body
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    getPropertyById: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/properties/${id}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    getProperty: async (id) => {
        return propertiesService.getPropertyById(id);
    },

    deleteProperty: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/properties/${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) {
                const error = new Error(data.error);
                if (data.code) error.code = data.code;
                throw error;
            }
            return data.id;
        } catch (error) {
            throw error;
        }
    }
}
