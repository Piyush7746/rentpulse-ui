import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'

// Manual Mocks
const mockSignOut = vi.fn()
const mockIsAdmin = vi.fn(() => false)

vi.mock('../../../contexts/AuthContext', () => ({
    useAuth: () => ({ signOut: mockSignOut, user: { email: 'landlord@example.com' } })
}))
vi.mock('../../../contexts/AdminContext', () => ({
    useAdmin: () => ({ isAdmin: mockIsAdmin() })
}))
vi.mock('../../../contexts/OrganizationContext', () => ({
    useOrganization: () => ({ currentOrganization: { id: 'org1', name: 'Test Org' }, organizations: [] })
}))

import { renderWithProviders } from '../../../test/test-utils'
import Header from '../Header'

describe('Header Component', () => {
    it('renders logo and user email', () => {
        renderWithProviders(<Header />)
        expect(screen.getByText('RentPulse')).toBeInTheDocument()
        expect(screen.getByText('landlord@example.com')).toBeInTheDocument()
    })

    it('calls signOut when sign out button is clicked', () => {
        renderWithProviders(<Header />)
        const signOutBtn = screen.getByText('Sign out')
        fireEvent.click(signOutBtn)
        expect(mockSignOut).toHaveBeenCalled()
    })

    it('shows admin portal button when user is admin', () => {
        mockIsAdmin.mockReturnValue(true)
        renderWithProviders(<Header />)
        expect(screen.getByText('Admin Portal')).toBeInTheDocument()
    })
})
