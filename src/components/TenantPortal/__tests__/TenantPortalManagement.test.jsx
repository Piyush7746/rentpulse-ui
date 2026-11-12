import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import React from 'react';
import TenantPortalManagement from '../TenantPortalManagement';
import { renderWithProviders } from '../../../test/test-utils';

const mockTenants = [
    { id: 't1', name: 'John Active', email: 'john@example.com' },
    { id: 't2', name: 'Jane Former', email: 'jane@example.com' }
];

const mockLeases = [
    { id: 'l1', tenant_id: 't1', status: 'active' },
    { id: 'l2', tenant_id: 't2', status: 'terminated' }
];

describe('TenantPortalManagement', () => {
    const defaultProps = {
        tenants: mockTenants,
        leases: mockLeases,
        payments: [],
        maintenanceRequests: [],
        onRefresh: vi.fn()
    };

    it('renders only active tenants by default', () => {
        renderWithProviders(<TenantPortalManagement {...defaultProps} />);

        expect(screen.getByText('John Active')).toBeInTheDocument();
        expect(screen.queryByText('Jane Former')).not.toBeInTheDocument();
        expect(screen.getAllByText('Active')[0]).toBeInTheDocument();
    });

    it('shows inactive tenants when clicking "All"', () => {
        renderWithProviders(<TenantPortalManagement {...defaultProps} />);

        const allBtn = screen.getAllByText('All')[0];
        fireEvent.click(allBtn);

        expect(screen.getByText('John Active')).toBeInTheDocument();
        expect(screen.getByText('Jane Former')).toBeInTheDocument();
        expect(screen.getByText('Former')).toBeInTheDocument();
    });

    it('switches back to active only when clicking "Active"', () => {
        renderWithProviders(<TenantPortalManagement {...defaultProps} />);

        // Switch to All first
        fireEvent.click(screen.getAllByText('All')[0]);
        expect(screen.getByText('Jane Former')).toBeInTheDocument();

        // Switch back to Active
        fireEvent.click(screen.getAllByText('Active')[0]);
        expect(screen.queryByText('Jane Former')).not.toBeInTheDocument();
    });

    it('calls onRefresh when refresh button is clicked', () => {
        renderWithProviders(<TenantPortalManagement {...defaultProps} />);

        const refreshBtn = screen.getByTitle('Refresh');
        fireEvent.click(refreshBtn);

        expect(defaultProps.onRefresh).toHaveBeenCalled();
    });
});
