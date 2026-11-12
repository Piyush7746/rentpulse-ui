import React from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import PdfPageErrorBoundary from '../PdfPageErrorBoundary'

// Component that throws a sendWithPromise error
const BuggyPageComponent = ({ shouldThrow }) => {
    if (shouldThrow) {
        throw new TypeError("Cannot read properties of null (reading 'sendWithPromise')")
    }
    return <div>Page Content Loaded Successfully</div>
}

describe('PdfPageErrorBoundary', () => {
    it('renders children when there is no error', () => {
        render(
            <PdfPageErrorBoundary pageNumber={1} scale={1} url="test.pdf">
                <BuggyPageComponent shouldThrow={false} />
            </PdfPageErrorBoundary>
        )
        expect(screen.getByText('Page Content Loaded Successfully')).toBeInTheDocument()
    })

    it('catches sendWithPromise TypeError and does not crash', () => {
        // Suppress console.warn during test
        const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

        render(
            <PdfPageErrorBoundary pageNumber={2} scale={1} url="test.pdf">
                <BuggyPageComponent shouldThrow={true} />
            </PdfPageErrorBoundary>
        )

        // Should render the graceful recovery UI instead of throwing an unhandled exception
        expect(screen.getByText(/Loading page 2.../i)).toBeInTheDocument()

        warnSpy.mockRestore()
    })
})
