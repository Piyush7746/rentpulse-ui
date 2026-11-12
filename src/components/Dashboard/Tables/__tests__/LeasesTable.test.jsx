import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import LeasesTable from '../LeasesTable'
import { renderWithProviders } from '../../../../test/test-utils'

// Use future dates so they aren't marked as expired (current date is Jan 2026)
const mockLeases = [
    {
        id: '1',
        start_date: '2026-01-01',
        end_date: '2026-12-31',
        monthly_rent: 2000,
        status: 'active',
        signing_status: 'fully_signed',
        property: { title: 'Main Street Apartment' },
        tenant: { name: 'John Doe', email: 'john@example.com' }
    },
    {
        id: '2',
        start_date: '2026-02-01',
        end_date: '2027-01-31',
        monthly_rent: 2500,
        status: 'pending',
        signing_status: 'pending_tenant',
        property: { title: 'Oak Avenue House' },
        tenant: { name: 'Jane Smith', email: 'jane@example.com' }
    }
]

const mockDocuments = {
    items: [
        { id: 'doc1', lease_id: '1', type: 'lease_agreement', name: 'Lease 1' }
    ]
}

describe('LeasesTable', () => {
    const defaultProps = {
        leases: mockLeases,
        loading: false,
        selectedItems: [],
        onSelectItem: vi.fn(),
        onSelectAll: vi.fn(),
        onBulkDelete: vi.fn(),
        onEdit: vi.fn(),
        onDelete: vi.fn(),
        onViewDocument: vi.fn(),
        documents: mockDocuments,
        onRefresh: vi.fn()
    }

    beforeEach(() => {
        vi.clearAllMocks()
        // Mock clipboard
        Object.defineProperty(navigator, 'clipboard', {
            value: {
                writeText: vi.fn().mockResolvedValue(undefined)
            },
            configurable: true,
            writable: true
        })
    })

    it('renders leases list correctly', () => {
        renderWithProviders(<LeasesTable {...defaultProps} />)
        expect(screen.getAllByText('Main Street Apartment').length).toBeGreaterThan(0)
        expect(screen.getAllByText('Oak Avenue House').length).toBeGreaterThan(0)
        expect(screen.getAllByText('John Doe').length).toBeGreaterThan(0)
    })

    it('shows empty state when no leases', () => {
        renderWithProviders(<LeasesTable {...defaultProps} leases={[]} />)
        expect(screen.getByText('No active leases found')).toBeInTheDocument()
    })

    it('calls onRefresh when refresh button is clicked', () => {
        renderWithProviders(<LeasesTable {...defaultProps} />)
        const refreshBtn = screen.getByTitle('Refresh')
        fireEvent.click(refreshBtn)
        expect(defaultProps.onRefresh).toHaveBeenCalled()
    })

    it('calls onEdit when edit button is clicked', () => {
        renderWithProviders(<LeasesTable {...defaultProps} />)
        const editButtons = screen.getAllByRole('button', { name: /edit/i })
        fireEvent.click(editButtons[0])
        expect(defaultProps.onEdit).toHaveBeenCalled()
    })

    it('calls onDelete when delete button is clicked', () => {
        renderWithProviders(<LeasesTable {...defaultProps} />)
        const deleteButtons = screen.getAllByRole('button', { name: /delete/i })
        fireEvent.click(deleteButtons[0])
        expect(defaultProps.onDelete).toHaveBeenCalled()
    })

    it('calls onViewDocument when view button is clicked', () => {
        renderWithProviders(<LeasesTable {...defaultProps} />)
        const viewButtons = screen.getAllByRole('button', { name: /view/i })
        fireEvent.click(viewButtons[0])
        expect(defaultProps.onViewDocument).toHaveBeenCalled()
    })

    it('handles clipboard copy for review link', async () => {
        renderWithProviders(<LeasesTable {...defaultProps} />)
        // Match by role and name pattern
        const copyButtons = screen.getAllByRole('button', { name: /copy link/i })
        fireEvent.click(copyButtons[0])
        expect(navigator.clipboard.writeText).toHaveBeenCalled()
    })

    it('handles search input', () => {
        const { store } = renderWithProviders(<LeasesTable {...defaultProps} />)
        const searchInput = screen.getByPlaceholderText('Search leases...')
        fireEvent.change(searchInput, { target: { value: 'Main' } })
        expect(store.getState().ui.searchTerm).toBe('Main')
    })
})
