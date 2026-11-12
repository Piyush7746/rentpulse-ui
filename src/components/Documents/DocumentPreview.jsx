import React, { useState, useEffect } from 'react'
import {
    X, Download, FileText, ExternalLink, ZoomIn, ZoomOut,
    ChevronLeft, ChevronRight, RefreshCw, Eye, Copy, Check
} from 'lucide-react'
import { Document, Page } from 'react-pdf'
import PdfPageErrorBoundary from './PdfPageErrorBoundary'
import { supabase } from '../../lib/supabase'
import { API_URL } from '../../config/api'
import { fetchWithAuth } from '../../backend/apiUtils'
import '../../utils/pdfWorker'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

const DocumentPreview = ({ document, onClose }) => {
    const [numPages, setNumPages] = useState(null)
    const [pageNumber, setPageNumber] = useState(1)
    const [scale, setScale] = useState(1.1)
    const [isPageRendering, setIsPageRendering] = useState(false)
    const [pdfLoading, setPdfLoading] = useState(true)
    const [pdfError, setPdfError] = useState(null)
    const [viewMode, setViewMode] = useState('canvas') // 'canvas' (react-pdf) or 'iframe'
    const [copiedLink, setCopiedLink] = useState(false)
    const [isDownloading, setIsDownloading] = useState(false)

    // Close on Escape key
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                onClose?.()
            }
        }
        window.addEventListener('keydown', handleEscape)
        return () => window.removeEventListener('keydown', handleEscape)
    }, [onClose])

    if (!document) return null

    // Extract nested custom_lease_data if present (e.g. if a lease object was passed)
    let customData = null
    if (typeof document === 'object' && document?.custom_lease_data) {
        try {
            customData = typeof document.custom_lease_data === 'string'
                ? JSON.parse(document.custom_lease_data)
                : document.custom_lease_data
        } catch {}
    }

    // 1. Resolve URL from various possible property names or string input
    const initialFileUrl =
        (typeof document === 'string' ? document : null) ||
        document.file_url ||
        document.url ||
        document.fileUrl ||
        document.document_url ||
        document.signed_url ||
        document.signedUrl ||
        document.download_url ||
        customData?.signed_pdf_url ||
        document.templateUrl ||
        document.template_url ||
        customData?.templateUrl ||
        customData?.template_url ||
        document.path ||
        ''

    // Append cache-buster so newly updated/flattened PDFs aren't loaded from stale browser cache
    const getFreshUrl = (url) => {
        if (!url || typeof url !== 'string' || url.startsWith('blob:') || url.startsWith('data:')) return url
        const sep = url.includes('?') ? '&' : '?'
        return `${url}${sep}_t=${Date.now()}`
    }

    const [resolvedUrl, setResolvedUrl] = useState(() => getFreshUrl(initialFileUrl))

    // Secure document loading: Fetch document through authenticated proxy and turn into local blob
    useEffect(() => {
        let isCancelled = false
        let createdBlobUrl = null

        setPageNumber(1)
        setIsPageRendering(false)
        setPdfError(null)
        setPdfLoading(true)

        const loadDoc = async () => {
            // If document is an application supporting doc, fetch through application proxy
            if (typeof document === 'object' && (document?.application_id || document?.applicationId)) {
                try {
                    const appId = document.application_id || document.applicationId
                    const docPath = document.path || document.file_url || document.url
                    const res = await fetchWithAuth(`${API_URL}/applications/${appId}/docs/file?path=${encodeURIComponent(docPath)}`)
                    if (res.ok) {
                        const blob = await res.blob()
                        if (!isCancelled) {
                            createdBlobUrl = URL.createObjectURL(blob)
                            setResolvedUrl(createdBlobUrl)
                            return
                        }
                    }
                } catch (err) {
                    console.warn('[DocumentPreview] Failed to fetch application doc blob:', err)
                }
            }

            // If standard document has an ID, fetch file through backend proxy with JWT auth
            if (typeof document === 'object' && document?.id) {
                try {
                    const res = await fetchWithAuth(`${API_URL}/documents/${document.id}/file`)
                    if (res.ok) {
                        const blob = await res.blob()
                        if (!isCancelled) {
                            createdBlobUrl = URL.createObjectURL(blob)
                            setResolvedUrl(createdBlobUrl)
                            return
                        }
                    }
                } catch (err) {
                    console.warn('[DocumentPreview] Failed to fetch secure file blob:', err)
                }
            }

            // Fallback: Check for expired signed URL tokens and automatically refresh them
            if (initialFileUrl && typeof initialFileUrl === 'string' && initialFileUrl.includes('token=')) {
                try {
                    const tokenMatch = initialFileUrl.match(/token=([^&]+)/)
                    if (tokenMatch) {
                        const payloadStr = atob(tokenMatch[1].split('.')[1])
                        const payload = JSON.parse(payloadStr)
                        if (payload.exp && Date.now() / 1000 > (payload.exp - 30)) {
                            if (payload.url) {
                                const parts = payload.url.split('/')
                                const bucket = parts[0]
                                const fileName = parts.slice(1).join('/')
                                const { data: signedData, error } = await supabase
                                    .storage
                                    .from(bucket)
                                    .createSignedUrl(fileName, 60 * 60 * 24 * 7)

                                if (!isCancelled && !error && signedData?.signedUrl) {
                                    setResolvedUrl(signedData.signedUrl)
                                    return
                                }
                            }
                            if (!isCancelled) setResolvedUrl('/standard-lease.pdf')
                            return
                        }
                    }
                } catch (e) {
                    console.warn('Could not inspect token expiration:', e)
                }
            }

            if (!isCancelled) {
                setResolvedUrl(getFreshUrl(initialFileUrl))
            }
        }

        loadDoc()

        return () => {
            isCancelled = true
            if (createdBlobUrl) {
                try { URL.revokeObjectURL(createdBlobUrl) } catch {}
            }
        }
    }, [document?.id, document?.application_id, document?.applicationId, initialFileUrl])

    // Action Handlers
    const handleOpenInNewTab = () => {
        if (typeof document === 'object' && (document?.application_id || document?.applicationId)) {
            const appId = document.application_id || document.applicationId
            const docPath = document.path || document.file_url || document.url
            const name = document.name || 'Supporting Document'
            window.open(`/documents/view/app?appId=${appId}&path=${encodeURIComponent(docPath)}&name=${encodeURIComponent(name)}`, '_blank', 'noopener,noreferrer')
        } else if (typeof document === 'object' && document?.id) {
            window.open(`/documents/view/${document.id}`, '_blank', 'noopener,noreferrer')
        } else if (resolvedUrl) {
            window.open(resolvedUrl, '_blank', 'noopener,noreferrer')
        }
    }

    const handleCopyLink = () => {
        let link = ''
        if (typeof document === 'object' && (document?.application_id || document?.applicationId)) {
            const appId = document.application_id || document.applicationId
            const docPath = document.path || document.file_url || document.url
            const name = document.name || 'Supporting Document'
            link = `${window.location.origin}/documents/view/app?appId=${appId}&path=${encodeURIComponent(docPath)}&name=${encodeURIComponent(name)}`
        } else if (typeof document === 'object' && document?.id) {
            link = `${window.location.origin}/documents/view/${document.id}`
        } else {
            link = resolvedUrl
        }
        if (link) {
            navigator.clipboard.writeText(link)
            setCopiedLink(true)
            setTimeout(() => setCopiedLink(false), 2000)
        }
    }

    const handleSecureDownload = async () => {
        if (typeof document === 'object' && (document?.application_id || document?.applicationId)) {
            try {
                setIsDownloading(true)
                const appId = document.application_id || document.applicationId
                const docPath = document.path || document.file_url || document.url
                const res = await fetchWithAuth(`${API_URL}/applications/${appId}/docs/file?path=${encodeURIComponent(docPath)}&download=true`)
                if (res.ok) {
                    const blob = await res.blob()
                    const url = URL.createObjectURL(blob)
                    const a = window.document.createElement('a')
                    a.href = url
                    a.download = docName || 'supporting-document'
                    window.document.body.appendChild(a)
                    a.click()
                    window.document.body.removeChild(a)
                    URL.revokeObjectURL(url)
                    return
                }
            } catch (e) {
                console.error('Download error:', e)
            } finally {
                setIsDownloading(false)
            }
        }

        if (typeof document === 'object' && document?.id) {
            try {
                setIsDownloading(true)
                const res = await fetchWithAuth(`${API_URL}/documents/${document.id}/download`)
                if (res.ok) {
                    const blob = await res.blob()
                    const url = URL.createObjectURL(blob)
                    const a = window.document.createElement('a')
                    a.href = url
                    a.download = docName || 'document.pdf'
                    window.document.body.appendChild(a)
                    a.click()
                    window.document.body.removeChild(a)
                    URL.revokeObjectURL(url)
                    return
                }
            } catch (e) {
                console.error('Secure download error:', e)
            } finally {
                setIsDownloading(false)
            }
        }

        if (resolvedUrl) {
            const a = window.document.createElement('a')
            a.href = resolvedUrl
            a.download = docName || 'document.pdf'
            window.document.body.appendChild(a)
            a.click()
            window.document.body.removeChild(a)
        }
    }

    // 2. Resolve document title
    const docName =
        (typeof document === 'string' ? '' : document.name) ||
        (typeof document === 'string' ? '' : document.title) ||
        (typeof document === 'string' ? '' : document.filename) ||
        (typeof document === 'object' && document?.property?.title
            ? `Lease Agreement - ${document.property.title}.pdf`
            : '') ||
        (() => {
            if (!resolvedUrl) return 'Document Preview'
            try {
                const cleanUrl = resolvedUrl.split('?')[0].split('#')[0]
                const name = cleanUrl.split('/').pop()
                return decodeURIComponent(name) || 'Document Preview'
            } catch {
                return 'Document Preview'
            }
        })()

    // 3. Resolve file type reliably
    const getFileType = () => {
        const mime = (
            (typeof document === 'object' && (document?.mime_type || document?.mimeType || document?.contentType)) || ''
        ).toLowerCase()

        const type = (
            (typeof document === 'object' && (document?.type || document?.category)) || ''
        ).toLowerCase()

        const fullString = `${resolvedUrl} ${docName} ${mime} ${type}`.toLowerCase()

        // Explicit MIME
        if (mime.includes('pdf')) return 'pdf'
        if (mime.startsWith('image/')) return 'image'

        // Extensions in URL or Name
        if (/\.pdf($|\?|#)/i.test(resolvedUrl) || /\.pdf$/i.test(docName)) return 'pdf'
        if (/\.(jpg|jpeg|png|gif|webp|bmp|svg)($|\?|#)/i.test(resolvedUrl) || /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(docName)) return 'image'
        if (/\.(doc|docx)($|\?|#)/i.test(resolvedUrl) || /\.(doc|docx)$/i.test(docName)) return 'document'

        // RentPulse business document types that are PDFs
        if (
            type === 'lease_agreement' ||
            type === 'lease' ||
            type.includes('agreement') ||
            type.includes('contract') ||
            type.includes('disclosure') ||
            type.includes('inspection')
        ) {
            return 'pdf'
        }

        // Broad fallback
        if (fullString.includes('.pdf') || fullString.includes('application/pdf')) return 'pdf'
        if (fullString.match(/\.(jpg|jpeg|png|gif|webp|bmp|svg)/)) return 'image'

        // Blob URLs generated for lease previews are PDFs
        if (typeof resolvedUrl === 'string' && resolvedUrl.startsWith('blob:')) return 'pdf'

        return 'unknown'
    }

    const fileType = getFileType()

    const onDocumentLoadSuccess = ({ numPages: nextNumPages }) => {
        setNumPages(nextNumPages)
        setPdfLoading(false)
        setPdfError(null)
    }

    const onDocumentLoadError = async (err) => {
        console.warn('react-pdf render error:', err)
        const errMsg = err?.message || String(err)

        // Handle expired JWT token on signed URLs by refreshing
        if (errMsg.includes('InvalidJWT') || errMsg.includes('exp') || errMsg.includes('400')) {
            try {
                if (resolvedUrl.includes('lease-templates') || resolvedUrl.includes('NL_rental')) {
                    const { data: signedData, error } = await supabase
                        .storage
                        .from('lease-templates')
                        .createSignedUrl('NL_rental.pdf', 60 * 60 * 24 * 7)

                    if (!error && signedData?.signedUrl && signedData.signedUrl !== resolvedUrl) {
                        setResolvedUrl(signedData.signedUrl)
                        return
                    }
                }
                // Fall back to standard lease if signed url refresh failed
                setResolvedUrl('/standard-lease.pdf')
                return
            } catch (refreshErr) {
                console.warn('Failed fallback refresh:', refreshErr)
                setResolvedUrl('/standard-lease.pdf')
                return
            }
        }

        setPdfError(errMsg)
        setPdfLoading(false)
        // Auto fallback to iframe viewer
        setViewMode('iframe')
    }


    const handlePrevPage = () => {
        if (pageNumber > 1 && !isPageRendering) {
            setIsPageRendering(true)
            setPageNumber(p => Math.max(1, p - 1))
        }
    }

    const handleNextPage = () => {
        if (numPages && pageNumber < numPages && !isPageRendering) {
            setIsPageRendering(true)
            setPageNumber(p => Math.min(numPages, p + 1))
        }
    }

    // Clean up temporary blob URLs on unmount
    useEffect(() => {
        return () => {
            if (resolvedUrl && typeof resolvedUrl === 'string' && resolvedUrl.startsWith('blob:')) {
                try { URL.revokeObjectURL(resolvedUrl) } catch {}
            }
        }
    }, [resolvedUrl])

    const renderPdfContent = () => {
        if (!resolvedUrl) {
            return (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                    <FileText className="h-16 w-16 text-gray-300 mb-4" />
                    <h3 className="text-lg font-semibold text-gray-800">No URL Available</h3>
                    <p className="text-sm text-gray-500 max-w-sm mt-1">This document does not have a valid file link.</p>
                </div>
            )
        }

        if (viewMode === 'iframe') {
            return (
                <div className="relative w-full h-full flex flex-col">
                    <div className="flex-1 w-full h-full overflow-hidden relative bg-slate-800">
                        <iframe
                            src={resolvedUrl}
                            className="w-full h-full border-0"
                            title={docName}
                            style={{ minHeight: '65vh' }}
                        />
                    </div>
                </div>
            )
        }

        return (
            <div className="relative w-full h-full flex flex-col bg-slate-100 overflow-hidden">
                {/* PDF Controls Toolbar */}
                <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shadow-md z-10 flex-shrink-0">
                    <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-400 font-medium">Page</span>
                        <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700">
                            <button
                                type="button"
                                onClick={handlePrevPage}
                                disabled={pageNumber <= 1 || isPageRendering}
                                className="p-1 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded transition-colors"
                                title="Previous Page"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>
                            <span className="px-2 font-semibold">
                                {pageNumber} of {numPages || '...'}
                            </span>
                            <button
                                type="button"
                                onClick={handleNextPage}
                                disabled={Boolean(!numPages || pageNumber >= numPages || isPageRendering)}
                                className="p-1 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed rounded transition-colors"
                                title="Next Page"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Zoom & View Options */}
                    <div className="flex items-center gap-2">
                        <div className="flex items-center bg-slate-800 rounded-lg p-0.5 border border-slate-700">
                            <button
                                type="button"
                                onClick={() => setScale(s => Math.max(0.6, +(s - 0.15).toFixed(2)))}
                                className="p-1 hover:bg-slate-700 rounded transition-colors text-slate-300"
                                title="Zoom Out"
                            >
                                <ZoomOut className="h-4 w-4" />
                            </button>
                            <span className="px-2 text-xs font-semibold text-slate-300 min-w-[42px] text-center">
                                {Math.round(scale * 100)}%
                            </span>
                            <button
                                type="button"
                                onClick={() => setScale(s => Math.min(2.5, +(s + 0.15).toFixed(2)))}
                                className="p-1 hover:bg-slate-700 rounded transition-colors text-slate-300"
                                title="Zoom In"
                            >
                                <ZoomIn className="h-4 w-4" />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={() => setViewMode(viewMode === 'canvas' ? 'iframe' : 'canvas')}
                            className="text-xs px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 flex items-center gap-1.5 transition-colors"
                            title="Switch Viewer Engine"
                        >
                            <Eye className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Native Viewer</span>
                        </button>
                    </div>
                </div>

                {/* PDF Canvas View with full form & annotation support */}
                <div className="flex-1 overflow-auto p-4 flex justify-center items-start">
                    <Document
                        key={resolvedUrl}
                        file={resolvedUrl}
                        onLoadSuccess={onDocumentLoadSuccess}
                        onLoadError={onDocumentLoadError}
                        loading={
                            <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                                <RefreshCw className="h-8 w-8 text-primary-600 animate-spin mb-3" />
                                <p className="text-sm font-medium">Loading PDF document...</p>
                            </div>
                        }
                        className="flex flex-col items-center gap-4"
                    >
                        <PdfPageErrorBoundary
                            pageNumber={pageNumber}
                            scale={scale}
                            url={resolvedUrl}
                            onRetry={() => setIsPageRendering(false)}
                        >
                            <Page
                                key={`page-${pageNumber}`}
                                pageNumber={pageNumber}
                                scale={scale}
                                renderTextLayer={false}
                                renderAnnotationLayer={false}
                                renderForms={false}
                                onRenderSuccess={() => setIsPageRendering(false)}
                                onRenderError={(err) => {
                                    console.warn('Page render error:', err)
                                    setIsPageRendering(false)
                                }}
                                onLoadSuccess={() => setIsPageRendering(false)}
                                onLoadError={(err) => {
                                    console.warn('Page load error:', err)
                                    setIsPageRendering(false)
                                }}
                                loading={
                                    <div className="flex flex-col items-center justify-center p-12 min-h-[450px] w-[595px] max-w-full bg-white rounded-lg shadow-sm border border-slate-200">
                                        <RefreshCw className="h-8 w-8 text-primary-600 animate-spin mb-3" />
                                        <p className="text-sm font-medium text-slate-600">Rendering page {pageNumber}...</p>
                                    </div>
                                }
                                className="shadow-2xl rounded-sm overflow-hidden bg-white"
                            />
                        </PdfPageErrorBoundary>
                    </Document>
                </div>
            </div>
        )
    }

    const renderPreview = () => {
        switch (fileType) {
            case 'pdf':
                return renderPdfContent()

            case 'image':
                return (
                    <div className="flex items-center justify-center h-full p-4 bg-slate-900/90">
                        <img
                            src={resolvedUrl}
                            alt={docName}
                            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                        />
                    </div>
                )

            case 'document':
            case 'unknown':
            default:
                return (
                    <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-gray-50">
                        <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100 mb-5">
                            <FileText className="h-20 w-20 text-primary-500 mx-auto" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-1">
                            {docName}
                        </h3>
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-4">
                            {typeof document === 'object' ? (document?.mime_type || document?.type || 'Standard File') : 'File'}
                        </p>
                        <p className="text-gray-600 mb-6 max-w-md text-sm">
                            This file cannot be rendered inside the embedded viewer. You can open it in a new browser window or download it directly.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                            <button
                                onClick={handleOpenInNewTab}
                                className="inline-flex items-center px-4 py-2.5 bg-primary-gradient text-white text-sm font-semibold rounded-xl shadow-md hover:brightness-110 transition-all"
                            >
                                <ExternalLink className="h-4 w-4 mr-2" />
                                Open in New Window
                            </button>
                            <button
                                onClick={handleSecureDownload}
                                disabled={isDownloading}
                                className="inline-flex items-center px-4 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors shadow-xs disabled:opacity-50"
                            >
                                <Download className="h-4 w-4 mr-2 text-gray-500" />
                                {isDownloading ? 'Downloading...' : 'Download File'}
                            </button>
                        </div>
                    </div>
                )
        }
    }

    return (
        <div
            className="fixed inset-0 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 z-[999]"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl w-full h-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200 bg-white flex-shrink-0">
                    <div className="flex-1 min-w-0 mr-4">
                        <h2 className="text-base sm:text-lg font-bold text-gray-900 truncate flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary-600 flex-shrink-0" />
                            <span className="truncate">{docName}</span>
                        </h2>
                        {typeof document === 'object' && document?.type && (
                            <p className="text-xs text-gray-500 capitalize ml-7">
                                {document.type.replace(/_/g, ' ')}
                            </p>
                        )}
                    </div>
                    <div className="flex items-center space-x-1.5 flex-shrink-0">
                        <button
                            onClick={handleCopyLink}
                            className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600"
                            title={copiedLink ? "Link Copied!" : "Copy Protected Link"}
                        >
                            {copiedLink ? (
                                <Check className="h-5 w-5 text-emerald-600" />
                            ) : (
                                <Copy className="h-5 w-5" />
                            )}
                        </button>
                        <button
                            onClick={handleOpenInNewTab}
                            className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600"
                            title="Open in New Tab"
                        >
                            <ExternalLink className="h-5 w-5" />
                        </button>
                        <button
                            onClick={handleSecureDownload}
                            disabled={isDownloading}
                            className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600 disabled:opacity-50"
                            title={isDownloading ? "Downloading..." : "Download"}
                        >
                            <Download className="h-5 w-5" />
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-600 ml-1"
                            title="Close"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Preview Content */}
                <div className="flex-1 overflow-hidden relative bg-gray-100">
                    {renderPreview()}
                </div>
            </div>
        </div>
    )
}

export default DocumentPreview
