import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import React from 'react'
import PaymentForm from '../PaymentForm'

// Mock components
vi.mock('../../Common/Modal', () => ({
    default: ({ children, title, footer, isOpen }) => isOpen ? (
        <div data-testid="modal">
            <h1>{title}</h1>
            {children}
            <footer>{footer}</footer>
        </div>
    ) : null
}))

describe('PaymentForm', () => {
    const mockLeases = [{ id: 'l1', property: { id: 'p1', title: 'Apt 1' }, tenant: { name: 'John' }, tenant_id: 't1', monthly_rent: 1000, status: 'active' }]
    const mockTenants = [{ id: 't1', name: 'John Doe', email: 'john@test.com' }]
    const mockOnSave = vi.fn()
    const mockOnCancel = vi.fn()

    const defaultProps = { leases: mockLeases, tenants: mockTenants, onSave: mockOnSave, onCancel: mockOnCancel }

    it('renders create payment form', () => {
        render(<PaymentForm {...defaultProps} />)
        expect(screen.getByText('Create New Payment')).toBeInTheDocument()
    })

    it('auto-populates amount when tenant is selected', () => {
        render(<PaymentForm {...defaultProps} />)
        
        // First select property
        const propertySelect = screen.getByRole('combobox', { name: /Property/i })
        fireEvent.change(propertySelect, { target: { value: 'p1' } })

        // Then select tenant
        const tenantSelect = screen.getByRole('combobox', { name: /Tenant/i })
        fireEvent.change(tenantSelect, { target: { value: 't1' } })

        // Should auto-populate amount
        const amountInput = screen.getByRole('spinbutton', { name: /Amount/i })
        expect(amountInput.value).toBe('1000')
    })

    it('calls onCancel when cancel is clicked', () => {
        render(<PaymentForm {...defaultProps} />)
        fireEvent.click(screen.getByText('Cancel'))
        expect(mockOnCancel).toHaveBeenCalled()
    })
})
