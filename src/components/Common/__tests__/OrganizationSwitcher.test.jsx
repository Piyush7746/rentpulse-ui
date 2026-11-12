import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import OrganizationSwitcher from '../OrganizationSwitcher';
import * as OrgContextModule from '../../../contexts/OrganizationContext';

describe('OrganizationSwitcher Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders single organization without dropdown indicator', () => {
        vi.spyOn(OrgContextModule, 'useOrganization').mockReturnValue({
            organizations: [{ id: 'org-1', name: 'Acme Rentals', role: 'owner' }],
            activeOrganization: { id: 'org-1', name: 'Acme Rentals', role: 'owner' },
            activeOrganizationId: 'org-1',
            activeRole: 'owner',
            loading: false,
            switchOrganization: vi.fn()
        });

        render(<OrganizationSwitcher />);

        expect(screen.getByText('Acme Rentals')).toBeInTheDocument();
        expect(screen.getByText('Owner')).toBeInTheDocument();
        // Should not have a dropdown trigger button
        expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('renders interactive dropdown when user has multiple organizations', () => {
        const switchOrgMock = vi.fn();
        vi.spyOn(OrgContextModule, 'useOrganization').mockReturnValue({
            organizations: [
                { id: 'org-1', name: 'Acme Rentals', role: 'owner' },
                { id: 'org-2', name: 'Sunset Property Management', role: 'property_manager' }
            ],
            activeOrganization: { id: 'org-1', name: 'Acme Rentals', role: 'owner' },
            activeOrganizationId: 'org-1',
            activeRole: 'owner',
            loading: false,
            switchOrganization: switchOrgMock
        });

        render(<OrganizationSwitcher />);

        // Dropdown button should be present
        const trigger = screen.getByRole('button');
        expect(trigger).toBeInTheDocument();
        expect(screen.getByText('Acme Rentals')).toBeInTheDocument();

        // Click to open dropdown
        fireEvent.click(trigger);

        // Both organizations should be visible in the dropdown
        expect(screen.getByText('Organizations')).toBeInTheDocument();
        expect(screen.getByText('Sunset Property Management')).toBeInTheDocument();

        // Click second organization to switch
        fireEvent.click(screen.getByText('Sunset Property Management'));
        expect(switchOrgMock).toHaveBeenCalledWith('org-2');
    });
});
