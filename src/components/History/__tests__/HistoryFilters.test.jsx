import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import HistoryFilters from '../HistoryFilters'
import { renderWithProviders } from '../../../test/test-utils'

describe('HistoryFilters', () => {
    const defaultProps = {
        searchTerm: '',
        setSearchTerm: vi.fn(),
        activeTab: 'property',
        selectedProperty: '',
        setSelectedProperty: vi.fn(),
        selectedTenant: '',
        setSelectedTenant: vi.fn(),
        properties: [{ id: 'p1', title: 'Main St Apt' }],
        tenants: [{ id: 't1', name: 'John Doe' }],
        activityFilter: '',
        setActivityFilter: vi.fn(),
        activityTypes: ['tenant_moved_in', 'property_created'],
        dateRange: 'all',
        setDateRange: vi.fn(),
        onClear: vi.fn()
    }

    it('renders filters correctly', () => {
        renderWithProviders(<HistoryFilters {...defaultProps} />)

        expect(screen.getByPlaceholderText('Search activities...')).toBeInTheDocument()
        expect(screen.getByText('All Properties')).toBeInTheDocument()
        expect(screen.getByText('All Activities')).toBeInTheDocument()
    })

    it('calls setSearchTerm on input change', () => {
        renderWithProviders(<HistoryFilters {...defaultProps} />)

        const input = screen.getByPlaceholderText('Search activities...')
        fireEvent.change(input, { target: { value: 'test' } })

        expect(defaultProps.setSearchTerm).toHaveBeenCalledWith('test')
    })

    it('calls onClear when clear button is clicked', () => {
        renderWithProviders(<HistoryFilters {...defaultProps} />)

        const clearBtn = screen.getByText('Clear Filters')
        fireEvent.click(clearBtn)

        expect(defaultProps.onClear).toHaveBeenCalled()
    })

    it('shows tenant selector in tenant tab', () => {
        renderWithProviders(<HistoryFilters {...defaultProps} activeTab="tenant" />)

        expect(screen.getByText('All Tenants')).toBeInTheDocument()
        expect(screen.queryByText('All Properties')).not.toBeInTheDocument()
    })
})
