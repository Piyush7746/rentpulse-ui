import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import React from 'react'
import MaintenanceForm from '../MaintenanceForm'

// Mock components
vi.mock('lucide-react', () => ({ Save: () => <div data-testid="save-icon" /> }))
vi.mock('../../Common/Modal', () => ({
    default: ({ children, title, footer, isOpen }) => isOpen ? (
        <div data-testid="modal">
            <h1>{title}</h1>
            {children}
            <footer>{footer}</footer>
        </div>
    ) : null
}))

describe('MaintenanceForm', () => {
    const mockProperties = [{ id: 'p1', title: 'Property 1', address: '123 Main' }]
    const mockTenants = [{ id: 't1', name: 'John', email: 'john@test.com' }]
    const mockVendors = [{ id: 'v1', name: 'Plumber Co', specialty: ['plumbing'] }]
    const mockOnSave = vi.fn()
    const mockOnCancel = vi.fn()

    const defaultProps = {
        properties: mockProperties,
        tenants: mockTenants,
        vendors: mockVendors,
        onSave: mockOnSave,
        onCancel: mockOnCancel
    }

    it('renders create maintenance request form', () => {
        render(<MaintenanceForm {...defaultProps} />)
        expect(screen.getByText('Create New Maintenance Request')).toBeInTheDocument()
    })

    it('updates form fields on change', () => {
        render(<MaintenanceForm {...defaultProps} />)
        const titleInput = screen.getByPlaceholderText(/Leaky faucet/i)
        fireEvent.change(titleInput, { target: { value: 'Broken AC', name: 'title' } })
        expect(titleInput.value).toBe('Broken AC')
    })

    it('calls onCancel when cancel is clicked', () => {
        render(<MaintenanceForm {...defaultProps} />)
        fireEvent.click(screen.getByText('Cancel'))
        expect(mockOnCancel).toHaveBeenCalled()
    })
})
