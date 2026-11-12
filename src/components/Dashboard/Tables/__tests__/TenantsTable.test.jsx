import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import TenantsTable from '../TenantsTable'
import { renderWithProviders } from '../../../../test/test-utils'

const mockTenants = [
    {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        phone: '123-456-7890',
        invitation_status: 'accepted'
    },
    {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        phone: '987-654-3210',
        invitation_status: 'sent'
    }
]

describe('TenantsTable', () => {
    const defaultProps = {
        tenants: mockTenants,
        loading: false,
        selectedItems: [],
        onSelectItem: vi.fn(),
        onSelectAll: vi.fn(),
        onBulkDelete: vi.fn(),
        onEdit: vi.fn(),
        onDelete: vi.fn(),
        onRefresh: vi.fn()
    }

    it('renders tenants list correctly', () => {
        renderWithProviders(<TenantsTable {...defaultProps} />)

        expect(screen.getAllByText('John Doe').length).toBeGreaterThan(0)
        expect(screen.getAllByText('Jane Smith').length).toBeGreaterThan(0)
        expect(screen.getAllByText('john@example.com').length).toBeGreaterThan(0)
    })

    it('shows empty state when no tenants', () => {
        renderWithProviders(<TenantsTable {...defaultProps} tenants={[]} />)

        expect(screen.getByText('No tenants found')).toBeInTheDocument()
    })

    it('calls onRefresh when refresh button is clicked', () => {
        renderWithProviders(<TenantsTable {...defaultProps} />)

        const refreshBtn = screen.getByLabelText('Refresh tenants')
        fireEvent.click(refreshBtn)

        expect(defaultProps.onRefresh).toHaveBeenCalled()
    })

    it('calls onEdit when edit button is clicked', () => {
        renderWithProviders(<TenantsTable {...defaultProps} />)

        const editButtons = screen.getAllByTitle('Edit')
        fireEvent.click(editButtons[0])

        expect(defaultProps.onEdit).toHaveBeenCalledWith(mockTenants[0])
    })

    it('calls onDelete when delete button is clicked', () => {
        renderWithProviders(<TenantsTable {...defaultProps} />)

        const deleteButtons = screen.getAllByTitle('Delete')
        fireEvent.click(deleteButtons[0])

        expect(defaultProps.onDelete).toHaveBeenCalledWith(mockTenants[0].id)
    })

    it('handles search input', () => {
        const { store } = renderWithProviders(<TenantsTable {...defaultProps} />)

        const searchInput = screen.getByPlaceholderText('Search tenants...')
        fireEvent.change(searchInput, { target: { value: 'John' } })

        expect(store.getState().ui.searchTerm).toBe('John')
    })
})
