import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const inspectionsService = {
    // ──────────────────────────────────────────────────────────
    // INSPECTIONS
    // ──────────────────────────────────────────────────────────

    fetchInspections: async (params = {}) => {
        const qs = new URLSearchParams(Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')).toString();
        const res = await fetchWithAuth(`${API_URL}/inspections${qs ? `?${qs}` : ''}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data; // { data, total, page, limit }
    },

    getInspection: async (id) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    createInspection: async (inspectionData) => {
        const res = await fetchWithAuth(`${API_URL}/inspections`, {
            method: 'POST',
            body: JSON.stringify(inspectionData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    bulkSchedule: async (bulkData) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/bulk`, {
            method: 'POST',
            body: JSON.stringify(bulkData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    updateInspection: async (id, updates) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    completeInspection: async (id, resultData) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/${id}/complete`, {
            method: 'POST',
            body: JSON.stringify(resultData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    acknowledgeInspection: async (id) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/${id}/acknowledge`, { method: 'POST' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    // ──────────────────────────────────────────────────────────
    // INSPECTION ITEMS
    // ──────────────────────────────────────────────────────────

    updateInspectionItem: async (inspectionId, itemId, updates) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/${inspectionId}/items/${itemId}`, {
            method: 'PATCH',
            body: JSON.stringify(updates)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    // ──────────────────────────────────────────────────────────
    // PHOTOS
    // ──────────────────────────────────────────────────────────

    uploadPhoto: async (inspectionId, photoData) => {
        const formData = new FormData();
        formData.append('photo', photoData.file);
        if (photoData.inspection_item_id) formData.append('inspection_item_id', photoData.inspection_item_id);
        if (photoData.caption) formData.append('caption', photoData.caption);

        const res = await fetchWithAuth(`${API_URL}/inspections/${inspectionId}/photos`, {
            method: 'POST',
            body: formData,
            isFormData: true // Signal to apiUtils not to set application/json
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    deletePhoto: async (inspectionId, photoId) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/${inspectionId}/photos/${photoId}`, { method: 'DELETE' });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error);
        }
        return photoId;
    },

    // ──────────────────────────────────────────────────────────
    // DAMAGES
    // ──────────────────────────────────────────────────────────

    createDamage: async (inspectionId, damageData) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/${inspectionId}/damages`, {
            method: 'POST',
            body: JSON.stringify(damageData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    updateDamage: async (inspectionId, damageId, updates) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/${inspectionId}/damages/${damageId}`, {
            method: 'PATCH',
            body: JSON.stringify(updates)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    // ──────────────────────────────────────────────────────────
    // TURNOVERS
    // ──────────────────────────────────────────────────────────

    fetchTurnovers: async (params = {}) => {
        const qs = new URLSearchParams(Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== '')).toString();
        const res = await fetchWithAuth(`${API_URL}/inspections/turnovers/list${qs ? `?${qs}` : ''}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data; // Array
    },

    startTurnover: async (turnoverData) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/turnovers`, {
            method: 'POST',
            body: JSON.stringify(turnoverData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    updateTurnover: async (id, updates) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/turnovers/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    // ──────────────────────────────────────────────────────────
    // TURNOVER TASKS
    // ──────────────────────────────────────────────────────────

    createTurnoverTask: async (turnoverId, taskData) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/turnovers/${turnoverId}/tasks`, {
            method: 'POST',
            body: JSON.stringify(taskData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    updateTurnoverTask: async (turnoverId, taskId, updates) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/turnovers/${turnoverId}/tasks/${taskId}`, {
            method: 'PATCH',
            body: JSON.stringify(updates)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    deleteTurnoverTask: async (turnoverId, taskId) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/turnovers/${turnoverId}/tasks/${taskId}`, { method: 'DELETE' });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error);
        }
        return taskId;
    },

    // ──────────────────────────────────────────────────────────
    // TEMPLATES
    // ──────────────────────────────────────────────────────────

    fetchTemplates: async () => {
        const res = await fetchWithAuth(`${API_URL}/inspections/templates`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    createTemplate: async (templateData) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/templates`, {
            method: 'POST',
            body: JSON.stringify(templateData)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    updateTemplate: async (id, updates) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/templates/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data;
    },

    deleteTemplate: async (id) => {
        const res = await fetchWithAuth(`${API_URL}/inspections/templates/${id}`, { method: 'DELETE' });
        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.error);
        }
        return id;
    },
};
