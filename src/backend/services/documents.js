import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const documentsService = {
    // Fetch documents with filtering & pagination
    fetchDocuments: async (params = {}) => {
        try {
            let url = `${API_URL}/documents`;
            if (typeof params === 'string') {
                url += `?userId=${params}`;
            } else {
                const searchParams = new URLSearchParams();
                Object.entries(params).forEach(([key, val]) => {
                    if (val !== undefined && val !== null && val !== '') {
                        searchParams.append(key, val);
                    }
                });
                const queryString = searchParams.toString();
                if (queryString) url += `?${queryString}`;
            }

            const response = await fetchWithAuth(url);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch documents');
            return data;
        } catch (error) {
            throw error;
        }
    },

    createDocument: async ({ documentData, userId }) => {
        try {
            const { file, ...docData } = documentData;

            const formData = new FormData();
            formData.append('documentData', JSON.stringify(docData));
            if (userId) formData.append('userId', userId);

            if (file) {
                formData.append('file', file);
            }

            const response = await fetchWithAuth(`${API_URL}/documents`, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to upload document');
            return data;
        } catch (error) {
            throw error;
        }
    },

    updateDocument: async ({ id, documentData }) => {
        try {
            const { file, ...docData } = documentData;

            const formData = new FormData();
            formData.append('documentData', JSON.stringify(docData));

            if (file) {
                formData.append('file', file);
            }

            const response = await fetchWithAuth(`${API_URL}/documents/${id}`, {
                method: 'PUT',
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to update document');
            return data;
        } catch (error) {
            throw error;
        }
    },

    deleteDocument: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/documents/${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to delete document');
            return data;
        } catch (error) {
            throw error;
        }
    },

    // Review workflow (Approve or Reject with reason)
    reviewDocument: async (id, { action, rejection_reason, internal_notes, tenant_feedback }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/documents/${id}/review`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, rejection_reason, internal_notes, tenant_feedback })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to review document');
            return data;
        } catch (error) {
            throw error;
        }
    },

    // Replace document with new version
    replaceDocument: async (id, { file, ...metadata }) => {
        try {
            const formData = new FormData();
            if (file) formData.append('file', file);
            Object.entries(metadata).forEach(([k, v]) => {
                if (v !== undefined && v !== null) formData.append(k, v);
            });

            const response = await fetchWithAuth(`${API_URL}/documents/${id}/replace`, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to replace document');
            return data;
        } catch (error) {
            throw error;
        }
    },

    // Compliance Summary & Analytics
    fetchComplianceSummary: async (params = {}) => {
        try {
            const searchParams = new URLSearchParams();
            Object.entries(params).forEach(([k, v]) => {
                if (v !== undefined && v !== null && v !== '') searchParams.append(k, v);
            });
            const qs = searchParams.toString();
            const response = await fetchWithAuth(`${API_URL}/documents/compliance/summary${qs ? `?${qs}` : ''}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch compliance summary');
            return data;
        } catch (error) {
            throw error;
        }
    },

    // Tenant Compliance Checklist
    fetchTenantCompliance: async (tenantId, warningDays = 30) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/documents/compliance/tenant/${tenantId}?warning_days=${warningDays}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch tenant compliance');
            return data;
        } catch (error) {
            throw error;
        }
    },

    // Property Compliance Drilldown
    fetchPropertyCompliance: async (propertyId, warningDays = 30) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/documents/compliance/property/${propertyId}?warning_days=${warningDays}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch property compliance');
            return data;
        } catch (error) {
            throw error;
        }
    },

    // Requirements Rules Engine
    fetchRequirements: async (params = {}) => {
        try {
            const searchParams = new URLSearchParams();
            Object.entries(params).forEach(([k, v]) => {
                if (v) searchParams.append(k, v);
            });
            const qs = searchParams.toString();
            const response = await fetchWithAuth(`${API_URL}/documents/requirements${qs ? `?${qs}` : ''}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch requirements');
            return data;
        } catch (error) {
            throw error;
        }
    },

    createRequirement: async (reqData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/documents/requirements`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reqData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to create requirement');
            return data;
        } catch (error) {
            throw error;
        }
    },

    updateRequirement: async (id, reqData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/documents/requirements/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reqData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to update requirement');
            return data;
        } catch (error) {
            throw error;
        }
    },

    deleteRequirement: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/documents/requirements/${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to delete requirement');
            return data;
        } catch (error) {
            throw error;
        }
    },

    // Document Requests & Reminders
    fetchRequests: async (params = {}) => {
        try {
            const searchParams = new URLSearchParams();
            Object.entries(params).forEach(([k, v]) => {
                if (v) searchParams.append(k, v);
            });
            const qs = searchParams.toString();
            const response = await fetchWithAuth(`${API_URL}/documents/requests${qs ? `?${qs}` : ''}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch requests');
            return data;
        } catch (error) {
            throw error;
        }
    },

    createRequest: async (reqData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/documents/requests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reqData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to create document request');
            return data;
        } catch (error) {
            throw error;
        }
    },

    createBulkRequests: async (bulkData) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/documents/requests/bulk`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bulkData)
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to create bulk requests');
            return data;
        } catch (error) {
            throw error;
        }
    },

    sendReminder: async (requestId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/documents/requests/${requestId}/remind`, {
                method: 'POST'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to send reminder');
            return data;
        } catch (error) {
            throw error;
        }
    },

    // Tenant Portal Document Actions
    tenantUploadDocument: async ({ file, name, category, expiration_date, request_id }) => {
        try {
            const formData = new FormData();
            formData.append('file', file);
            if (name) formData.append('name', name);
            if (category) formData.append('category', category);
            if (expiration_date) formData.append('expiration_date', expiration_date);
            if (request_id) formData.append('request_id', request_id);

            const response = await fetchWithAuth(`${API_URL}/tenant/documents/upload`, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to upload document');
            return data;
        } catch (error) {
            throw error;
        }
    },

    tenantReplaceDocument: async (id, { file, name, category, expiration_date }) => {
        try {
            const formData = new FormData();
            formData.append('file', file);
            if (name) formData.append('name', name);
            if (category) formData.append('category', category);
            if (expiration_date) formData.append('expiration_date', expiration_date);

            const response = await fetchWithAuth(`${API_URL}/tenant/documents/${id}/replace`, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to replace document');
            return data;
        } catch (error) {
            throw error;
        }
    }
};
