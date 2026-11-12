import { fetchWithAuth } from '../apiUtils';
import { API_URL } from '../../config/api';

const handle = async (res) => {
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
};

export const workOrdersService = {
  fetchDashboard: async () => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/dashboard`);
    return handle(res);
  },
  
  fetchWorkOrders: async (filters = {}) => {
    const cleanFilters = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== ''));
    const params = new URLSearchParams(cleanFilters);
    const res = await fetchWithAuth(`${API_URL}/work-orders?${params.toString()}`);
    return handle(res);
  },

  fetchOverdue: async () => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/overdue`);
    return handle(res);
  },

  fetchTechnicians: async () => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/technicians`);
    return handle(res);
  },

  fetchWorkOrderById: async (id) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}`);
    return handle(res);
  },

  createWorkOrder: async (data) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  updateWorkOrder: async (id, data) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  updateStatus: async (id, status) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    return handle(res);
  },

  assign: async (id, data) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}/assign`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  schedule: async (id, data) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}/schedule`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  addComment: async (id, data) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}/comments`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  addPart: async (id, data) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}/parts`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  addTime: async (id, data) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}/time`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  complete: async (id, data) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}/complete`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return handle(res);
  },

  close: async (id) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}/close`, {
      method: 'POST'
    });
    return handle(res);
  },

  deleteWorkOrder: async (id) => {
    const res = await fetchWithAuth(`${API_URL}/work-orders/${id}`, {
      method: 'DELETE'
    });
    return handle(res);
  }
};
