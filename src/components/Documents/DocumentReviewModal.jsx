import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertTriangle, FileText, ExternalLink, Download } from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { DOCUMENT_CATEGORY_LABELS } from '../../constants';

const DocumentReviewModal = ({ document, onClose, onReviewed }) => {
    const [action, setAction] = useState('approved');
    const [rejectionReason, setRejectionReason] = useState('');
    const [internalNotes, setInternalNotes] = useState(document?.internal_notes || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    if (!document) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (action === 'rejected' && !rejectionReason.trim()) {
            setError('Please provide a reason for rejecting this document.');
            return;
        }

        setIsSubmitting(true);
        try {
            await onReviewed(document.id, {
                action,
                rejection_reason: action === 'rejected' ? rejectionReason.trim() : null,
                tenant_feedback: action === 'rejected' ? rejectionReason.trim() : 'Document approved',
                internal_notes: internalNotes.trim() || null
            });
            onClose();
        } catch (err) {
            setError(err.message || 'Failed to submit review');
        } finally {
            setIsSubmitting(false);
        }
    };

    const isPdf = document.mime_type === 'application/pdf' || document.file_url?.endsWith('.pdf');
    const isImage = document.mime_type?.startsWith('image/') || /\.(jpg|jpeg|png|webp|gif)$/i.test(document.file_url || '');

    return (
        <Modal
            isOpen={true}
            onClose={onClose}
            title={`Review Document — ${document.name}`}
            maxWidth="max-w-4xl"
            footer={
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                        {document.file_url && (
                            <a
                                href={document.id ? `/documents/view/${document.id}` : document.file_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center text-xs font-semibold text-gray-600 hover:text-primary-600 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-primary-200 transition-colors"
                            >
                                <ExternalLink className="h-3.5 w-3.5 mr-1" /> Open in New Tab
                            </a>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            isLoading={isSubmitting}
                            className={action === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-red-600 hover:bg-red-700 text-white'}
                        >
                            {action === 'approved' ? (
                                <>
                                    <CheckCircle className="h-4 w-4 mr-1.5" /> Approve Document
                                </>
                            ) : (
                                <>
                                    <XCircle className="h-4 w-4 mr-1.5" /> Reject Document
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            }
        >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Preview Pane */}
                <div className="lg:col-span-7 bg-gray-50 rounded-2xl border border-gray-200 p-3 min-h-[380px] flex flex-col justify-center items-center overflow-hidden">
                    {document.file_url ? (
                        isImage ? (
                            <img
                                src={document.file_url}
                                alt={document.name}
                                className="max-h-[360px] w-auto object-contain rounded-xl shadow-xs"
                            />
                        ) : isPdf ? (
                            <iframe
                                src={`${document.file_url}#toolbar=0`}
                                title={document.name}
                                className="w-full h-[360px] rounded-xl border border-gray-200 bg-white"
                            />
                        ) : (
                            <div className="text-center p-6">
                                <FileText className="h-16 w-16 text-gray-400 mx-auto mb-3" />
                                <p className="text-sm font-semibold text-gray-700">{document.name}</p>
                                <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">{document.mime_type || 'Document File'}</p>
                                <a
                                    href={document.file_url}
                                    download={document.name}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-4 inline-flex items-center text-xs font-bold text-white bg-primary-gradient px-4 py-2 rounded-xl shadow-xs hover:brightness-110"
                                >
                                    <Download className="h-4 w-4 mr-1.5" /> Download to View
                                </a>
                            </div>
                        )
                    ) : (
                        <div className="text-center text-gray-400">
                            <FileText className="h-12 w-12 mx-auto mb-2 opacity-40" />
                            <p className="text-sm">No file preview available</p>
                        </div>
                    )}
                </div>

                {/* Right Review Controls */}
                <div className="lg:col-span-5 space-y-4">
                    {/* Metadata Summary */}
                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-xs space-y-2">
                        <div className="flex justify-between">
                            <span className="text-gray-500 font-medium">Category:</span>
                            <span className="font-bold text-gray-800">{DOCUMENT_CATEGORY_LABELS[document.category] || document.type || 'Other'}</span>
                        </div>
                        {document.tenant && (
                            <div className="flex justify-between">
                                <span className="text-gray-500 font-medium">Resident:</span>
                                <span className="font-bold text-gray-800">{document.tenant.name}</span>
                            </div>
                        )}
                        {document.property && (
                            <div className="flex justify-between">
                                <span className="text-gray-500 font-medium">Property:</span>
                                <span className="font-bold text-gray-800">{document.property.title}</span>
                            </div>
                        )}
                        {document.unit && (
                            <div className="flex justify-between">
                                <span className="text-gray-500 font-medium">Unit:</span>
                                <span className="font-bold text-gray-800">Unit {document.unit.unit_number}</span>
                            </div>
                        )}
                        {document.expiration_date && (
                            <div className="flex justify-between">
                                <span className="text-gray-500 font-medium">Expiration Date:</span>
                                <span className="font-bold text-gray-800">{document.expiration_date}</span>
                            </div>
                        )}
                        <div className="flex justify-between">
                            <span className="text-gray-500 font-medium">Version:</span>
                            <span className="font-bold text-gray-800">v{document.version || 1}</span>
                        </div>
                    </div>

                    {/* Decision Selector */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                            Review Decision
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setAction('approved')}
                                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                                    action === 'approved'
                                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20 shadow-xs'
                                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                                }`}
                            >
                                <CheckCircle className={`h-4 w-4 ${action === 'approved' ? 'text-emerald-600' : 'text-gray-400'}`} />
                                Approve
                            </button>
                            <button
                                type="button"
                                onClick={() => setAction('rejected')}
                                className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                                    action === 'rejected'
                                        ? 'border-red-500 bg-red-50 text-red-800 ring-2 ring-red-500/20 shadow-xs'
                                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                                }`}
                            >
                                <XCircle className={`h-4 w-4 ${action === 'rejected' ? 'text-red-600' : 'text-gray-400'}`} />
                                Reject
                            </button>
                        </div>
                    </div>

                    {/* Rejection Reason (Mandatory when rejecting) */}
                    {action === 'rejected' && (
                        <div className="animate-fade-in space-y-1.5">
                            <label className="block text-xs font-bold text-red-700 uppercase tracking-wider">
                                Rejection Reason * (Visible to Resident)
                            </label>
                            <select
                                onChange={(e) => {
                                    if (e.target.value) setRejectionReason(e.target.value);
                                }}
                                className="w-full text-xs py-1.5 px-2.5 bg-white border border-red-200 rounded-lg text-gray-700 mb-1"
                            >
                                <option value="">Select common reason or type below...</option>
                                <option value="Expired document. Please upload a current policy.">Expired document. Please upload a current policy.</option>
                                <option value="Incomplete or missing pages. Please re-scan entire document.">Incomplete or missing pages. Please re-scan entire document.</option>
                                <option value="Policyholder name does not match lease agreement.">Policyholder name does not match lease agreement.</option>
                                <option value="Document is blurry or illegible.">Document is blurry or illegible.</option>
                                <option value="Missing landlord as additional interested party.">Missing landlord as additional interested party.</option>
                            </select>
                            <textarea
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                rows={3}
                                placeholder="Explain why the document was rejected and what action is required..."
                                className="w-full text-xs p-3 bg-red-50/50 border border-red-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-red-500/20 focus:border-red-500 text-gray-800"
                            />
                        </div>
                    )}

                    {/* Internal Notes (Staff only) */}
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Internal Notes (Staff Only)
                        </label>
                        <textarea
                            value={internalNotes}
                            onChange={(e) => setInternalNotes(e.target.value)}
                            rows={2}
                            placeholder="Add private staff notes or audit context..."
                            className="w-full text-xs p-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-gray-800"
                        />
                    </div>

                    {error && (
                        <div className="p-2.5 bg-red-50 rounded-xl border border-red-200 text-xs text-red-700 flex items-center gap-1.5">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default DocumentReviewModal;
