import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import ApplicationsTable from '../ApplicationsTable'
import { renderWithProviders } from '../../../test/test-utils'

const mockApplications = [
    {
        id: '1',
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
        phone: '123-456-7890',
        income: 60000,
        status: 'pending',
        message: 'Hello!',
        created_at: '2024-01-01T10:00:00Z'
    },
    {
        id: '2',
        first_name: 'Jane',
        last_name: 'Smith',
        email: 'jane@example.com',
        phone: '987-654-3210',
        income: 75000,
        status: 'approved',
        message: 'I love this place.',
        created_at: '2024-01-02T11:00:00Z'
    }
]

describe('ApplicationsTable', () => {
    const defaultProps = {
        applications: mockApplications,
        loading: false,
        onUpdateStatus: vi.fn(),
        onDelete: vi.fn()
    }

    it('renders applications list correctly', () => {
        renderWithProviders(<ApplicationsTable {...defaultProps} />)

        expect(screen.getAllByText('John Doe').length).toBeGreaterThan(0)
        expect(screen.getAllByText('Jane Smith').length).toBeGreaterThan(0)
        expect(screen.getAllByText('pending').length).toBeGreaterThan(0)
        expect(screen.getAllByText('approved').length).toBeGreaterThan(0)
    })

    it('shows empty state when no applications', () => {
        renderWithProviders(<ApplicationsTable {...defaultProps} applications={[]} />)

        expect(screen.getAllByText('No applications found.').length).toBeGreaterThan(0)
    })

    it('calls onUpdateStatus when approve button is clicked', () => {
        renderWithProviders(<ApplicationsTable {...defaultProps} />)

        const approveButtons = screen.getAllByTitle('Approve')
        fireEvent.click(approveButtons[0])

        expect(defaultProps.onUpdateStatus).toHaveBeenCalledWith(mockApplications[0].id, 'approved')
    })

    it('calls onUpdateStatus when reject button is clicked', () => {
        renderWithProviders(<ApplicationsTable {...defaultProps} />)

        const rejectButtons = screen.getAllByTitle('Reject')
        fireEvent.click(rejectButtons[0])

        expect(defaultProps.onUpdateStatus).toHaveBeenCalledWith(mockApplications[0].id, 'rejected')
    })

    it('calls onDelete when delete button is clicked', () => {
        renderWithProviders(<ApplicationsTable {...defaultProps} />)

        const deleteButtons = screen.getAllByTitle('Delete')
        fireEvent.click(deleteButtons[0])

        expect(defaultProps.onDelete).toHaveBeenCalledWith(mockApplications[0].id)
    })
})
