import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import ActiveLeasesSection from '../ActiveLeasesSection'
import { renderWithProviders } from '../../../../test/test-utils'

const mockLeases = [
    {
        id: '1',
        monthly_rent: 2000,
        start_date: '2024-01-01',
        end_date: '2024-12-31',
        property: { title: 'Main Street Apartment', address: '123 Main St' }
    }
]

const mockDocuments = [
    { id: 'doc1', lease_id: '1', name: 'Lease Agreement' }
]

describe('ActiveLeasesSection', () => {
    const defaultProps = {
        activeLeases: mockLeases,
        leaseDocuments: mockDocuments,
        onViewDocument: vi.fn(),
        formatDate: (d) => d
    }

    it('renders lease information correctly', () => {
        renderWithProviders(<ActiveLeasesSection {...defaultProps} />)

        expect(screen.getByText('Main Street Apartment')).toBeInTheDocument()
        expect(screen.getByText('$2000')).toBeInTheDocument()
        expect(screen.getByText(/View Agreement/i)).toBeInTheDocument()
    })

    it('calls onViewDocument when button is clicked', () => {
        renderWithProviders(<ActiveLeasesSection {...defaultProps} />)

        const viewBtn = screen.getByText(/View Agreement/i)
        fireEvent.click(viewBtn)

        expect(defaultProps.onViewDocument).toHaveBeenCalledWith(mockDocuments[0])
    })

    it('shows empty state when no leases', () => {
        renderWithProviders(<ActiveLeasesSection {...defaultProps} activeLeases={[]} />)
        expect(screen.getByText('No active leases found.')).toBeInTheDocument()
    })
})
