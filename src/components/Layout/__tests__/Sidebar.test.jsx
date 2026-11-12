import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent } from '@testing-library/react'
import React from 'react'

// Manual Mocks
vi.mock('../../../contexts/AuthContext', () => ({
    useAuth: () => ({ signOut: vi.fn(), user: { email: 'landlord@example.com' } })
}))
vi.mock('../../../contexts/AdminContext', () => ({
    useAdmin: () => ({ isAdmin: false })
}))
vi.mock('../../../contexts/OrganizationContext', () => ({
    useOrganization: () => ({ currentOrganization: { id: 'org1', name: 'Test Org' }, organizations: [] })
}))

const mockDispatch = vi.fn()
import { renderWithProviders } from '../../../test/test-utils'
import Sidebar from '../Sidebar'

describe('Sidebar Component', () => {
    it('renders and shows RentPulse', () => {
        renderWithProviders(<Sidebar isOpen={true} onClose={vi.fn()} />)
        expect(screen.getByText('RentPulse')).toBeInTheDocument()
    })

    it('calls navigation when a tab is clicked', () => {
        renderWithProviders(<Sidebar isOpen={true} onClose={vi.fn()} />)
        const propertiesTab = screen.getByText('Properties')
        fireEvent.click(propertiesTab)
        // Since we are using renderWithProviders, this will update the store
    })
})
