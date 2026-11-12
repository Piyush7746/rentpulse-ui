import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import MaintenanceRequestsSection from '../MaintenanceRequestsSection'
import { renderWithProviders } from '../../../../test/test-utils'

const mockRequests = [
    {
        id: '1',
        title: 'Broken Faucet',
        description: 'Kitchen faucet is leaking',
        status: 'new',
        property: { title: 'Main St Apt' },
        created_at: '2024-01-01'
    }
]

describe('MaintenanceRequestsSection', () => {
    const defaultProps = {
        requests: mockRequests,
        onAdd: vi.fn(),
        onEdit: vi.fn(),
        onDelete: vi.fn(),
        formatDate: (d) => d
    }

    it('renders requests correctly', () => {
        renderWithProviders(<MaintenanceRequestsSection {...defaultProps} />)

        expect(screen.getByText('Broken Faucet')).toBeInTheDocument()
        expect(screen.getByText('Kitchen faucet is leaking')).toBeInTheDocument()
        expect(screen.getByText('new')).toBeInTheDocument()
    })

    it('calls onAdd when submit button is clicked', () => {
        renderWithProviders(<MaintenanceRequestsSection {...defaultProps} />)

        const addBtn = screen.getByText(/Submit New Request/i)
        fireEvent.click(addBtn)

        expect(defaultProps.onAdd).toHaveBeenCalled()
    })

    it('calls onEdit when edit icon is clicked', () => {
        renderWithProviders(<MaintenanceRequestsSection {...defaultProps} />)

        const editBtn = screen.getByTitle('Edit')
        fireEvent.click(editBtn)

        expect(defaultProps.onEdit).toHaveBeenCalledWith(mockRequests[0])
    })
})
