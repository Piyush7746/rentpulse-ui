import React from 'react'
import { RefreshCw, AlertCircle } from 'lucide-react'

/**
 * Error boundary that wraps react-pdf <Page> components.
 * Catches the "Cannot read properties of null (reading 'sendWithPromise')"
 * crash that PDF.js throws when navigating pages during worker teardown.
 * Auto-recovers gracefully without crashing the whole application.
 */
class PdfPageErrorBoundary extends React.Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false, error: null }
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error }
    }

    componentDidCatch(error, errorInfo) {
        const errorMsg = error?.message || String(error || '')
        console.warn('PdfPageErrorBoundary caught PDF render error:', errorMsg, errorInfo)

        // If it's the known sendWithPromise or worker cancellation crash, auto-recover
        if (
            errorMsg.includes('sendWithPromise') ||
            errorMsg.includes('RenderingCancelledException') ||
            errorMsg.includes('Worker was destroyed') ||
            errorMsg.includes('transport')
        ) {
            setTimeout(() => {
                if (this.state.hasError) {
                    this.setState({ hasError: false, error: null })
                    this.props.onRetry?.()
                }
            }, 60)
        }
    }

    componentDidUpdate(prevProps) {
        if (
            prevProps.pageNumber !== this.props.pageNumber ||
            prevProps.scale !== this.props.scale ||
            prevProps.url !== this.props.url
        ) {
            if (this.state.hasError) {
                this.setState({ hasError: false, error: null })
            }
        }
    }

    handleRetry = () => {
        this.setState({ hasError: false, error: null })
        this.props.onRetry?.()
    }

    render() {
        if (this.state.hasError) {
            const errorMsg = this.state.error?.message || String(this.state.error || '')

            // Benign worker teardown / cancellation error: show subtle transition spinner while auto-recovering
            if (
                errorMsg.includes('sendWithPromise') ||
                errorMsg.includes('RenderingCancelledException') ||
                errorMsg.includes('Worker was destroyed')
            ) {
                return (
                    <div className="flex flex-col items-center justify-center p-12 min-h-[450px] w-[595px] max-w-full bg-white rounded-lg shadow-sm border border-slate-200">
                        <RefreshCw className="h-8 w-8 text-primary-600 animate-spin mb-3" />
                        <p className="text-sm font-medium text-slate-600">Loading page {this.props.pageNumber}...</p>
                    </div>
                )
            }

            // Real rendering error: show friendly non-crashing fallback
            return (
                <div className="flex flex-col items-center justify-center p-8 min-h-[350px] w-[595px] max-w-full bg-white rounded-lg shadow-sm border border-red-200 text-center">
                    <AlertCircle className="h-10 w-10 text-red-500 mb-3" />
                    <p className="text-sm font-semibold text-gray-800 mb-1">Failed to render page</p>
                    <p className="text-xs text-gray-500 max-w-sm mb-4">{errorMsg}</p>
                    <button
                        type="button"
                        onClick={this.handleRetry}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                        <RefreshCw className="h-3.5 w-3.5" />
                        Retry Page
                    </button>
                </div>
            )
        }

        return this.props.children
    }
}

export default PdfPageErrorBoundary
