import { fetchWithAuth } from '../apiUtils';
import { API_URL } from '../../config/api';

const handle = async (res) => {
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
};

export const preventiveMaintenanceService = {
  fetchSchedules: async (filters = {}) => {
    const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== ''));
    const params = new URLSearchParams(cleanFilters);
    const res = await fetchWithAuth(`${API_URL}/preventive-maintenance?${params.toString()}`);
    return handle(res);
  },

  fetchDueSchedules: async (days = 7) => {
    const res = await fetchWithAuth(`${API_URL}/preventive-maintenance/due?days=${days}`);
    return handle(res);
  },

  createSchedule: async (data) => {
    const res = await fetchWithAuth(`${API_URL}/preventive-maintenance`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  updateSchedule: async (id, data) => {
    const res = await fetchWithAuth(`${API_URL}/preventive-maintenance/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  triggerWorkOrder: async (id) => {
    const res = await fetchWithAuth(`${API_URL}/preventive-maintenance/${id}/trigger`, {
      method: 'POST'
    });
    return handle(res);
  }
};
