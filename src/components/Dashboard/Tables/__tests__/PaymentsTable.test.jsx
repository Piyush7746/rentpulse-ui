import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import PaymentsTable from '../PaymentsTable'
import { renderWithProviders } from '../../../../test/test-utils'

const mockPayments = [
    {
        id: '1',
        amount: 2000,
        due_date: '2024-01-01',
        status: 'pending',
        tenant: { name: 'John Doe' },
        lease: { property: { title: 'Main St Apt' } }
    },
    {
        id: '2',
        amount: 2500,
        due_date: '2024-02-01',
        status: 'paid',
        payment_date: '2024-02-05',
        payment_method: 'bank_transfer',
        tenant: { name: 'Jane Smith' },
        lease: { property: { title: 'Oak Ave House' } }
    }
]

describe('PaymentsTable', () => {
    const defaultProps = {
        payments: mockPayments,
        loading: false,
        selectedItems: [],
        onSelectItem: vi.fn(),
        onSelectAll: vi.fn(),
        onBulkDelete: vi.fn(),
        onEdit: vi.fn(),
        onDelete: vi.fn(),
        onMarkPaid: vi.fn(),
        onRefresh: vi.fn()
    }

    it('renders payments list correctly', () => {
        renderWithProviders(<PaymentsTable {...defaultProps} />)

        expect(screen.getAllByText('John Doe').length).toBeGreaterThan(0)
        expect(screen.getAllByText('Jane Smith').length).toBeGreaterThan(0)
        expect(screen.getAllByText('$2,000').length).toBeGreaterThan(0)
        expect(screen.getAllByText('Pending').length).toBeGreaterThan(0)
        expect(screen.getAllByText('Paid').length).toBeGreaterThan(0)
    })

    it('shows empty state when no payments', () => {
        renderWithProviders(<PaymentsTable {...defaultProps} payments={[]} />)

        expect(screen.getByText('No payments found')).toBeInTheDocument()
    })

    it('calls onRefresh when refresh button is clicked', () => {
        renderWithProviders(<PaymentsTable {...defaultProps} />)

        const refreshBtn = screen.getByLabelText('Refresh payments')
        fireEvent.click(refreshBtn)

        expect(defaultProps.onRefresh).toHaveBeenCalled()
    })

    it('calls onEdit when edit button is clicked', () => {
        renderWithProviders(<PaymentsTable {...defaultProps} />)

        const editButtons = screen.getAllByTitle('Edit')
        fireEvent.click(editButtons[0])

        expect(defaultProps.onEdit).toHaveBeenCalledWith(mockPayments[0])
    })

    it('calls onDelete when delete button is clicked', () => {
        renderWithProviders(<PaymentsTable {...defaultProps} />)

        const deleteButtons = screen.getAllByTitle('Delete')
        fireEvent.click(deleteButtons[0])

        expect(defaultProps.onDelete).toHaveBeenCalledWith(mockPayments[0].id)
    })

    it('calls onMarkPaid when mark paid button is clicked', () => {
        renderWithProviders(<PaymentsTable {...defaultProps} />)

        const markPaidBtn = screen.getAllByTitle('Mark as Paid')[0]
        fireEvent.click(markPaidBtn)

        expect(defaultProps.onMarkPaid).toHaveBeenCalledWith(mockPayments[0])
    })

    it('handles search input', () => {
        const { store } = renderWithProviders(<PaymentsTable {...defaultProps} />)

        const searchInput = screen.getByPlaceholderText('Search payments...')
        fireEvent.change(searchInput, { target: { value: 'John' } })

        expect(store.getState().ui.searchTerm).toBe('John')
    })
})
