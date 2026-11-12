import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import DocumentViewPage from '../DocumentViewPage';
import * as apiUtils from '../../backend/apiUtils';

vi.mock('../../backend/apiUtils');
vi.mock('../../components/Documents/DocumentPreview', () => ({
    default: ({ document }) => <div data-testid="document-preview">{document?.name}</div>
}));

describe('DocumentViewPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders loading state initially', () => {
        apiUtils.fetchWithAuth.mockReturnValue(new Promise(() => {}));

        render(
            <MemoryRouter initialEntries={['/documents/view/123']}>
                <Routes>
                    <Route path="/documents/view/:id" element={<DocumentViewPage />} />
                </Routes>
            </MemoryRouter>
        );

        expect(screen.getByText(/Authenticating & Loading Document/i)).toBeInTheDocument();
    });

    it('renders document when fetch succeeds', async () => {
        const mockDoc = {
            id: '123',
            name: 'Lease_Agreement.pdf',
            type: 'lease_agreement',
            property: { title: 'Sunset Apartments' }
        };

        apiUtils.fetchWithAuth.mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => mockDoc
        });

        render(
            <MemoryRouter initialEntries={['/documents/view/123']}>
                <Routes>
                    <Route path="/documents/view/:id" element={<DocumentViewPage />} />
                </Routes>
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getAllByText('Lease_Agreement.pdf').length).toBeGreaterThanOrEqual(1);
            expect(screen.getByText('Sunset Apartments')).toBeInTheDocument();
        });
    });

    it('renders error state on 403 access denied', async () => {
        apiUtils.fetchWithAuth.mockResolvedValueOnce({
            ok: false,
            status: 403
        });

        render(
            <MemoryRouter initialEntries={['/documents/view/123']}>
                <Routes>
                    <Route path="/documents/view/:id" element={<DocumentViewPage />} />
                </Routes>
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getByText(/Access denied: You do not have permission to view this document/i)).toBeInTheDocument();
        });
    });
});
