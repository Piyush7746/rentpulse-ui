import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const expensesService = {
    fetchExpenses: async (userId) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/expenses?userId=${userId}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data;
        } catch (error) {
            throw error;
        }
    },

    createExpense: async ({ expenseData, userId }) => {
        try {
            const { file, ...data } = expenseData;
            let options;
            
            if (file) {
                const formData = new FormData();
                formData.append('expenseData', JSON.stringify(data));
                formData.append('userId', userId);
                formData.append('file', file);
                
                options = {
                    method: 'POST',
                    body: formData,
                };
            } else {
                options = {
                    method: 'POST',
                    body: JSON.stringify({ expenseData: data, userId }),
                };
            }

            const response = await fetchWithAuth(`${API_URL}/expenses`, options);
            const responseData = await response.json();
            if (!response.ok) throw new Error(responseData.error);
            return responseData;
        } catch (error) {
            throw error;
        }
    },

    updateExpense: async ({ id, expenseData }) => {
        try {
            const { file, ...data } = expenseData;
            let options;
            
            if (file) {
                const formData = new FormData();
                formData.append('expenseData', JSON.stringify(data));
                formData.append('file', file);
                
                options = {
                    method: 'PUT',
                    body: formData,
                };
            } else {
                options = {
                    method: 'PUT',
                    body: JSON.stringify({ expenseData: data }),
                };
            }

            const response = await fetchWithAuth(`${API_URL}/expenses/${id}`, options);
            const responseData = await response.json();
            if (!response.ok) throw new Error(responseData.error);
            return responseData;
        } catch (error) {
            throw error;
        }
    },

    deleteExpense: async (id) => {
        try {
            const response = await fetchWithAuth(`${API_URL}/expenses/${id}`, {
                method: 'DELETE',
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error);
            return data.id;
        } catch (error) {
            throw error;
        }
    }
};
