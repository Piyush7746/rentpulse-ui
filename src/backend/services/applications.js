import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const applicationsService = {
    fetchApplications: async (userId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/applications?userId=${userId}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    createApplication: async (applicationData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/applications`, {
                method: 'POST',
                body: JSON.stringify({ applicationData })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    submitPublicApplication: async (applicationData) => {
        try {
            // Separate out file arrays from form data
            const { incomeFiles, referenceFiles, ...restData } = applicationData;
            const hasFiles = (incomeFiles && incomeFiles.length > 0) || (referenceFiles && referenceFiles.length > 0);

            let body;
            if (hasFiles) {
                const formData = new FormData();
                formData.append('applicationData', JSON.stringify(restData));
                (incomeFiles || []).forEach(f => formData.append('income_docs', f));
                (referenceFiles || []).forEach(f => formData.append('reference_docs', f));
                body = formData;
            } else {
                body = JSON.stringify({ applicationData: restData });
            }

            const response = await fetchWithAuth(`${API_URL}/applications/public`, {
                method: 'POST',
                body
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return true;
        } catch (error) {
            throw error;
        }
    },

    updateApplicationStatus: async ({ id, status }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/applications/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ status })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    // Phase 14 Workflow Endpoints
    approveApplication: async (id) => {
        const response = await fetchWithAuth(`${API_URL}/applications/${id}/approve`, { method: 'POST' });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    rejectApplication: async (id, reason) => {
        const response = await fetchWithAuth(`${API_URL}/applications/${id}/reject`, {
            method: 'POST',
            body: JSON.stringify({ rejection_reason: reason })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    requestInfoApplication: async (id, message) => {
        const response = await fetchWithAuth(`${API_URL}/applications/${id}/request-information`, {
            method: 'POST',
            body: JSON.stringify({ message })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    deleteApplication: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/applications/${id}`, {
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
