import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import CreativeErrorPage from '../CreativeErrorPage';
import { renderWithProviders } from '../../../test/test-utils';

// Mock AuthContext
vi.mock('../../../contexts/AuthContext', () => ({
    useAuth: () => ({ user: { id: 'user123', user_metadata: { user_type: 'landlord' } } })
}));

describe('CreativeErrorPage', () => {
    const mockReset = vi.fn();
    const mockError = new Error('Test Failure');

    it('renders the creative error message', () => {
        renderWithProviders(<CreativeErrorPage error={mockError} resetError={mockReset} />);

        expect(screen.getByText(/Houston, we have a/i)).toBeInTheDocument();
        expect(screen.getByText(/tiny problem/i)).toBeInTheDocument();
    });

    it('calls resetError when Restart App is clicked', () => {
        renderWithProviders(<CreativeErrorPage error={mockError} resetError={mockReset} />);

        const restartBtn = screen.getByText(/Restart App/i);
        fireEvent.click(restartBtn);

        expect(mockReset).toHaveBeenCalled();
    });

    it('shows success message after submitting the contact form', async () => {
        renderWithProviders(<CreativeErrorPage error={mockError} resetError={mockReset} />);

        fireEvent.change(screen.getByPlaceholderText(/Your Name/i), { target: { value: 'John Doe' } });
        fireEvent.change(screen.getByPlaceholderText(/Your Email/i), { target: { value: 'john@example.com' } });
        fireEvent.change(screen.getByPlaceholderText(/What happened/i), { target: { value: 'Everything broke!' } });

        const submitBtn = screen.getByText(/Send Message/i);
        fireEvent.click(submitBtn);

        expect(screen.getByText(/Blasting Off/i)).toBeInTheDocument();

        await waitFor(() => {
            expect(screen.getByText(/Message Delivered/i)).toBeInTheDocument();
        }, { timeout: 2000 });
    });

    it('shows technical diagnostics in development mode', () => {
        // Mock process.env
        const originalEnv = process.env.NODE_ENV;
        process.env.NODE_ENV = 'development';

        renderWithProviders(<CreativeErrorPage error={mockError} resetError={mockReset} />);

        expect(screen.getByText(/Diagnostics/i)).toBeInTheDocument();
        // Item appears in diagnostics code block and possibly in form message
        expect(screen.getAllByText(/Test Failure/i).length).toBeGreaterThanOrEqual(1);

        process.env.NODE_ENV = originalEnv;
    });
});
