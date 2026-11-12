import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const paymentsService = {
    fetchPayments: async ({ userId, page = 1, limit = 20, searchTerm = '', sortBy = 'due_date', sortOrder = 'desc', tenantId, propertyId, month }) => {
        try {
            const params = {
                userId,
                page,
                limit,
                searchTerm,
                sortBy,
                sortOrder
            };

            if (tenantId) params.tenantId = tenantId;
            if (propertyId) params.propertyId = propertyId;
            if (month) params.month = month;

            const queryParams = new URLSearchParams(params).toString();

            const response = await fetchWithAuth(`${API_URL}/payments?${queryParams}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    createPayment: async ({ paymentData, userId }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/payments`, {
                method: 'POST',
                body: JSON.stringify({ paymentData, userId })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    updatePayment: async ({ id, paymentData }) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/payments/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ paymentData })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    markPaymentAsPaid: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/payments/${id}/paid`, {
                method: 'PATCH'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    getPaymentById: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/payments/${id}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    deletePayment: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/payments/${id}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data; // returns id
        } catch (error) {
            throw error;
        }
    },

    resendReceipt: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/payments/receipt/${id}`, {
                method: 'POST'
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    }
}
