import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const leasesService = {
    fetchLeases: async (userId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/leases?userId=${userId}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    fetchLeaseById: async (leaseId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/leases/${leaseId}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    createLease: async ({ leaseData, userId }) => {
        try {
            const { leaseAgreementFile, ...cleanedData } = leaseData;

            const formData = new FormData();
            formData.append('leaseData', JSON.stringify(cleanedData));
            formData.append('userId', userId);

            if (leaseAgreementFile) {
                formData.append('file', leaseAgreementFile);
            }

            const response = await fetchWithAuth(`${API_URL}/leases`, {
                method: 'POST',
                body: formData // Content-Type is set automatically by fetchWithAuth for FormData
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

    updateLease: async ({ id, leaseData }) => {
        try {
            const { leaseAgreementFile, ...cleanedData } = leaseData;

            const formData = new FormData();
            formData.append('leaseData', JSON.stringify(cleanedData));

            if (leaseAgreementFile) {
                formData.append('file', leaseAgreementFile);
            }

            const response = await fetchWithAuth(`${API_URL}/leases/${id}`, {
                method: 'PUT',
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    deleteLease: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/leases/${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    finalizeTenantSigning: async ({ leaseId, pdfBytes, tenantSignedAt }) => {
        try {
            const formData = new FormData();
            formData.append('leaseId', leaseId);
            formData.append('tenantSignedAt', tenantSignedAt);

            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            formData.append('file', blob, 'signed_lease.pdf');

            const response = await fetchWithAuth(`${API_URL}/leases/finalize-signing`, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    fetchPublicLeaseById: async (leaseId) => {
        try {
            // Use regular fetch to avoid auth redirect
            const response = await fetch(`${API_URL}/leases/public/${leaseId}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    finalizePublicTenantSigning: async ({ leaseId, pdfBytes, tenantSignedAt }) => {
        try {
            const formData = new FormData();
            formData.append('leaseId', leaseId);
            formData.append('tenantSignedAt', tenantSignedAt);

            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            formData.append('file', blob, 'signed_lease.pdf');

            // Use regular fetch to avoid auth redirect
            const response = await fetch(`${API_URL}/leases/public/finalize-signing`, {
                method: 'POST',
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Vacancy summary — org-wide unit occupancy metrics
     */
    fetchVacancySummary: async () => {
        try {
            const response = await fetchWithAuth(`${API_URL}/leases/vacancy-summary`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch vacancy summary');
            return data;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Leases expiring within N days (default 30)
     */
    fetchExpiringLeases: async (days = 30) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/leases/expiring?days=${days}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Failed to fetch expiring leases');
            return data;
        } catch (error) {
            throw error;
        }
    }
}

