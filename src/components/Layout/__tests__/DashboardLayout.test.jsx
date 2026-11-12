import { describe, it, expect, vi } from 'vitest'
import { screen, fireEvent, render } from '@testing-library/react'
import React from 'react'

// Mock lucide-react
vi.mock('lucide-react', () => ({
    Menu: () => <div data-testid="menu-icon" />
}))

// Mock Sidebar and Button
vi.mock('../Sidebar', () => ({
    default: ({ isOpen }) => <div data-testid="sidebar" data-open={isOpen.toString()}>Sidebar</div>
}))

vi.mock('../../Common/Button', () => ({
    default: ({ children, onClick }) => <button onClick={onClick}>{children}</button>
}))

import DashboardLayout from '../DashboardLayout'

describe('DashboardLayout Component', () => {
    it('renders sidebar and children', () => {
        render(
            <DashboardLayout>
                <div data-testid="child">Content</div>
            </DashboardLayout>
        )

        expect(screen.getByTestId('sidebar')).toBeInTheDocument()
        expect(screen.getByTestId('child')).toBeInTheDocument()
    })

    it('toggles sidebar on mobile header button click', () => {
        render(<DashboardLayout>Content</DashboardLayout>)

        const sidebar = screen.getByTestId('sidebar')
        expect(sidebar.getAttribute('data-open')).toBe('false')

        // Find the hamburger menu button
        const menuButton = screen.getByRole('button')
        fireEvent.click(menuButton)

        expect(sidebar.getAttribute('data-open')).toBe('true')
    })
})
