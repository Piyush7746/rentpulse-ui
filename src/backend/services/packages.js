import { API_URL } from '../../config/api';

const getAuthHeaders = () => {
    const session = localStorage.getItem('session');
    const parsed = session ? JSON.parse(session) : null;
    return {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${parsed?.access_token || ''}`,
        'X-Organization-Id': localStorage.getItem('active_organization_id') || ''
    };
};

const handle = async (res) => {
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
};

export const packagesService = {
    // Packages
    fetchPackages: (params = {}) => {
        const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v))).toString();
        return fetch(`${API_URL}/packages${qs ? `?${qs}` : ''}`, { headers: getAuthHeaders() }).then(handle);
    },

    createPackage: (data) =>
        fetch(`${API_URL}/packages`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        }).then(handle),

    updatePackage: (id, data) =>
        fetch(`${API_URL}/packages/${id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        }).then(handle),

    markPickedUp: (id, data) =>
        fetch(`${API_URL}/packages/${id}/pickup`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        }).then(handle),

    returnPackage: (id, data) =>
        fetch(`${API_URL}/packages/${id}/return`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        }).then(handle),

    // Package Locations
    fetchLocations: (propertyId) => {
        const qs = propertyId ? `?propertyId=${propertyId}` : '';
        return fetch(`${API_URL}/package-locations${qs}`, { headers: getAuthHeaders() }).then(handle);
    },

    createLocation: (data) =>
        fetch(`${API_URL}/package-locations`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        }).then(handle),

    updateLocation: (id, data) =>
        fetch(`${API_URL}/package-locations/${id}`, {
            method: 'PATCH',
            headers: getAuthHeaders(),
            body: JSON.stringify(data)
        }).then(handle)
};
