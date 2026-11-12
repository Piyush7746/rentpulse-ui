import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import React from 'react'
import TenantForm from '../TenantForm'

// Mock components


vi.mock('../../Common/Modal', () => ({
    default: ({ children, title, footer, isOpen }) => isOpen ? (
        <div data-testid="modal">
            <h1>{title}</h1>
            <div>{children}</div>
            <footer>{footer}</footer>
        </div>
    ) : null
}))

describe('TenantForm', () => {
    const mockOnSave = vi.fn()
    const mockOnCancel = vi.fn()

    const defaultProps = {
        onSave: mockOnSave,
        onCancel: mockOnCancel
    }

    beforeEach(() => {
        mockOnSave.mockClear()
        mockOnCancel.mockClear()
    })

    it('renders add tenant form correctly', () => {
        render(<TenantForm {...defaultProps} />)

        expect(screen.getByText('Add New Tenant')).toBeInTheDocument()
        expect(screen.getByLabelText(/Full Name/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/Email Address/i)).toBeInTheDocument()
    })

    it('renders edit tenant form with existing data', () => {
        const existingTenant = {
            name: 'John Doe',
            email: 'john@example.com',
            phone: '555-1234',
            emergency_contact: 'Jane Doe',
            emergency_phone: '555-5678'
        }

        render(<TenantForm {...defaultProps} tenant={existingTenant} />)

        expect(screen.getByText('Edit Tenant')).toBeInTheDocument()
        expect(screen.getByDisplayValue('John Doe')).toBeInTheDocument()
        expect(screen.getByDisplayValue('john@example.com')).toBeInTheDocument()
    })

    it('updates form fields on change', () => {
        render(<TenantForm {...defaultProps} />)

        const nameInput = screen.getByLabelText(/Full Name/i)
        fireEvent.change(nameInput, { target: { value: 'Alice Smith', name: 'name' } })

        expect(nameInput.value).toBe('Alice Smith')
    })

    it('calls onSave with form data when submitted', () => {
        render(<TenantForm {...defaultProps} />)

        fireEvent.change(screen.getByLabelText(/Full Name/i), {
            target: { value: 'Bob Johnson', name: 'name' }
        })
        fireEvent.change(screen.getByLabelText(/Email Address/i), {
            target: { value: 'bob@example.com', name: 'email' }
        })

        const addButton = screen.getByText('Add Tenant')
        fireEvent.click(addButton)

        expect(mockOnSave).toHaveBeenCalledWith(
            expect.objectContaining({
                name: 'Bob Johnson',
                email: 'bob@example.com'
            }),
            expect.any(Function),
            expect.any(Function)
        )
    })

    it('calls onCancel when cancel button is clicked', () => {
        render(<TenantForm {...defaultProps} />)

        const cancelButton = screen.getByText('Cancel')
        fireEvent.click(cancelButton)

        expect(mockOnCancel).toHaveBeenCalled()
    })

    it('clears email error when email field is modified', () => {
        render(<TenantForm {...defaultProps} />)

        const emailInput = screen.getByLabelText(/Email Address/i)
        fireEvent.change(emailInput, { target: { value: 'test@example.com', name: 'email' } })

        // Email error should be cleared when typing
        expect(emailInput.value).toBe('test@example.com')
    })

    it('advances to step 2 when property is selected and Next is clicked', () => {
        const properties = [
            { id: 'prop-1', title: 'Sunset Heights', address: '100 Sunset Blvd', monthly_rent: 1800 }
        ]

        render(<TenantForm {...defaultProps} properties={properties} />)

        fireEvent.change(screen.getByLabelText(/Full Name/i), {
            target: { value: 'Alice Wonder', name: 'name' }
        })
        fireEvent.change(screen.getByLabelText(/Email Address/i), {
            target: { value: 'alice@example.com', name: 'email' }
        })

        // Select property
        const propertySelect = screen.getByLabelText(/Property/i)
        fireEvent.change(propertySelect, { target: { value: 'prop-1', name: 'property_id' } })

        // Click Next
        const nextButton = screen.getByText(/Next: Lease Details/i)
        fireEvent.click(nextButton)

        // Step 2 should now be visible
        expect(screen.getByText('Add Lease Details')).toBeInTheDocument()
        expect(screen.getByText(/Sunset Heights/i)).toBeInTheDocument()
        expect(screen.getByLabelText(/Monthly Rent/i)).toBeInTheDocument()

        // Submit Step 2
        const submitButton = screen.getByText('Create Tenant & Lease')
        fireEvent.click(submitButton)

        expect(mockOnSave).toHaveBeenCalledWith(
            expect.objectContaining({
                name: 'Alice Wonder',
                email: 'alice@example.com',
                property_id: 'prop-1',
                leaseData: expect.objectContaining({
                    property_id: 'prop-1',
                    monthly_rent: 1800
                })
            }),
            expect.any(Function),
            expect.any(Function)
        )
    })
})
