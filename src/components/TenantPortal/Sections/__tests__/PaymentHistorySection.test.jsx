import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'
import PaymentHistorySection from '../PaymentHistorySection'
import { renderWithProviders } from '../../../../test/test-utils'

const mockPayments = [
    {
        id: '1',
        due_date: '2024-01-01',
        amount: 2000,
        status: 'pending'
    },
    {
        id: '2',
        due_date: '2023-12-01',
        amount: 2000,
        status: 'paid',
        paid_date: '2023-12-01'
    }
]

describe('PaymentHistorySection', () => {
    const defaultProps = {
        payments: mockPayments,
        onPay: vi.fn(),
        processingPayment: null,
        formatDate: (d) => d,
        getStatusColor: (s) => s === 'paid' ? 'bg-green-100' : 'bg-yellow-100'
    }

    it('renders payment records correctly', () => {
        renderWithProviders(<PaymentHistorySection {...defaultProps} />)

        expect(screen.getAllByText('2024-01-01')[0]).toBeInTheDocument()

        // Items appear in both mobile cards and desktop table
        const pendingLabels = screen.getAllByText(/pending/i)
        expect(pendingLabels.length).toBeGreaterThanOrEqual(1)

        expect(screen.getAllByText(/Make Payment/i)[0]).toBeInTheDocument()
    })

    it('calls onPayRentClick when pay button is clicked', () => {
        renderWithProviders(<PaymentHistorySection {...defaultProps} onPayRentClick={defaultProps.onPay} />)

        const payBtn = screen.getByText(/Make Payment/i)
        fireEvent.click(payBtn)

        expect(defaultProps.onPay).toHaveBeenCalled()
    })

    // it('shows loading state on pay button when processing', () => {
    //     const { container } = renderWithProviders(<PaymentHistorySection {...defaultProps} processingPayment="1" />)
    //     expect(container.querySelector('.animate-spin')).toBeInTheDocument()
    // })
})
