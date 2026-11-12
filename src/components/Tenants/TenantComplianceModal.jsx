import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    AlertTriangle,
    Clock,
    FileText,
    CheckCircle2,
    XCircle,
    Upload,
    Send,
    ExternalLink,
    RefreshCw
} from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { documentsService } from '../../backend/services/documents';
import { DOCUMENT_CATEGORY_LABELS, DOCUMENT_STATUS_CONFIG } from '../../constants';
import DocumentReviewModal from '../Documents/DocumentReviewModal';
import DocumentRequestModal from '../Documents/DocumentRequestModal';

const TenantComplianceModal = ({
    tenant,
    isOpen,
    onClose,
    onRefreshParent
}) => {
    const [loading, setLoading] = useState(true);
    const [checklist, setChecklist] = useState([]);
    const [allDocuments, setAllDocuments] = useState([]);
    const [requests, setRequests] = useState([]);
    const [error, setError] = useState(null);

    // Submodals
    const [reviewingDoc, setReviewingDoc] = useState(null);
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [requestCategory, setRequestCategory] = useState('insurance');

    const loadTenantData = async () => {
        if (!tenant?.id) return;
        setLoading(true);
        setError(null);
        try {
            const data = await documentsService.fetchTenantCompliance(tenant.id);
            setChecklist(data.checklist || []);
            setAllDocuments(data.allDocuments || []);
            setRequests(data.requests || []);
        } catch (err) {
            console.error('Failed to load tenant compliance:', err);
            setError(err.message || 'Failed to load compliance details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && tenant?.id) {
            loadTenantData();
        }
    }, [isOpen, tenant?.id]);

    if (!isOpen || !tenant) return null;

    const compliantCount = checklist.filter(i => i.status === 'complete').length;
    const totalCount = checklist.length;
    const isFullyCompliant = totalCount > 0 && compliantCount === totalCount;

    const handleReviewComplete = async (docId, reviewData) => {
        await documentsService.reviewDocument(docId, reviewData);
        loadTenantData();
        if (onRefreshParent) onRefreshParent();
    };

    const handleSendRequest = async (reqData) => {
        await documentsService.createRequest(reqData);
        loadTenantData();
        if (onRefreshParent) onRefreshParent();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={
                <div className="flex items-center gap-2.5">
                    <ShieldCheck className={`h-5 w-5 ${isFullyCompliant ? 'text-emerald-600' : 'text-amber-500'}`} />
                    <span>Compliance Profile — {tenant.name}</span>
                </div>
            }
            maxWidth="max-w-3xl"
            footer={
                <div className="flex items-center justify-between w-full">
                    <button
                        onClick={loadTenantData}
                        className="inline-flex items-center text-xs font-semibold text-gray-500 hover:text-gray-800"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
                    </button>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setRequestCategory('insurance');
                                setIsRequestModalOpen(true);
                            }}
                        >
                            <Send className="h-3.5 w-3.5 mr-1.5" /> Request Document
                        </Button>
                        <Button variant="ghost" onClick={onClose}>
                            Close
                        </Button>
                    </div>
                </div>
            }
        >
            <div className="space-y-6">
                {/* Header Profile Summary */}
                <div className="p-4 bg-gradient-to-r from-gray-50 to-white rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <h4 className="font-bold text-gray-900 text-base">{tenant.name}</h4>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-100">
                                {tenant.unit_number ? `Unit ${tenant.unit_number}` : 'No Unit Assigned'}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            {tenant.email} • {tenant.phone || 'No phone'}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="text-right">
                            <div className="text-xs font-bold uppercase tracking-wider text-gray-400">
                                Compliance Status
                            </div>
                            <div className={`text-sm font-black mt-0.5 ${isFullyCompliant ? 'text-emerald-600' : 'text-amber-600'}`}>
                                {compliantCount} of {totalCount} Requirements Met
                            </div>
                        </div>
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm border ${
                            isFullyCompliant
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                            {totalCount > 0 ? Math.round((compliantCount / totalCount) * 100) : 100}%
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="py-12 text-center text-gray-400">
                        <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-primary-500" />
                        <p className="text-xs font-medium">Checking compliance rules...</p>
                    </div>
                ) : error ? (
                    <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 text-xs">
                        {error}
                    </div>
                ) : (
                    <>
                        {/* Requirements Checklist */}
                        <div>
                            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                                <FileText className="h-4 w-4 text-primary-600" />
                                Required Documents Checklist
                            </h4>
                            <div className="space-y-2.5">
                                {checklist.map((item, idx) => {
                                    const cfg = DOCUMENT_STATUS_CONFIG[item.status] || DOCUMENT_STATUS_CONFIG.missing;
                                    return (
                                        <div
                                            key={idx}
                                            className="p-3.5 bg-white rounded-xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-primary-200 transition-colors"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="mt-0.5">
                                                    {item.status === 'complete' ? (
                                                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                                    ) : item.status === 'expired' || item.status === 'rejected' ? (
                                                        <XCircle className="h-5 w-5 text-red-500" />
                                                    ) : item.status === 'expiring_soon' ? (
                                                        <Clock className="h-5 w-5 text-amber-500" />
                                                    ) : (
                                                        <AlertTriangle className="h-5 w-5 text-rose-500" />
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-bold text-gray-900">
                                                            {item.requirement.name}
                                                        </span>
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.badgeClass}`}>
                                                            {cfg.label}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-0.5">
                                                        {item.message}
                                                    </p>
                                                    {item.document && (
                                                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-400">
                                                            <span>File: {item.document.name}</span>
                                                            {item.document.expiration_date && (
                                                                <span>Expires: {item.document.expiration_date}</span>
                                                            )}
                                                            <span>v{item.document.version || 1}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex items-center gap-1.5 self-end sm:self-center">
                                                {item.document?.file_url && (
                                                    <a
                                                        href={item.document.id ? `/documents/view/${item.document.id}` : item.document.file_url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                        title="View File"
                                                    >
                                                        <ExternalLink className="h-4 w-4" />
                                                    </a>
                                                )}
                                                {item.document && (
                                                    <button
                                                        onClick={() => setReviewingDoc(item.document)}
                                                        className="px-2.5 py-1 text-xs font-bold text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                                    >
                                                        Review
                                                    </button>
                                                )}
                                                {(item.status === 'missing' || item.status === 'expired' || item.status === 'rejected') && (
                                                    <button
                                                        onClick={() => {
                                                            setRequestCategory(item.requirement.category);
                                                            setIsRequestModalOpen(true);
                                                        }}
                                                        className="inline-flex items-center px-2.5 py-1 text-xs font-bold text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors"
                                                    >
                                                        <Send className="h-3 w-3 mr-1" /> Request
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Recent Requests */}
                        {requests.length > 0 && (
                            <div>
                                <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                                    Document Requests History
                                </h4>
                                <div className="space-y-2">
                                    {requests.map(req => (
                                        <div
                                            key={req.id}
                                            className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between text-xs"
                                        >
                                            <div>
                                                <span className="font-bold text-gray-900">{req.title}</span>
                                                <div className="text-gray-400 text-[11px] mt-0.5">
                                                    Requested on {new Date(req.created_at).toLocaleDateString()}
                                                    {req.due_date && ` • Due ${req.due_date}`}
                                                </div>
                                            </div>
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white border border-gray-200 text-gray-600">
                                                {req.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Sub-Modals */}
            {reviewingDoc && (
                <DocumentReviewModal
                    document={reviewingDoc}
                    onClose={() => setReviewingDoc(null)}
                    onReviewed={handleReviewComplete}
                />
            )}

            {isRequestModalOpen && (
                <DocumentRequestModal
                    isOpen={isRequestModalOpen}
                    onClose={() => setIsRequestModalOpen(false)}
                    properties={tenant.property ? [tenant.property] : []}
                    tenants={[tenant]}
                    initialPropertyId={tenant.property_id}
                    initialTenantId={tenant.id}
                    initialCategory={requestCategory}
                    onSubmit={handleSendRequest}
                />
            )}
        </Modal>
    );
};

export default TenantComplianceModal;
