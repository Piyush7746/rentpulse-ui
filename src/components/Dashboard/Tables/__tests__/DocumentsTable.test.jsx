import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import DocumentsTable from '../DocumentsTable'
import { renderWithProviders } from '../../../../test/test-utils'

const mockDocuments = [
    {
        id: '1',
        name: 'Lease_Agreement.pdf',
        type: 'lease',
        property: { title: 'Main St Apt' },
        file_size: 1048576, // 1 MB
        created_at: '2024-01-01T10:00:00Z'
    },
    {
        id: '2',
        name: 'Maintenance_Receipt.jpg',
        type: 'receipt',
        tenant: { name: 'John Doe' },
        file_size: 524288, // 0.5 MB
        created_at: '2024-01-02T11:00:00Z'
    }
]

describe('DocumentsTable', () => {
    const defaultProps = {
        documents: mockDocuments,
        loading: false,
        selectedItems: [],
        onSelectItem: vi.fn(),
        onSelectAll: vi.fn(),
        onBulkDelete: vi.fn(),
        onPreview: vi.fn(),
        onDelete: vi.fn(),
        onRefresh: vi.fn()
    }

    it('renders documents list correctly', () => {
        renderWithProviders(<DocumentsTable {...defaultProps} />)

        expect(screen.getAllByText('Lease_Agreement.pdf').length).toBeGreaterThan(0)
        expect(screen.getAllByText('Maintenance_Receipt.jpg').length).toBeGreaterThan(0)
        expect(screen.getAllByText('1.00 MB').length).toBeGreaterThan(0)
        expect(screen.getAllByText('0.50 MB').length).toBeGreaterThan(0)
    })

    it('shows empty state when no documents', () => {
        renderWithProviders(<DocumentsTable {...defaultProps} documents={[]} />)

        expect(screen.getByText('No documents found')).toBeInTheDocument()
    })

    it('calls onRefresh when refresh button is clicked', () => {
        renderWithProviders(<DocumentsTable {...defaultProps} />)

        const refreshBtn = screen.getByTitle('Refresh')
        fireEvent.click(refreshBtn)

        expect(defaultProps.onRefresh).toHaveBeenCalled()
    })

    it('calls onPreview when preview button is clicked', () => {
        renderWithProviders(<DocumentsTable {...defaultProps} />)

        const previewButtons = screen.getAllByTitle('Preview')
        fireEvent.click(previewButtons[0])

        expect(defaultProps.onPreview).toHaveBeenCalledWith(mockDocuments[0])
    })

    it('handles search input', () => {
        const { store } = renderWithProviders(<DocumentsTable {...defaultProps} />)

        const searchInput = screen.getByPlaceholderText('Search documents...')
        fireEvent.change(searchInput, { target: { value: 'Lease' } })

        expect(store.getState().ui.searchTerm).toBe('Lease')
    })
})
