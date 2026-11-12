import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import MaintenanceTable from '../MaintenanceTable'
import { renderWithProviders } from '../../../../test/test-utils'

const mockRequests = [
    {
        id: '1',
        title: 'Leaking Faucet',
        description: 'Faucet in the kitchen is leaking.',
        priority: 'high',
        status: 'new',
        created_at: '2024-01-01T10:00:00Z',
        property: { title: 'Main St Apt' }
    },
    {
        id: '2',
        title: 'Broken Light',
        description: 'Bedroom light is not working.',
        priority: 'medium',
        status: 'in_progress',
        created_at: '2024-01-02T11:00:00Z',
        property: { title: 'Oak Ave House' }
    }
]

describe('MaintenanceTable', () => {
    const defaultProps = {
        maintenanceRequests: mockRequests,
        loading: false,
        selectedItems: [],
        onSelectItem: vi.fn(),
        onSelectAll: vi.fn(),
        onBulkDelete: vi.fn(),
        onEdit: vi.fn(),
        onDelete: vi.fn(),
        onUpdateStatus: vi.fn(),
        onRefresh: vi.fn()
    }

    it('renders maintenance requests list correctly', () => {
        renderWithProviders(<MaintenanceTable {...defaultProps} />)

        expect(screen.getAllByText('Leaking Faucet').length).toBeGreaterThan(0)
        expect(screen.getAllByText('Broken Light').length).toBeGreaterThan(0)
        expect(screen.getAllByText('high Priority').length).toBeGreaterThan(0)
        expect(screen.getAllByText('new').length).toBeGreaterThan(0)
    })

    it('shows empty state when no requests', () => {
        renderWithProviders(<MaintenanceTable {...defaultProps} maintenanceRequests={[]} />)

        expect(screen.getByText('No maintenance requests found')).toBeInTheDocument()
    })

    it('calls onRefresh when refresh button is clicked', () => {
        renderWithProviders(<MaintenanceTable {...defaultProps} />)

        const refreshBtn = screen.getByTitle('Refresh')
        fireEvent.click(refreshBtn)

        expect(defaultProps.onRefresh).toHaveBeenCalled()
    })

    it('calls onUpdateStatus when status button is clicked', () => {
        renderWithProviders(<MaintenanceTable {...defaultProps} />)

        const statusButtons = screen.getAllByTitle('Change Status')
        fireEvent.click(statusButtons[0])

        expect(defaultProps.onUpdateStatus).toHaveBeenCalledWith(mockRequests[0], 'in_progress')
    })

    it('handles search input', () => {
        const { store } = renderWithProviders(<MaintenanceTable {...defaultProps} />)

        const searchInput = screen.getByPlaceholderText('Search maintenance...')
        fireEvent.change(searchInput, { target: { value: 'Leaking' } })

        expect(store.getState().ui.searchTerm).toBe('Leaking')
    })
})
