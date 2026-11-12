import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import RecentActivity from '../RecentActivity'
import { renderWithProviders } from '../../../test/test-utils'

const mockProperties = [
    {
        id: '1',
        title: 'Main St Apt',
        address: '123 Main St',
        status: 'occupied',
        property_type: 'apartment'
    }
]

describe('RecentActivity', () => {
    const defaultProps = {
        properties: mockProperties,
        onEdit: vi.fn(),
        onDelete: vi.fn(),
        onAdd: vi.fn(),
        onViewAll: vi.fn(),
        onRefresh: vi.fn()
    }

    it('renders recent properties correctly', () => {
        renderWithProviders(<RecentActivity {...defaultProps} />)

        expect(screen.getByText('Recent Properties')).toBeInTheDocument()
        expect(screen.getByText('Main St Apt')).toBeInTheDocument()
    })

    it('calls onViewAll when button is clicked', () => {
        renderWithProviders(<RecentActivity {...defaultProps} />)

        const viewAllBtn = screen.getByText('View All')
        fireEvent.click(viewAllBtn)

        expect(defaultProps.onViewAll).toHaveBeenCalled()
    })

    it('shows empty state when no properties', () => {
        renderWithProviders(<RecentActivity {...defaultProps} properties={[]} />)

        expect(screen.getByText('No properties yet')).toBeInTheDocument()
        const addBtn = screen.getByText('Add Property')
        fireEvent.click(addBtn)
        expect(defaultProps.onAdd).toHaveBeenCalled()
    })
})
