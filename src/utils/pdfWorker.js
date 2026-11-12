// Configure the pdfjs-dist web worker for react-pdf v10 + Vite
// Using Vite's ?url suffix ensures the worker file is bundled and served locally.
import { pdfjs } from 'react-pdf'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

// Intercept known benign cancellation / teardown errors from PDF.js worker so they don't crash the app
if (typeof window !== 'undefined') {
    window.addEventListener('unhandledrejection', (event) => {
        const msg = event?.reason?.message || String(event?.reason || '')
        if (
            msg.includes('sendWithPromise') ||
            msg.includes('RenderingCancelledException') ||
            (msg.includes('Cannot read properties of null') && msg.includes('sendWithPromise'))
        ) {
            event.preventDefault()
            event.stopPropagation()
        }
    })

    window.addEventListener('error', (event) => {
        const msg = event?.message || String(event?.error?.message || '')
        if (
            msg.includes('sendWithPromise') ||
            msg.includes('RenderingCancelledException')
        ) {
            event.preventDefault()
            event.stopPropagation()
        }
    })
}

