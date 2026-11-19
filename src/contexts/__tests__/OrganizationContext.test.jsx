import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, waitFor } from '@testing-library/react';
import { AppStateProvider, useAppStore } from '../../state/AppStateProvider';
import { OrganizationProvider, useOrganization } from '../OrganizationContext';
import { organizationService } from '../../backend/services/organizations';

// Mock useAuth
const mockUser = { id: 'user-123', email: 'landlord@example.com', user_metadata: { user_type: 'landlord', full_name: 'Jane Doe' } };
let currentAuth = { user: mockUser, loading: false };

vi.mock('../AuthContext', () => ({
    useAuth: () => currentAuth
}));

// Test consumer component
const TestConsumer = () => {
    const { organizations, activeOrganization, activeOrganizationId, activeRole, loading, switchOrganization } = useOrganization();
    if (loading) return <div data-testid="loading">Loading...</div>;
    return (
        <div>
            <div data-testid="org-count">{organizations.length}</div>
            <div data-testid="active-id">{activeOrganizationId || 'none'}</div>
            <div data-testid="active-name">{activeOrganization?.name || 'none'}</div>
            <div data-testid="active-role">{activeRole || 'none'}</div>
            <button
                data-testid="switch-btn"
                onClick={() => switchOrganization('org-2')}
            >
                Switch to Org 2
            </button>
        </div>
    );
};

// Domain data that an organization switch must clear, and UI state it must keep.
const preloadedState = {
    properties: { items: [{ id: 'prop-1', title: 'Old org property' }], loaded: true },
    ui: { searchTerm: 'kept' },
};

let store;
const CaptureStore = () => {
    store = useAppStore();
    return null;
};

const Providers = ({ children }) => (
    <AppStateProvider initialState={preloadedState}>
        <CaptureStore />
        {children}
    </AppStateProvider>
);

describe('OrganizationContext', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        currentAuth = { user: mockUser, loading: false };
        store = null;
    });

    afterEach(() => {
        localStorage.clear();
    });

    it('automatically selects the single organization when user has exactly one', async () => {
        const mockOrgs = [
            { id: 'org-1', name: 'Acme Rentals', slug: 'acme-rentals', role: 'owner' }
        ];
        vi.spyOn(organizationService, 'getOrganizations').mockResolvedValue({ data: mockOrgs });

        render(
            <Providers>
                <OrganizationProvider>
                    <TestConsumer />
                </OrganizationProvider>
            </Providers>
        );

        await waitFor(() => {
            expect(screen.getByTestId('active-id').textContent).toBe('org-1');
        });

        expect(screen.getByTestId('active-name').textContent).toBe('Acme Rentals');
        expect(screen.getByTestId('active-role').textContent).toBe('owner');
        expect(localStorage.getItem('active_organization_id')).toBe('org-1');
    });

    it('restores active organization from localStorage if valid', async () => {
        localStorage.setItem('active_organization_id', 'org-2');

        const mockOrgs = [
            { id: 'org-1', name: 'Acme Rentals', role: 'owner' },
            { id: 'org-2', name: 'Sunset Property Management', role: 'property_manager' }
        ];
        vi.spyOn(organizationService, 'getOrganizations').mockResolvedValue({ data: mockOrgs });

        render(
            <Providers>
                <OrganizationProvider>
                    <TestConsumer />
                </OrganizationProvider>
            </Providers>
        );

        await waitFor(() => {
            expect(screen.getByTestId('active-id').textContent).toBe('org-2');
        });

        expect(screen.getByTestId('active-name').textContent).toBe('Sunset Property Management');
        expect(screen.getByTestId('active-role').textContent).toBe('property_manager');
    });

    it('falls back to first organization if localStorage contains an invalid or revoked org ID', async () => {
        localStorage.setItem('active_organization_id', 'org-revoked-999');

        const mockOrgs = [
            { id: 'org-1', name: 'Acme Rentals', role: 'owner' },
            { id: 'org-2', name: 'Sunset PM', role: 'admin' }
        ];
        vi.spyOn(organizationService, 'getOrganizations').mockResolvedValue({ data: mockOrgs });

        render(
            <Providers>
                <OrganizationProvider>
                    <TestConsumer />
                </OrganizationProvider>
            </Providers>
        );

        await waitFor(() => {
            expect(screen.getByTestId('active-id').textContent).toBe('org-1');
        });

        expect(localStorage.getItem('active_organization_id')).toBe('org-1');
    });

    it('allows switching organization, persists in localStorage, and clears org-scoped app state', async () => {
        const mockOrgs = [
            { id: 'org-1', name: 'Acme Rentals', role: 'owner' },
            { id: 'org-2', name: 'Sunset PM', role: 'property_manager' }
        ];
        vi.spyOn(organizationService, 'getOrganizations').mockResolvedValue({ data: mockOrgs });

        render(
            <Providers>
                <OrganizationProvider>
                    <TestConsumer />
                </OrganizationProvider>
            </Providers>
        );

        await waitFor(() => {
            expect(screen.getByTestId('active-id').textContent).toBe('org-1');
        });

        // Click switch button
        act(() => {
            screen.getByTestId('switch-btn').click();
        });

        await waitFor(() => {
            expect(screen.getByTestId('active-id').textContent).toBe('org-2');
        });

        expect(screen.getByTestId('active-name').textContent).toBe('Sunset PM');
        expect(screen.getByTestId('active-role').textContent).toBe('property_manager');
        expect(localStorage.getItem('active_organization_id')).toBe('org-2');
        expect(store.getState().properties.items).toEqual([]);
        expect(store.getState().properties.loaded).toBe(false);
        expect(store.getState().ui.searchTerm).toBe('kept');
    });

    it('clears active organization and localStorage on logout', async () => {
        localStorage.setItem('active_organization_id', 'org-1');
        currentAuth = { user: null, loading: false };

        render(
            <Providers>
                <OrganizationProvider>
                    <TestConsumer />
                </OrganizationProvider>
            </Providers>
        );

        await waitFor(() => {
            expect(screen.getByTestId('active-id').textContent).toBe('none');
        });

        expect(localStorage.getItem('active_organization_id')).toBeNull();
    });
});
