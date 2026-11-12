import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate, Link } from 'react-router-dom';
import { 
    FileText, ArrowLeft, Download, Copy, Check, ExternalLink, 
    AlertCircle, RefreshCw, Shield, Building2, User 
} from 'lucide-react';
import { API_URL } from '../config/api';
import { fetchWithAuth } from '../backend/apiUtils';
import DocumentPreview from '../components/Documents/DocumentPreview';

const DocumentViewPage = () => {
    const { id } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const isAppDoc = id === 'app' || searchParams.has('appId');
    const appId = searchParams.get('appId');
    const docPath = searchParams.get('path');
    const docNameParam = searchParams.get('name');

    const [documentData, setDocumentData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);

    useEffect(() => {
        let isCancelled = false;

        const loadDocument = async () => {
            try {
                setLoading(true);
                setError(null);

                if (isAppDoc) {
                    if (!appId || !docPath) {
                        throw new Error('Application document parameters missing');
                    }

                    const response = await fetchWithAuth(`${API_URL}/applications/${appId}`);
                    if (!response.ok) {
                        if (response.status === 403) {
                            throw new Error('Access denied: You do not have permission to view this application document.');
                        }
                        if (response.status === 404) {
                            throw new Error('Application not found.');
                        }
                        throw new Error('Failed to load application.');
                    }

                    const app = await response.json();
                    if (!isCancelled) {
                        setDocumentData({
                            name: docNameParam || 'Supporting Document',
                            application_id: appId,
                            path: docPath,
                            type: 'supporting_document',
                            property: app.property,
                            tenant: { name: app.full_name || app.name || app.email }
                        });
                    }
                    return;
                }

                const response = await fetchWithAuth(`${API_URL}/documents/${id}`);
                if (!response.ok) {
                    if (response.status === 403) {
                        throw new Error('Access denied: You do not have permission to view this document.');
                    }
                    if (response.status === 404) {
                        throw new Error('Document not found or has been removed.');
                    }
                    throw new Error('Failed to load document information.');
                }

                const data = await response.json();
                if (!isCancelled) {
                    setDocumentData(data);
                }
            } catch (err) {
                if (!isCancelled) {
                    setError(err.message || 'An error occurred while loading the document.');
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        if (id || isAppDoc) {
            loadDocument();
        }

        return () => {
            isCancelled = true;
        };
    }, [id, isAppDoc, appId, docPath, docNameParam]);

    const handleCopyLink = () => {
        const fullUrl = window.location.href;
        navigator.clipboard.writeText(fullUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = async () => {
        if (!documentData) return;
        try {
            setIsDownloading(true);
            let res;
            if (documentData.application_id) {
                res = await fetchWithAuth(`${API_URL}/applications/${documentData.application_id}/docs/file?path=${encodeURIComponent(documentData.path)}&download=true`);
            } else {
                res = await fetchWithAuth(`${API_URL}/documents/${documentData.id}/download`);
            }
            if (!res.ok) {
                throw new Error('Download failed');
            }
            const blob = await res.blob();
            const blobUrl = URL.createObjectURL(blob);
            const a = window.document.createElement('a');
            a.href = blobUrl;
            a.download = documentData.name || 'document';
            window.document.body.appendChild(a);
            a.click();
            window.document.body.removeChild(a);
            URL.revokeObjectURL(blobUrl);
        } catch (err) {
            console.error('Secure download error:', err);
        } finally {
            setIsDownloading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 text-white">
                <RefreshCw className="h-10 w-10 text-primary-500 animate-spin mb-4" />
                <h2 className="text-xl font-bold tracking-tight mb-1">Authenticating & Loading Document</h2>
                <p className="text-slate-400 text-sm">Validating secure credentials and preparing viewer...</p>
            </div>
        );
    }

    if (error || !documentData) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">
                    <div className="h-16 w-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <AlertCircle className="h-8 w-8" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Unable to View Document</h2>
                    <p className="text-gray-600 text-sm mb-6">{error || 'This document could not be found.'}</p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="px-5 py-2.5 bg-primary-gradient text-white rounded-xl text-sm font-semibold hover:brightness-110 shadow-md transition-all inline-flex items-center justify-center"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" /> Return to Dashboard
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col h-screen overflow-hidden">
            {/* Top Navigation Bar */}
            <header className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between flex-shrink-0 z-20">
                <div className="flex items-center min-w-0 mr-4 gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                        title="Go back"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-primary-400 flex-shrink-0" />
                            <h1 className="text-sm sm:text-base font-bold text-white truncate">
                                {documentData.name}
                            </h1>
                            <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[11px] font-semibold bg-primary-900/60 text-primary-300 border border-primary-700/50 uppercase tracking-wide">
                                {documentData.type?.replace(/_/g, ' ') || 'Document'}
                            </span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                            {documentData.property && (
                                <span className="flex items-center gap-1 truncate">
                                    <Building2 className="h-3 w-3 text-slate-500" />
                                    {documentData.property.title || documentData.property.address}
                                </span>
                            )}
                            {documentData.tenant && (
                                <span className="flex items-center gap-1 truncate">
                                    <User className="h-3 w-3 text-slate-500" />
                                    {documentData.tenant.name}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                        onClick={handleCopyLink}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 rounded-lg transition-colors"
                        title="Copy shareable link"
                    >
                        {copied ? (
                            <>
                                <Check className="h-3.5 w-3.5 mr-1.5 text-emerald-400" />
                                <span className="text-emerald-400">Link Copied!</span>
                            </>
                        ) : (
                            <>
                                <Copy className="h-3.5 w-3.5 mr-1.5" />
                                <span className="hidden sm:inline">Copy Link</span>
                            </>
                        )}
                    </button>

                    <button
                        onClick={handleDownload}
                        disabled={isDownloading}
                        className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-white bg-primary-gradient hover:brightness-110 rounded-lg shadow-sm transition-all disabled:opacity-50"
                        title="Download file"
                    >
                        <Download className="h-3.5 w-3.5 mr-1.5" />
                        <span className="hidden sm:inline">{isDownloading ? 'Downloading...' : 'Download'}</span>
                    </button>
                </div>
            </header>

            {/* Document Content View */}
            <main className="flex-1 overflow-hidden relative">
                <DocumentPreview
                    document={documentData}
                    onClose={() => navigate('/dashboard')}
                />
            </main>
        </div>
    );
};

export default DocumentViewPage;
