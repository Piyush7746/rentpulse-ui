import { API_URL } from '../../config/api';
import { fetchWithAuth } from '../apiUtils';

export const rentalHistoryService = {

    // ── Landlord: create a screening request ────────────────────────────────
    createRequest: async ({ tenant_email, tenant_name, landlord_name, landlord_email }) => {
        const response = await fetchWithAuth(`${API_URL}/rental-history/request`, {
            method: 'POST',
            body: JSON.stringify({ tenant_email, tenant_name, landlord_name, landlord_email })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || data.error);
        return data;
    },

    // ── Landlord: fetch all requests with nested records ────────────────────
    fetchRequests: async () => {
        const response = await fetchWithAuth(`${API_URL}/rental-history`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    // ── Landlord: get current search usage vs limit ──────────────────────────
    fetchLimit: async () => {
        const response = await fetchWithAuth(`${API_URL}/rental-history/limit`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    // ── Landlord: delete a request ───────────────────────────────────────────
    deleteRequest: async (id) => {
        const response = await fetchWithAuth(`${API_URL}/rental-history/requests/${id}`, {
            method: 'DELETE'
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    // ── Public: tenant fetches request info for consent page ────────────────
    fetchConsentRequest: async (token) => {
        const response = await fetch(`${API_URL}/rental-history/consent/${token}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    // ── Public: tenant submits consent + previous landlord emails ───────────
    submitConsent: async (token, previous_landlords) => {
        const response = await fetch(`${API_URL}/rental-history/consent/${token}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ previous_landlords })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    // ── Public: previous landlord fetches record info for submission page ────
    fetchSubmitRecord: async (token) => {
        const response = await fetch(`${API_URL}/rental-history/submit/${token}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    // ── Public: previous landlord submits structured record ──────────────────
    submitRecord: async (token, recordData) => {
        const response = await fetch(`${API_URL}/rental-history/submit/${token}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(recordData)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    // ── Tenant: fetch all records about themselves ───────────────────────────
    fetchMyRecords: async () => {
        const response = await fetchWithAuth(`${API_URL}/rental-history/tenant/my-records`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    },

    // ── Tenant: add or update dispute on a record ───────────────────────────
    submitDispute: async (recordId, tenant_dispute) => {
        const response = await fetchWithAuth(`${API_URL}/rental-history/records/${recordId}/dispute`, {
            method: 'PATCH',
            body: JSON.stringify({ tenant_dispute })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
    }
};
