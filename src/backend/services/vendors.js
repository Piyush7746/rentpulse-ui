import { fetchWithAuth } from '../apiUtils';
import { API_URL } from '../../config/api';

const handle = async (res) => {
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
};

export const vendorsService = {
  fetchVendors: async (filters = {}) => {
    const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== ''));
    const params = new URLSearchParams(cleanFilters);
    const res = await fetchWithAuth(`${API_URL}/vendors?${params.toString()}`);
    return handle(res);
  },

  fetchVendorById: async (id) => {
    const res = await fetchWithAuth(`${API_URL}/vendors/${id}`);
    return handle(res);
  },

  createVendor: async (data) => {
    const res = await fetchWithAuth(`${API_URL}/vendors`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  updateVendor: async (id, data) => {
    const res = await fetchWithAuth(`${API_URL}/vendors/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  deleteVendor: async (id) => {
    const res = await fetchWithAuth(`${API_URL}/vendors/${id}`, {
      method: 'DELETE'
    });
    return handle(res);
  }
};
