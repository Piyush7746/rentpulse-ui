import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const announcementsService = {
    fetchAnnouncements: async () => {
        try {
            const response = await fetchWithAuth(`${API_URL}/announcements`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch announcements');
            return data;
        } catch (error) {
            throw error;
        }
    },

    createAnnouncement: async (announcementData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/announcements`, {
                method: 'POST',
                body: JSON.stringify(announcementData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to create announcement');
            return data;
        } catch (error) {
            throw error;
        }
    },

    fetchTenantAnnouncements: async () => {
        try {
            const response = await fetchWithAuth(`${API_URL}/announcements/tenant`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch tenant announcements');
            return data;
        } catch (error) {
            throw error;
        }
    },

    markAsRead: async (recipientId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/announcements/${recipientId}/read`, {
                method: 'PATCH'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to mark as read');
            return data;
        } catch (error) {
            throw error;
        }
    }
};
