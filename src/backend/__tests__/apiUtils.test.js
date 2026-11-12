import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { fetchWithAuth } from '../apiUtils';

describe('fetchWithAuth API Helper', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        global.fetch = vi.fn().mockResolvedValue({
            status: 200,
            ok: true,
            json: async () => ({ success: true })
        });
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('automatically attaches Authorization and X-Organization-Id headers from localStorage', async () => {
        localStorage.setItem('session', JSON.stringify({ access_token: 'test-jwt-token' }));
        localStorage.setItem('active_organization_id', 'org-12345');

        await fetchWithAuth('http://localhost:3001/api/properties');

        expect(global.fetch).toHaveBeenCalledWith('http://localhost:3001/api/properties', {
            headers: {
                'Authorization': 'Bearer test-jwt-token',
                'X-Organization-Id': 'org-12345'
            }
        });
    });

    it('does not overwrite explicitly provided X-Organization-Id header', async () => {
        localStorage.setItem('session', JSON.stringify({ access_token: 'test-jwt-token' }));
        localStorage.setItem('active_organization_id', 'org-default');

        await fetchWithAuth('http://localhost:3001/api/properties', {
            headers: {
                'X-Organization-Id': 'org-explicit'
            }
        });

        expect(global.fetch).toHaveBeenCalledWith('http://localhost:3001/api/properties', {
            headers: {
                'Authorization': 'Bearer test-jwt-token',
                'X-Organization-Id': 'org-explicit'
            }
        });
    });
});
