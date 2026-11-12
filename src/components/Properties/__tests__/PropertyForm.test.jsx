import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import React from 'react'
import PropertyForm from '../PropertyForm'

// Mock Lucide icons


// Mock Modal to avoid Portal issues in basic tests
vi.mock('../../Common/Modal', () => ({
    default: ({ children, title, footer, isOpen }) => isOpen ? (
        <div data-testid="modal">
            <h1>{title}</h1>
            <div>{children}</div>
            <footer>{footer}</footer>
        </div>
    ) : null
}))

describe('PropertyForm', () => {
    const mockOnSave = vi.fn()
    const mockOnCancel = vi.fn()

    const defaultProps = {
        onSave: mockOnSave,
        onCancel: mockOnCancel
    }

    it('renders add property form correctly', () => {
        render(<PropertyForm {...defaultProps} />)

        expect(screen.getByText('Add New Property')).toBeInTheDocument()
        expect(screen.getByLabelText(/Property Title/i)).toBeInTheDocument()
    })

    it('renders edit property form with existing data', () => {
        const existingProperty = {
            title: 'Test Property',
            street_address: '123 Test St',
            city: 'Test City',
            rent: '1000'
        }
        render(<PropertyForm {...defaultProps} property={existingProperty} />)

        expect(screen.getByText('Edit Property')).toBeInTheDocument()
        expect(screen.getByDisplayValue('Test Property')).toBeInTheDocument()
    })

    it('updates form fields on change', () => {
        render(<PropertyForm {...defaultProps} />)

        const titleInput = screen.getByLabelText(/Property Title/i)
        fireEvent.change(titleInput, { target: { value: 'New Apartment', name: 'title' } })

        expect(titleInput.value).toBe('New Apartment')
    })

    it('calls onSave with form data when submitted', async () => {
        render(<PropertyForm {...defaultProps} />)

        fireEvent.change(document.getElementById('title'), {
            target: { value: 'Luxury Villa', name: 'title' }
        })
        fireEvent.change(document.getElementById('street_address'), {
            target: { value: '456 Royal Rd', name: 'street_address' }
        })
        fireEvent.change(document.getElementById('province'), {
            target: { value: 'ON', name: 'province' }
        })
        fireEvent.change(document.getElementById('city'), {
            target: { value: 'Toronto', name: 'city' }
        })
        fireEvent.change(document.getElementById('postal_code'), {
            target: { value: 'A1A 1A1', name: 'postal_code' }
        })
        fireEvent.change(document.getElementById('rent'), {
            target: { value: '5000', name: 'rent' }
        })
        fireEvent.change(screen.getByLabelText(/Bedrooms/i), {
            target: { value: '3', name: 'bedrooms' }
        })
        fireEvent.change(screen.getByLabelText(/Bathrooms/i), {
            target: { value: '2', name: 'bathrooms' }
        })

        const saveButton = screen.getByText('Add Property')
        fireEvent.click(saveButton)

        await waitFor(() => {
            expect(mockOnSave).toHaveBeenCalledWith(expect.objectContaining({
                title: 'Luxury Villa',
                street_address: '456 Royal Rd',
                city: 'Toronto',
                province: 'ON',
                bedrooms: '3',
                bathrooms: '2'
            }))
        })
    })

    it('calls onCancel when cancel button is clicked', () => {
        render(<PropertyForm {...defaultProps} />)

        const cancelButton = screen.getByText('Cancel')
        fireEvent.click(cancelButton)

        expect(mockOnCancel).toHaveBeenCalled()
    })
})
