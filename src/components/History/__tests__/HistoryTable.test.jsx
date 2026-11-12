import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import HistoryTable from '../HistoryTable'
import { renderWithProviders } from '../../../test/test-utils'

const mockRecords = [
    {
        id: '1',
        activity_type: 'tenant_moved_in',
        description: 'New tenant moved in',
        created_at: '2024-01-01T10:00:00Z',
        tenant: { name: 'John Doe' },
        tenant_snapshot: { name: 'John Doe' }
    },
    {
        id: '2',
        activity_type: 'property_created',
        title: 'New Property Created',
        created_at: '2024-01-02T11:00:00Z',
        property_snapshot: { title: 'Main St Apt' }
    }
]

const mockFormatDate = (date) => ({
    date: new Date(date).toLocaleDateString(),
    time: new Date(date).toLocaleTimeString()
})

describe('HistoryTable', () => {
    const defaultProps = {
        loading: false,
        records: mockRecords,
        activeTab: 'tenant',
        formatDate: mockFormatDate
    }

    it('renders history records correctly', () => {
        renderWithProviders(<HistoryTable {...defaultProps} />)

        expect(screen.getAllByText('John Doe').length).toBeGreaterThan(0)
        expect(screen.getAllByText('tenant moved in').length).toBeGreaterThan(0)
    })

    it('displays property info in property tab', () => {
        renderWithProviders(<HistoryTable {...defaultProps} activeTab="property" />)

        expect(screen.getAllByText('property created').length).toBeGreaterThan(0)
        expect(screen.getAllByText('Main St Apt').length).toBeGreaterThan(0)
    })

    it('shows loading state', () => {
        renderWithProviders(<HistoryTable {...defaultProps} loading={true} />)
        expect(screen.queryByText('John Doe')).not.toBeInTheDocument()
    })
})
