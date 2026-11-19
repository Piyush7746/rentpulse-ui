import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, fireEvent, waitFor } from '@testing-library/react'
import React from 'react'
import ExpensesView from '../ExpensesView'
import { renderWithProviders } from '../../../test/test-utils'

const mockExpenses = {
    items: [
        {
            id: '1',
            amount: 100,
            date: '2024-01-01',
            category: 'maintenance',
            description: 'Fix Sink',
            property: { title: 'Main St Apt' }
        },
        {
            id: '2',
            amount: 50,
            date: '2024-01-02',
            category: 'utilities',
            description: 'Water Bill',
            property: { title: 'Oak Ave House' }
        }
    ]
}

const mockProperties = {
    items: [
        { id: 'p1', title: 'Main St Apt' },
        { id: 'p2', title: 'Oak Ave House' }
    ]
}

// Mock hooks
vi.mock('../../../hooks/useDomainState', () => ({
    useExpenses: () => mockExpenses,
    useProperties: () => mockProperties
}))

vi.mock('../../../contexts/AuthContext', () => ({
    useAuth: () => ({ user: { id: 'user123' } })
}))

describe('ExpensesView', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('renders expenses list correctly', () => {
        renderWithProviders(<ExpensesView />)

        // Multiple instances since we have desktop table and mobile cards
        expect(screen.getAllByText('Fix Sink')[0]).toBeInTheDocument()
        expect(screen.getAllByText('Water Bill')[0]).toBeInTheDocument()
        expect(screen.getByText(/Total:/i)).toBeInTheDocument()
        expect(screen.getByText('-$150.00')).toBeInTheDocument()
    })

    it('opens add expense modal', () => {
        renderWithProviders(<ExpensesView />)

        const addBtn = screen.getByText('Add Expense')
        fireEvent.click(addBtn)

        expect(screen.getByText('Add New Expense')).toBeInTheDocument()
    })

    it('handles search filtering', () => {
        renderWithProviders(<ExpensesView />)

        const searchInput = screen.getByPlaceholderText('Search expenses...')
        fireEvent.change(searchInput, { target: { value: 'Water' } })

        expect(screen.getByText('Water Bill')).toBeInTheDocument()
        expect(screen.queryByText('Fix Sink')).not.toBeInTheDocument()
    })

    it('shows empty message when no expenses match search', () => {
        renderWithProviders(<ExpensesView />)

        const searchInput = screen.getByPlaceholderText('Search expenses...')
        fireEvent.change(searchInput, { target: { value: 'NonExistent' } })

        expect(screen.getAllByText('No expenses found. Add one to get started.')[0]).toBeInTheDocument()
    })
})
