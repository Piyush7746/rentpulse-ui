import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import PaymentsSection from '../PaymentsSection'
import { renderWithProviders } from '../../../../test/test-utils'

const mockPayments = [
    {
        id: '1',
        amount: 2000,
        due_date: '2026-10-01',
        status: 'paid',
        tenant: { id: 't1', name: 'John Doe' },
        lease: { property: { id: 'p1', title: 'Main St Apt' } }
    }
]

describe('PaymentsSection with Month Filter', () => {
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
        userId: 'u1',
        dispatch: vi.fn(),
        isReadOnly: false,
        pagination: { currentPage: 1, totalPages: 1, totalItems: 1, itemsPerPage: 20 },
        onPageChange: vi.fn(),
        onSort: vi.fn(),
        tenants: [{ id: 't1', name: 'John Doe' }],
        properties: [{ id: 'p1', title: 'Main St Apt' }],
        leases: [],
        filters: { tenantId: '', propertyId: '', month: '' },
        onFilterChange: vi.fn()
    }

    it('renders month filter controls', () => {
        renderWithProviders(<PaymentsSection {...defaultProps} />)

        expect(screen.getByText('Filter by Month')).toBeInTheDocument()
        expect(screen.getByLabelText('Filter by Month')).toBeInTheDocument()
        expect(screen.getByText('This Month')).toBeInTheDocument()
    })

    it('calls onFilterChange when month input changes', () => {
        renderWithProviders(<PaymentsSection {...defaultProps} />)

        const monthInput = screen.getByLabelText('Filter by Month')
        fireEvent.change(monthInput, { target: { value: '2026-10' } })

        expect(defaultProps.onFilterChange).toHaveBeenCalledWith({ month: '2026-10' })
    })

    it('calls onFilterChange with current month when This Month button is clicked', () => {
        renderWithProviders(<PaymentsSection {...defaultProps} />)

        const thisMonthBtn = screen.getByText('This Month')
        fireEvent.click(thisMonthBtn)

        const now = new Date()
        const expected = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
        expect(defaultProps.onFilterChange).toHaveBeenCalledWith({ month: expected })
    })

    it('displays active month filter and allows clearing it', () => {
        const onFilterChange = vi.fn()
        renderWithProviders(
            <PaymentsSection
                {...defaultProps}
                filters={{ tenantId: '', propertyId: '', month: '2026-10' }}
                onFilterChange={onFilterChange}
            />
        )

        expect(screen.getByText('Clear Month')).toBeInTheDocument()
        expect(screen.getByText('Active Filters:')).toBeInTheDocument()

        const clearBtn = screen.getByText('Clear Month')
        fireEvent.click(clearBtn)
        expect(onFilterChange).toHaveBeenCalledWith({ month: '' })
    })
})
