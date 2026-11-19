import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useAppDispatch } from '../state/AppStateProvider'
import { clearOrganizationData } from '../state/rootReducer';
import { useAuth } from './AuthContext';
import { organizationService } from '../backend/services/organizations';

const OrganizationContext = createContext(null);

export const useOrganization = () => {
    const context = useContext(OrganizationContext);
    if (!context) {
        throw new Error('useOrganization must be used within an OrganizationProvider');
    }
    return context;
};

export const OrganizationProvider = ({ children }) => {
    const { user, loading: authLoading } = useAuth();
    const dispatch = useAppDispatch();

    const [organizations, setOrganizations] = useState([]);
    const [activeOrganization, setActiveOrganization] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Derive active organization ID and role
    const activeOrganizationId = useMemo(() => activeOrganization?.id || null, [activeOrganization]);
    const activeRole = useMemo(() => activeOrganization?.role || 'owner', [activeOrganization]);

    /**
     * Load organizations for the current user and establish the active organization.
     */
    const loadOrganizations = useCallback(async () => {
        if (!user) {
            setOrganizations([]);
            setActiveOrganization(null);
            localStorage.removeItem('active_organization_id');
            setLoading(false);
            return;
        }

        // Only landlords participate in organization switching (tenants access tenant portal)
        const userType = user.user_metadata?.user_type || 'landlord';
        if (userType === 'tenant') {
            setOrganizations([]);
            setActiveOrganization(null);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const { data: orgs, error: fetchErr } = await organizationService.getOrganizations();

            if (fetchErr) {
                console.error('Failed to load organizations:', fetchErr);
                setError(fetchErr);
                setOrganizations([]);
                setActiveOrganization(null);
                setLoading(false);
                return;
            }

            const validOrgs = Array.isArray(orgs) ? orgs : [];
            setOrganizations(validOrgs);

            if (validOrgs.length === 0) {
                setActiveOrganization(null);
                localStorage.removeItem('active_organization_id');
                setLoading(false);
                return;
            }

            // Determine active organization:
            // 1. Check if stored organization ID in localStorage is valid among available orgs
            const storedOrgId = localStorage.getItem('active_organization_id');
            const foundOrg = storedOrgId ? validOrgs.find(o => o.id === storedOrgId) : null;

            let selectedOrg = null;

            if (foundOrg) {
                // Stored ID is valid and accessible by the user
                selectedOrg = foundOrg;
            } else if (validOrgs.length === 1) {
                // Exactly one organization -> automatically select it
                selectedOrg = validOrgs[0];
            } else {
                // Multiple organizations but no valid stored selection -> default to the first one
                selectedOrg = validOrgs[0];
            }

            setActiveOrganization(selectedOrg);
            if (selectedOrg?.id) {
                localStorage.setItem('active_organization_id', selectedOrg.id);
            } else {
                localStorage.removeItem('active_organization_id');
            }
        } catch (err) {
            console.error('Error in loadOrganizations:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [user]);

    // Initial load and reload when user authentication state changes
    useEffect(() => {
        if (!authLoading) {
            loadOrganizations();
        }
    }, [authLoading, user?.id, loadOrganizations]);

    /**
     * Switch the active organization safely.
     * Clears client app-state data for domain models to prevent showing stale data.
     */
    const switchOrganization = useCallback(async (orgId) => {
        if (!orgId || orgId === activeOrganization?.id) return;

        const targetOrg = organizations.find(o => o.id === orgId);
        if (!targetOrg) {
            console.warn(`Cannot switch to organization ${orgId}: not in user's available organizations.`);
            return;
        }

        // 1. Persist new selection in localStorage
        localStorage.setItem('active_organization_id', targetOrg.id);

        // 2. Clear domain data in app state to avoid briefly flashing old org's data
        dispatch(clearOrganizationData());

        // 3. Set active organization state
        setActiveOrganization(targetOrg);
    }, [organizations, activeOrganization?.id, dispatch]);

    /**
     * Create a new organization and automatically switch to it.
     */
    const createOrganization = useCallback(async (name) => {
        try {
            setLoading(true);
            const { data: newOrg, error: createErr } = await organizationService.createOrganization(name);
            if (createErr) {
                throw new Error(createErr);
            }

            if (newOrg) {
                // Update organizations list and switch
                setOrganizations(prev => [...prev, newOrg]);
                localStorage.setItem('active_organization_id', newOrg.id);
                dispatch(clearOrganizationData());
                setActiveOrganization(newOrg);
            }
            return { data: newOrg };
        } catch (err) {
            return { error: err.message };
        } finally {
            setLoading(false);
        }
    }, [dispatch]);

    const value = useMemo(() => ({
        organizations,
        activeOrganization,
        activeOrganizationId,
        activeRole,
        loading: authLoading || loading,
        error,
        switchOrganization,
        createOrganization,
        refreshOrganizations: loadOrganizations
    }), [
        organizations,
        activeOrganization,
        activeOrganizationId,
        activeRole,
        authLoading,
        loading,
        error,
        switchOrganization,
        createOrganization,
        loadOrganizations
    ]);

    return (
        <OrganizationContext.Provider value={value}>
            {children}
        </OrganizationContext.Provider>
    );
};

export default OrganizationContext;
