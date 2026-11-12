import React, { useState } from 'react';
import {
    FileText,
    Upload,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    Clock,
    Eye,
    RefreshCw,
    ShieldCheck,
    Send
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import Modal from '../../Common/Modal';
import Button from '../../Common/Button';
import { documentsService } from '../../../backend/services/documents';
import { DOCUMENT_CATEGORIES, DOCUMENT_CATEGORY_LABELS, DOCUMENT_STATUS_CONFIG, FILE_UPLOAD } from '../../../constants';

const PortalDocumentsSection = ({
    documents = [],
    complianceChecklist = [],
    documentRequests = [],
    onView,
    formatDate,
    onRefresh
}) => {
    // Upload Modal State
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [uploadCategory, setUploadCategory] = useState('insurance');
    const [uploadName, setUploadName] = useState('');
    const [uploadExpDate, setUploadExpDate] = useState('');
    const [uploadRequestId, setUploadRequestId] = useState(null);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadError, setUploadError] = useState('');

    // Replace Modal State
    const [replacingDoc, setReplacingDoc] = useState(null);
    const [replacementFile, setReplacementFile] = useState(null);
    const [replacementExpDate, setReplacementExpDate] = useState('');
    const [isReplacing, setIsReplacing] = useState(false);
    const [replaceError, setReplaceError] = useState('');

    // Dropzone for new upload
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop: (acceptedFiles) => {
            const file = acceptedFiles[0];
            if (file) {
                setUploadedFile(file);
                if (!uploadName) setUploadName(file.name);
            }
        },
        multiple: false,
        maxSize: FILE_UPLOAD.MAX_SIZE,
        accept: FILE_UPLOAD.ACCEPTED_TYPES
    });

    // Dropzone for replacement
    const {
        getRootProps: getReplaceRootProps,
        getInputProps: getReplaceInputProps,
        isDragActive: isReplaceDragActive
    } = useDropzone({
        onDrop: (acceptedFiles) => {
            const file = acceptedFiles[0];
            if (file) {
                setReplacementFile(file);
            }
        },
        multiple: false,
        maxSize: FILE_UPLOAD.MAX_SIZE,
        accept: FILE_UPLOAD.ACCEPTED_TYPES
    });

    const handleUploadSubmit = async (e) => {
        e.preventDefault();
        setUploadError('');

        if (!uploadedFile) {
            setUploadError('Please select a document file to upload.');
            return;
        }

        setIsSubmitting(true);
        try {
            await documentsService.tenantUploadDocument({
                file: uploadedFile,
                name: uploadName || uploadedFile.name,
                category: uploadCategory,
                expiration_date: uploadExpDate || null,
                request_id: uploadRequestId || null
            });

            setIsUploadModalOpen(false);
            setUploadedFile(null);
            setUploadName('');
            setUploadExpDate('');
            setUploadRequestId(null);
            if (onRefresh) onRefresh();
        } catch (err) {
            setUploadError(err.message || 'Failed to upload document');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleReplaceSubmit = async (e) => {
        e.preventDefault();
        setReplaceError('');

        if (!replacementFile) {
            setReplaceError('Please select a replacement file.');
            return;
        }

        setIsReplacing(true);
        try {
            await documentsService.tenantReplaceDocument(replacingDoc.id, {
                file: replacementFile,
                name: replacingDoc.name,
                category: replacingDoc.category || replacingDoc.type,
                expiration_date: replacementExpDate || replacingDoc.expiration_date || null
            });

            setReplacingDoc(null);
            setReplacementFile(null);
            setReplacementExpDate('');
            if (onRefresh) onRefresh();
        } catch (err) {
            setReplaceError(err.message || 'Failed to replace document');
        } finally {
            setIsReplacing(false);
        }
    };

    const compliantCount = complianceChecklist.filter(i => i.status === 'complete').length;
    const totalRequired = complianceChecklist.length;
    const isFullyCompliant = totalRequired > 0 && compliantCount === totalRequired;

    return (
        <div className="space-y-6">
            {/* Compliance Status Overview */}
            {totalRequired > 0 && (
                <div className={`p-5 rounded-2xl border ${
                    isFullyCompliant
                        ? 'bg-gradient-to-br from-emerald-50/70 to-white border-emerald-200'
                        : 'bg-gradient-to-br from-amber-50/70 to-white border-amber-200'
                } shadow-xs`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <div className={`p-2.5 rounded-xl ${
                                isFullyCompliant ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            }`}>
                                <ShieldCheck className="h-6 w-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 text-sm sm:text-base flex items-center gap-2">
                                    Document Compliance Status
                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                        isFullyCompliant
                                            ? 'bg-emerald-100 text-emerald-800'
                                            : 'bg-amber-100 text-amber-800'
                                    }`}>
                                        {isFullyCompliant ? 'Fully Compliant' : 'Action Needed'}
                                    </span>
                                </h3>
                                <p className="text-xs text-gray-600 mt-1">
                                    {isFullyCompliant
                                        ? 'All required tenant documents are on file, verified, and up to date.'
                                        : `${totalRequired - compliantCount} of ${totalRequired} required items require your attention.`}
                                </p>
                            </div>
                        </div>

                        <Button
                            onClick={() => {
                                setUploadCategory('insurance');
                                setUploadRequestId(null);
                                setIsUploadModalOpen(true);
                            }}
                            className="shrink-0"
                        >
                            <Upload className="h-4 w-4 mr-1.5" /> Upload Document
                        </Button>
                    </div>

                    {/* Checklist Tiles */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-5">
                        {complianceChecklist.map((item, idx) => {
                            const cfg = DOCUMENT_STATUS_CONFIG[item.status] || DOCUMENT_STATUS_CONFIG.missing;
                            const isActionNeeded = item.status === 'missing' || item.status === 'expired' || item.status === 'rejected';

                            return (
                                <div
                                    key={idx}
                                    className={`p-3.5 rounded-xl border bg-white flex flex-col justify-between gap-3 shadow-2xs transition-all ${
                                        isActionNeeded ? 'border-amber-200 ring-1 ring-amber-500/10' : 'border-gray-200'
                                    }`}
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2 font-bold text-xs text-gray-900">
                                                {item.status === 'complete' ? (
                                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                                ) : item.status === 'rejected' || item.status === 'expired' ? (
                                                    <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                                                ) : item.status === 'expiring_soon' ? (
                                                    <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                                                ) : (
                                                    <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0" />
                                                )}
                                                <span>{item.requirement.name}</span>
                                            </div>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.badgeClass}`}>
                                                {cfg.label}
                                            </span>
                                        </div>

                                        <p className="text-[11px] text-gray-600 mt-1 pl-6">
                                            {item.feedback}
                                        </p>

                                        {/* Show Rejection Banner if rejected */}
                                        {item.status === 'rejected' && (
                                            <div className="mt-2 p-2 bg-red-50 border border-red-100 rounded-lg text-[11px] text-red-800 pl-2 font-medium">
                                                <span className="font-bold">Manager feedback: </span>
                                                {item.document?.rejection_reason || 'Document does not meet requirements.'}
                                            </div>
                                        )}
                                    </div>

                                    {/* Action button inside checklist item */}
                                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-50 pl-6">
                                        {item.document && (
                                            <button
                                                onClick={() => onView(item.document)}
                                                className="text-xs font-semibold text-gray-500 hover:text-gray-800 flex items-center gap-1"
                                            >
                                                <Eye className="h-3.5 w-3.5" /> View Current
                                            </button>
                                        )}
                                        {item.status === 'rejected' || item.status === 'expired' ? (
                                            <button
                                                onClick={() => {
                                                    setReplacingDoc(item.document);
                                                    setReplacementExpDate(item.document?.expiration_date || '');
                                                }}
                                                className="text-xs font-bold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                                            >
                                                <RefreshCw className="h-3 w-3" /> Replace Document
                                            </button>
                                        ) : item.status === 'missing' ? (
                                            <button
                                                onClick={() => {
                                                    setUploadCategory(item.requirement.category);
                                                    setUploadRequestId(item.request?.id || null);
                                                    setIsUploadModalOpen(true);
                                                }}
                                                className="text-xs font-bold text-primary-700 bg-primary-50 hover:bg-primary-100 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                                            >
                                                <Upload className="h-3 w-3" /> Upload Now
                                            </button>
                                        ) : null}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Document Library Section */}
            <div className="glass-card rounded-2xl p-6 premium-card">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <span className="p-2 bg-primary-gradient rounded-lg text-white">
                            <FileText className="h-5 w-5" />
                        </span>
                        My Documents ({documents.length})
                    </h3>
                    <Button
                        variant="secondary"
                        onClick={() => {
                            setUploadCategory('other');
                            setUploadRequestId(null);
                            setIsUploadModalOpen(true);
                        }}
                    >
                        <Upload className="h-4 w-4 mr-1.5" /> Upload File
                    </Button>
                </div>

                {documents.length === 0 ? (
                    <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                        <FileText className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm font-medium">No documents uploaded yet.</p>
                        <p className="text-gray-400 text-xs mt-1">Upload required documents or view leases shared by your landlord.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {documents.map((doc) => {
                            const cfg = DOCUMENT_STATUS_CONFIG[doc.status] || DOCUMENT_STATUS_CONFIG.active;
                            return (
                                <div
                                    key={doc.id}
                                    className="group flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-white rounded-xl border border-gray-100 shadow-2xs hover:border-primary-200 transition-all gap-3"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="p-2.5 bg-gray-50 rounded-xl group-hover:bg-primary-50 transition-colors shrink-0">
                                            <FileText className="h-5 w-5 text-gray-400 group-hover:text-primary-600 transition-colors" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <h4 className="font-bold text-gray-900 text-xs truncate tracking-tight">
                                                    {doc.name}
                                                </h4>
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.badgeClass}`}>
                                                    {cfg.label}
                                                </span>
                                                {doc.version > 1 && (
                                                    <span className="text-[9px] font-bold px-1.5 py-0.2 bg-gray-100 text-gray-600 rounded">
                                                        v{doc.version}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-[11px] text-gray-400 mt-0.5 flex flex-wrap gap-2">
                                                <span>{DOCUMENT_CATEGORY_LABELS[doc.category] || doc.type?.replace('_', ' ') || 'Document'}</span>
                                                <span>•</span>
                                                <span>{formatDate ? formatDate(doc.created_at) : new Date(doc.created_at).toLocaleDateString()}</span>
                                                {doc.expiration_date && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="text-amber-600 font-medium">Expires: {doc.expiration_date}</span>
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 self-end sm:self-center">
                                        {(doc.status === 'rejected' || doc.status === 'expired') && (
                                            <button
                                                onClick={() => {
                                                    setReplacingDoc(doc);
                                                    setReplacementExpDate(doc.expiration_date || '');
                                                }}
                                                className="px-2.5 py-1 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                            >
                                                Replace
                                            </button>
                                        )}
                                        <button
                                            onClick={() => onView(doc)}
                                            className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                                            title="View Document"
                                        >
                                            <Eye className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Tenant Upload Modal */}
            {isUploadModalOpen && (
                <Modal
                    isOpen={isUploadModalOpen}
                    onClose={() => setIsUploadModalOpen(false)}
                    title="Upload Document"
                    maxWidth="max-w-lg"
                    footer={
                        <>
                            <Button variant="ghost" onClick={() => setIsUploadModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={handleUploadSubmit} isLoading={isSubmitting}>
                                <Upload className="h-4 w-4 mr-1.5" /> Submit Document
                            </Button>
                        </>
                    }
                >
                    <form onSubmit={handleUploadSubmit} className="space-y-4">
                        {/* Drag & drop */}
                        <div
                            {...getRootProps()}
                            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                                isDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300 bg-gray-50'
                            }`}
                        >
                            <input {...getInputProps()} />
                            <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                            {uploadedFile ? (
                                <div className="text-xs">
                                    <p className="font-bold text-primary-700">{uploadedFile.name}</p>
                                    <p className="text-gray-500 text-[10px] mt-0.5">{(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-xs font-bold text-gray-700">Click to select or drag and drop</p>
                                    <p className="text-[10px] text-gray-400 mt-0.5">PDF, DOC, DOCX, JPG, PNG up to 15MB</p>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Document Name *
                            </label>
                            <input
                                type="text"
                                value={uploadName}
                                onChange={(e) => setUploadName(e.target.value)}
                                required
                                placeholder="e.g. 2026 Renter Insurance Policy"
                                className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Category *
                            </label>
                            <select
                                value={uploadCategory}
                                onChange={(e) => setUploadCategory(e.target.value)}
                                className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
                            >
                                {Object.entries(DOCUMENT_CATEGORIES).map(([key, val]) => (
                                    <option key={key} value={val}>
                                        {DOCUMENT_CATEGORY_LABELS[val] || val}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Policy / Expiration Date (if applicable)
                            </label>
                            <input
                                type="date"
                                value={uploadExpDate}
                                onChange={(e) => setUploadExpDate(e.target.value)}
                                className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
                            />
                        </div>

                        {uploadError && (
                            <div className="p-2.5 bg-red-50 rounded-xl border border-red-200 text-xs text-red-700">
                                {uploadError}
                            </div>
                        )}
                    </form>
                </Modal>
            )}

            {/* Tenant Replace Modal */}
            {replacingDoc && (
                <Modal
                    isOpen={!!replacingDoc}
                    onClose={() => setReplacingDoc(null)}
                    title={`Replace Document — ${replacingDoc.name}`}
                    maxWidth="max-w-lg"
                    footer={
                        <>
                            <Button variant="ghost" onClick={() => setReplacingDoc(null)}>
                                Cancel
                            </Button>
                            <Button onClick={handleReplaceSubmit} isLoading={isReplacing}>
                                <Upload className="h-4 w-4 mr-1.5" /> Submit Replacement
                            </Button>
                        </>
                    }
                >
                    <form onSubmit={handleReplaceSubmit} className="space-y-4">
                        {replacingDoc.rejection_reason && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">
                                <span className="font-bold">Manager Feedback: </span>
                                {replacingDoc.rejection_reason}
                            </div>
                        )}

                        <div
                            {...getReplaceRootProps()}
                            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                                isReplaceDragActive ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300 bg-gray-50'
                            }`}
                        >
                            <input {...getReplaceInputProps()} />
                            <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                            {replacementFile ? (
                                <div className="text-xs">
                                    <p className="font-bold text-primary-700">{replacementFile.name}</p>
                                    <p className="text-gray-500 text-[10px] mt-0.5">Ready to replace current file</p>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-xs font-bold text-gray-700">Select new version of document</p>
                                    <p className="text-[10px] text-gray-400 mt-0.5">PDF, DOC, DOCX, JPG, PNG up to 15MB</p>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                New Expiration Date
                            </label>
                            <input
                                type="date"
                                value={replacementExpDate}
                                onChange={(e) => setReplacementExpDate(e.target.value)}
                                className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
                            />
                        </div>

                        {replaceError && (
                            <div className="p-2.5 bg-red-50 rounded-xl border border-red-200 text-xs text-red-700">
                                {replaceError}
                            </div>
                        )}
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default PortalDocumentsSection;
