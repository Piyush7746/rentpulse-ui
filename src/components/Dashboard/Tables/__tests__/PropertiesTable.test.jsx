import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import PropertiesTable from '../PropertiesTable'
import { renderWithProviders } from '../../../../test/test-utils'

const mockProperties = [
    {
        id: '1',
        title: 'Luxury Apartment',
        address: '123 Main St',
        type: 'apartment',
        rent: 2000,
        bedrooms: 2,
        bathrooms: 2
    },
    {
        id: '2',
        title: 'Modern House',
        address: '456 Oak Ave',
        type: 'house',
        rent: 3000,
        bedrooms: 3,
        bathrooms: 2
    }
]

describe('PropertiesTable', () => {
    const defaultProps = {
        properties: mockProperties,
        loading: false,
        selectedItems: [],
        onSelectItem: vi.fn(),
        onSelectAll: vi.fn(),
        onBulkDelete: vi.fn(),
        onEdit: vi.fn(),
        onDelete: vi.fn(),
        onRefresh: vi.fn()
    }

    it('renders properties list correctly', () => {
        renderWithProviders(<PropertiesTable {...defaultProps} />)

        expect(screen.getAllByText('Luxury Apartment').length).toBeGreaterThan(0)
        expect(screen.getAllByText('Modern House').length).toBeGreaterThan(0)
        expect(screen.getAllByText('123 Main St').length).toBeGreaterThan(0)
        expect(screen.getAllByText('$2,000/mo').length).toBeGreaterThan(0)
    })

    it('shows empty state when no properties', () => {
        renderWithProviders(<PropertiesTable {...defaultProps} properties={[]} />)

        expect(screen.getByText('No properties found')).toBeInTheDocument()
    })

    it('calls onRefresh when refresh button is clicked', () => {
        renderWithProviders(<PropertiesTable {...defaultProps} />)

        const refreshBtn = screen.getByLabelText('Refresh properties')
        fireEvent.click(refreshBtn)

        expect(defaultProps.onRefresh).toHaveBeenCalled()
    })

    it('calls onEdit when edit button is clicked', () => {
        renderWithProviders(<PropertiesTable {...defaultProps} />)

        const editButtons = screen.getAllByTitle('Edit')
        fireEvent.click(editButtons[0])

        expect(defaultProps.onEdit).toHaveBeenCalledWith(mockProperties[0])
    })

    it('calls onDelete when delete button is clicked', () => {
        renderWithProviders(<PropertiesTable {...defaultProps} />)

        const deleteButtons = screen.getAllByTitle('Delete')
        fireEvent.click(deleteButtons[0])

        expect(defaultProps.onDelete).toHaveBeenCalledWith(mockProperties[0].id)
    })

    it('handles search input', () => {
        const { store } = renderWithProviders(<PropertiesTable {...defaultProps} />)

        const searchInput = screen.getByPlaceholderText('Search properties...')
        fireEvent.change(searchInput, { target: { value: 'Luxury' } })

        expect(store.getState().ui.searchTerm).toBe('Luxury')
    })

    it('shows bulk delete button when items are selected', () => {
        renderWithProviders(<PropertiesTable {...defaultProps} selectedItems={['1']} />)

        expect(screen.getAllByText('Delete').length).toBeGreaterThan(0)
        expect(screen.getByText('1 selected')).toBeInTheDocument()
    })
})
