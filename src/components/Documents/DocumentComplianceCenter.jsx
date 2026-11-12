import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    FileText,
    ShieldCheck,
    AlertTriangle,
    Clock,
    CheckCircle2,
    XCircle,
    Search,
    Plus,
    RefreshCw,
    Download,
    Eye,
    Trash2,
    Edit,
    Send,
    Filter,
    Layers,
    Building,
    Users,
    Settings2,
    Calendar,
    ArrowUpDown,
    ExternalLink
} from 'lucide-react';
import Tooltip from '../Common/Tooltip';
import Button from '../Common/Button';
import Modal from '../Common/Modal';
import { documentsService } from '../../backend/services/documents';
import { showSuccessMessage, showErrorMessage } from '../../store/slices/uiSlice';
import {
    DOCUMENT_CATEGORIES,
    DOCUMENT_CATEGORY_LABELS,
    DOCUMENT_STATUS,
    DOCUMENT_STATUS_CONFIG,
    DOCUMENT_WARNING_WINDOWS,
    PAGINATION
} from '../../constants';
import DocumentReviewModal from './DocumentReviewModal';
import DocumentRequestModal from './DocumentRequestModal';
import TenantComplianceModal from '../Tenants/TenantComplianceModal';
import DocumentPreview from './DocumentPreview';
import DocumentForm from './DocumentForm';

const DocumentComplianceCenter = ({
    isReadOnly,
    userId,
    properties = [],
    tenants = [],
    leases = [],
    maintenanceRequests = []
}) => {
    const dispatch = useDispatch();

    // Primary Tab: 'directory' | 'dashboard' | 'rules' | 'requests'
    const [activeSection, setActiveSection] = useState('directory');

    // Filter & Search State
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPropertyId, setSelectedPropertyId] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [selectedExpirationStatus, setSelectedExpirationStatus] = useState('all');
    const [warningDays, setWarningDays] = useState(30);

    // Pagination State
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [totalPages, setTotalPages] = useState(1);
    const [totalDocuments, setTotalDocuments] = useState(0);

    // Data States
    const [documents, setDocuments] = useState([]);
    const [loadingDocs, setLoadingDocs] = useState(true);
    const [summaryData, setSummaryData] = useState(null);
    const [loadingSummary, setLoadingSummary] = useState(true);
    const [requirements, setRequirements] = useState([]);
    const [loadingReqs, setLoadingReqs] = useState(false);
    const [requestsList, setRequestsList] = useState([]);
    const [loadingRequests, setLoadingRequests] = useState(false);

    // Modals
    const [previewDoc, setPreviewDoc] = useState(null);
    const [reviewingDoc, setReviewingDoc] = useState(null);
    const [editingDoc, setEditingDoc] = useState(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
    const [isBulkRequestModalOpen, setIsBulkRequestModalOpen] = useState(false);
    const [complianceTenant, setComplianceTenant] = useState(null);

    // Rule Creation Modal
    const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
    const [newRule, setNewRule] = useState({
        name: '',
        category: 'insurance',
        applies_to: 'all_active_tenants',
        warning_days: 30,
        is_mandatory: true,
        description: '',
        property_id: ''
    });

    // Load Documents
    const loadDocuments = async () => {
        setLoadingDocs(true);
        try {
            const res = await documentsService.fetchDocuments({
                userId,
                page,
                limit: pageSize,
                property_id: selectedPropertyId || undefined,
                category: selectedCategory || undefined,
                status: selectedStatus || undefined,
                expiration_status: selectedExpirationStatus !== 'all' ? selectedExpirationStatus : undefined,
                warning_days: warningDays,
                search: searchTerm || undefined
            });

            if (res.documents) {
                setDocuments(res.documents);
                setTotalDocuments(res.total || 0);
                setTotalPages(res.totalPages || 1);
            } else if (Array.isArray(res)) {
                setDocuments(res);
                setTotalDocuments(res.length);
                setTotalPages(1);
            }
        } catch (err) {
            console.error('Error fetching documents:', err);
            dispatch(showErrorMessage(err.message || 'Failed to fetch documents'));
        } finally {
            setLoadingDocs(false);
        }
    };

    // Load Compliance Summary
    const loadComplianceSummary = async () => {
        setLoadingSummary(true);
        try {
            const data = await documentsService.fetchComplianceSummary({
                property_id: selectedPropertyId || undefined,
                warning_days: warningDays
            });
            setSummaryData(data);
        } catch (err) {
            console.error('Error fetching compliance summary:', err);
        } finally {
            setLoadingSummary(false);
        }
    };

    // Load Requirements
    const loadRequirements = async () => {
        setLoadingReqs(true);
        try {
            const data = await documentsService.fetchRequirements({
                property_id: selectedPropertyId || undefined
            });
            setRequirements(data || []);
        } catch (err) {
            console.error('Error fetching requirements:', err);
        } finally {
            setLoadingReqs(false);
        }
    };

    // Load Requests
    const loadRequests = async () => {
        setLoadingRequests(true);
        try {
            const data = await documentsService.fetchRequests({
                property_id: selectedPropertyId || undefined
            });
            setRequestsList(data || []);
        } catch (err) {
            console.error('Error fetching requests:', err);
        } finally {
            setLoadingRequests(false);
        }
    };

    // Initial Load and Filter Changes
    useEffect(() => {
        loadDocuments();
    }, [page, pageSize, selectedPropertyId, selectedCategory, selectedStatus, selectedExpirationStatus, warningDays]);

    useEffect(() => {
        const timer = setTimeout(() => {
            loadDocuments();
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    useEffect(() => {
        loadComplianceSummary();
    }, [selectedPropertyId, warningDays]);

    useEffect(() => {
        if (activeSection === 'rules') loadRequirements();
        if (activeSection === 'requests') loadRequests();
    }, [activeSection, selectedPropertyId]);

    const handleRefreshAll = () => {
        loadDocuments();
        loadComplianceSummary();
        if (activeSection === 'rules') loadRequirements();
        if (activeSection === 'requests') loadRequests();
        dispatch(showSuccessMessage('Compliance data refreshed'));
    };

    // Review Callback
    const handleReviewSubmit = async (docId, reviewPayload) => {
        await documentsService.reviewDocument(docId, reviewPayload);
        dispatch(showSuccessMessage(`Document ${reviewPayload.action === 'approved' ? 'approved' : 'rejected'}`));
        loadDocuments();
        loadComplianceSummary();
    };

    // Delete Document
    const handleDeleteDocument = async (id) => {
        if (!window.confirm('Are you sure you want to delete this document?')) return;
        try {
            await documentsService.deleteDocument(id);
            dispatch(showSuccessMessage('Document deleted'));
            loadDocuments();
            loadComplianceSummary();
        } catch (err) {
            dispatch(showErrorMessage(err.message || 'Failed to delete document'));
        }
    };

    // Save New Rule
    const handleCreateRule = async (e) => {
        e.preventDefault();
        try {
            await documentsService.createRequirement(newRule);
            dispatch(showSuccessMessage('Requirement rule created'));
            setIsRuleModalOpen(false);
            setNewRule({
                name: '',
                category: 'insurance',
                applies_to: 'all_active_tenants',
                warning_days: 30,
                is_mandatory: true,
                description: '',
                property_id: ''
            });
            loadRequirements();
            loadComplianceSummary();
        } catch (err) {
            dispatch(showErrorMessage(err.message || 'Failed to create requirement'));
        }
    };

    // Delete Rule
    const handleDeleteRule = async (id) => {
        if (!window.confirm('Delete this compliance requirement?')) return;
        try {
            await documentsService.deleteRequirement(id);
            dispatch(showSuccessMessage('Requirement removed'));
            loadRequirements();
            loadComplianceSummary();
        } catch (err) {
            dispatch(showErrorMessage(err.message || 'Failed to remove requirement'));
        }
    };

    // Send Single / Bulk Reminder
    const handleSendReminder = async (requestId) => {
        try {
            await documentsService.sendReminder(requestId);
            dispatch(showSuccessMessage('Reminder sent successfully to resident'));
            loadRequests();
        } catch (err) {
            dispatch(showErrorMessage(err.message || 'Failed to send reminder'));
        }
    };

    // Export Compliance CSV
    const handleExportCSV = () => {
        if (!summaryData?.nonCompliantTenants) return;
        const headers = ['Tenant Name', 'Email', 'Property', 'Unit', 'Requirement', 'Status', 'Message'];
        const rows = [];

        summaryData.nonCompliantTenants.forEach(item => {
            item.issues.forEach(issue => {
                rows.push([
                    `"${item.tenant.name || ''}"`,
                    `"${item.tenant.email || ''}"`,
                    `"${item.property?.title || ''}"`,
                    `"${item.tenant.unit_number || ''}"`,
                    `"${issue.requirement || ''}"`,
                    `"${issue.status || ''}"`,
                    `"${issue.message || ''}"`
                ]);
            });
        });

        const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `document_compliance_report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const summary = summaryData?.summary || {
        totalRequired: 0,
        complete: 0,
        missing: 0,
        expiringSoon: 0,
        expired: 0,
        pendingReview: 0,
        rejected: 0,
        complianceRate: 100,
        nonCompliantCount: 0
    };

    return (
        <div className="space-y-6">
            {/* Top Navigation & KPI Bar */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-xs">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <div className="p-2.5 bg-primary-gradient rounded-xl text-white shadow-md shadow-green-900/20">
                                <ShieldCheck className="h-6 w-6" />
                            </div>
                            <div>
                                <h1 className="text-xl sm:text-2xl font-black text-gray-900">
                                    Document & Compliance Center
                                </h1>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Enforce tenant policies, track expiration dates, review submissions, and manage 100+ unit properties.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        <button
                            onClick={handleRefreshAll}
                            className="p-2.5 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-700 transition-colors shadow-2xs"
                            title="Refresh Data"
                        >
                            <RefreshCw className={`h-4 w-4 ${loadingDocs || loadingSummary ? 'animate-spin' : ''}`} />
                        </button>

                        <button
                            onClick={handleExportCSV}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-2xs"
                            title="Export Non-Compliant CSV"
                        >
                            <Download className="h-4 w-4 text-gray-500" /> Export CSV
                        </button>

                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Upgrade to request documents." : ""}
                            disabled={!isReadOnly}
                        >
                            <button
                                onClick={() => !isReadOnly && setIsRequestModalOpen(true)}
                                disabled={isReadOnly}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition-all shadow-xs ${
                                    isReadOnly
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                                }`}
                            >
                                <Send className="h-4 w-4 text-emerald-600" /> Request Document
                            </button>
                        </Tooltip>

                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Upgrade to upload documents." : ""}
                            disabled={!isReadOnly}
                        >
                            <button
                                onClick={() => !isReadOnly && setIsUploadModalOpen(true)}
                                disabled={isReadOnly}
                                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white rounded-xl shadow-md shadow-green-900/20 transition-all ${
                                    isReadOnly
                                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                        : 'bg-primary-gradient hover:brightness-110'
                                }`}
                            >
                                <Plus className="h-4 w-4" /> Upload Document
                            </button>
                        </Tooltip>
                    </div>
                </div>

                {/* KPI Metrics Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 mt-6 pt-6 border-t border-gray-100">
                    <div className="p-3 bg-gradient-to-br from-emerald-50 to-white rounded-xl border border-emerald-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Compliance</span>
                        <p className="text-xl font-black text-emerald-900 mt-0.5">{summary.complianceRate}%</p>
                        <span className="text-[10px] text-emerald-600/80">{summary.complete} of {summary.totalRequired} Valid</span>
                    </div>

                    <div className="p-3 bg-gradient-to-br from-rose-50 to-white rounded-xl border border-rose-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600">Missing</span>
                        <p className="text-xl font-black text-rose-900 mt-0.5">{summary.missing}</p>
                        <span className="text-[10px] text-rose-600/80">Required Missing</span>
                    </div>

                    <div className="p-3 bg-gradient-to-br from-amber-50 to-white rounded-xl border border-amber-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Expiring Soon</span>
                        <p className="text-xl font-black text-amber-900 mt-0.5">{summary.expiringSoon}</p>
                        <span className="text-[10px] text-amber-600/80">Within {warningDays} Days</span>
                    </div>

                    <div className="p-3 bg-gradient-to-br from-red-50 to-white rounded-xl border border-red-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">Expired</span>
                        <p className="text-xl font-black text-red-900 mt-0.5">{summary.expired}</p>
                        <span className="text-[10px] text-red-600/80">Needs Renewal</span>
                    </div>

                    <div className="p-3 bg-gradient-to-br from-blue-50 to-white rounded-xl border border-blue-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Pending Review</span>
                        <p className="text-xl font-black text-blue-900 mt-0.5">{summary.pendingReview}</p>
                        <span className="text-[10px] text-blue-600/80">Awaiting Approval</span>
                    </div>

                    <div className="p-3 bg-gradient-to-br from-purple-50 to-white rounded-xl border border-purple-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">Rejected</span>
                        <p className="text-xl font-black text-purple-900 mt-0.5">{summary.rejected}</p>
                        <span className="text-[10px] text-purple-600/80">Needs Resubmission</span>
                    </div>

                    <div className="p-3 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Non-Compliant</span>
                        <p className="text-xl font-black text-gray-900 mt-0.5">{summary.nonCompliantCount}</p>
                        <span className="text-[10px] text-gray-500">Tenants with Issues</span>
                    </div>
                </div>

                {/* Section Navigation Tabs */}
                <div className="flex items-center gap-1.5 mt-6 pt-4 border-t border-gray-100 flex-wrap">
                    <button
                        onClick={() => setActiveSection('directory')}
                        className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                            activeSection === 'directory'
                                ? 'bg-primary-gradient text-white shadow-xs'
                                : 'text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        <FileText className="h-3.5 w-3.5" /> Document Directory
                    </button>

                    <button
                        onClick={() => setActiveSection('dashboard')}
                        className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                            activeSection === 'dashboard'
                                ? 'bg-primary-gradient text-white shadow-xs'
                                : 'text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        <ShieldCheck className="h-3.5 w-3.5" /> Compliance Dashboard
                    </button>

                    <button
                        onClick={() => setActiveSection('rules')}
                        className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                            activeSection === 'rules'
                                ? 'bg-primary-gradient text-white shadow-xs'
                                : 'text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        <Settings2 className="h-3.5 w-3.5" /> Requirement Rules
                    </button>

                    <button
                        onClick={() => setActiveSection('requests')}
                        className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 ${
                            activeSection === 'requests'
                                ? 'bg-primary-gradient text-white shadow-xs'
                                : 'text-gray-600 hover:bg-gray-100'
                        }`}
                    >
                        <Send className="h-3.5 w-3.5" /> Requests & Reminders
                    </button>
                </div>
            </div>

            {/* TAB 1: DOCUMENT DIRECTORY */}
            {activeSection === 'directory' && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                    {/* Filter & Search Toolbar */}
                    <div className="p-4 sm:p-6 border-b border-gray-200 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                            {/* Search */}
                            <div className="lg:col-span-2 relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search documents by name or keyword..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-9 pr-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                                />
                            </div>

                            {/* Property Filter */}
                            <div>
                                <select
                                    value={selectedPropertyId}
                                    onChange={(e) => {
                                        setSelectedPropertyId(e.target.value);
                                        setPage(1);
                                    }}
                                    className="w-full text-xs py-2 px-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500 font-medium text-gray-700"
                                >
                                    <option value="">All Properties</option>
                                    {properties.map(p => (
                                        <option key={p.id} value={p.id}>{p.title}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Category Filter */}
                            <div>
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => {
                                        setSelectedCategory(e.target.value);
                                        setPage(1);
                                    }}
                                    className="w-full text-xs py-2 px-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500 font-medium text-gray-700"
                                >
                                    <option value="">All Categories</option>
                                    {Object.entries(DOCUMENT_CATEGORIES).map(([k, v]) => (
                                        <option key={k} value={v}>{DOCUMENT_CATEGORY_LABELS[v] || v}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Status Filter */}
                            <div>
                                <select
                                    value={selectedStatus}
                                    onChange={(e) => {
                                        setSelectedStatus(e.target.value);
                                        setPage(1);
                                    }}
                                    className="w-full text-xs py-2 px-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500 font-medium text-gray-700"
                                >
                                    <option value="">All Statuses</option>
                                    <option value="active">Active / Approved</option>
                                    <option value="pending_review">Pending Review</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                            </div>

                            {/* Expiration Filter */}
                            <div>
                                <select
                                    value={selectedExpirationStatus}
                                    onChange={(e) => {
                                        setSelectedExpirationStatus(e.target.value);
                                        setPage(1);
                                    }}
                                    className="w-full text-xs py-2 px-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500 font-medium text-gray-700"
                                >
                                    <option value="all">All Expirations</option>
                                    <option value="expiring_soon">Expiring Soon (≤{warningDays}d)</option>
                                    <option value="expired">Expired</option>
                                    <option value="valid">Valid / Unexpired</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Table View */}
                    <div className="overflow-x-auto">
                        {loadingDocs ? (
                            <div className="py-20 text-center text-gray-400">
                                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-primary-500" />
                                <p className="text-xs font-semibold">Loading documents...</p>
                            </div>
                        ) : documents.length === 0 ? (
                            <div className="text-center py-16">
                                <FileText className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                <h4 className="font-bold text-sm text-gray-800">No documents found</h4>
                                <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                                    Upload documents or adjust your filters to view tenant files and records.
                                </p>
                            </div>
                        ) : (
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Document Name
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Category
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Assigned To
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Expiration
                                        </th>
                                        <th className="px-6 py-3 text-right text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {documents.map((doc) => {
                                        const cfg = DOCUMENT_STATUS_CONFIG[doc.computed_status || doc.status] || DOCUMENT_STATUS_CONFIG.active;
                                        return (
                                            <tr key={doc.id} className="hover:bg-gray-50/70 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="p-2 bg-gray-50 rounded-xl text-gray-400 group-hover:text-primary-600 shrink-0">
                                                            <FileText className="h-5 w-5" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="font-bold text-xs text-gray-900 truncate">
                                                                    {doc.name}
                                                                </span>
                                                                {doc.version > 1 && (
                                                                    <span className="text-[9px] font-bold px-1.5 py-0.2 bg-gray-100 text-gray-600 rounded">
                                                                        v{doc.version}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <span className="text-[10px] text-gray-400 mt-0.5 block">
                                                                Uploaded {new Date(doc.created_at).toLocaleDateString()}
                                                                {doc.file_size && ` • ${(doc.file_size / 1024 / 1024).toFixed(2)} MB`}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-xs font-medium text-gray-700">
                                                    {DOCUMENT_CATEGORY_LABELS[doc.category] || doc.type?.replace('_', ' ') || 'Other'}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <div className="text-xs">
                                                        <p className="font-bold text-gray-900">
                                                            {doc.tenant?.name || doc.property?.title || 'General'}
                                                        </p>
                                                        {doc.unit && (
                                                            <span className="text-[10px] text-gray-400">Unit #{doc.unit.unit_number}</span>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${cfg.badgeClass}`}>
                                                        <span className={`h-1.5 w-1.5 rounded-full ${cfg.dotClass}`} />
                                                        {cfg.label}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-4 text-xs">
                                                    {doc.expiration_date ? (
                                                        <div>
                                                            <span className={`font-semibold ${
                                                                doc.computed_status === 'expired'
                                                                    ? 'text-red-600'
                                                                    : doc.computed_status === 'expiring_soon'
                                                                    ? 'text-amber-600'
                                                                    : 'text-gray-700'
                                                            }`}>
                                                                {doc.expiration_date}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400 italic text-[11px]">No expiration</span>
                                                    )}
                                                </td>

                                                <td className="px-6 py-4 text-right whitespace-nowrap">
                                                    <div className="flex items-center justify-end gap-1">
                                                        {doc.file_url && (
                                                            <button
                                                                onClick={() => setPreviewDoc(doc)}
                                                                className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                                title="Preview"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </button>
                                                        )}

                                                        <button
                                                            onClick={() => setReviewingDoc(doc)}
                                                            className="px-2.5 py-1 text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                                            title="Review Document"
                                                        >
                                                            Review
                                                        </button>

                                                        {doc.tenant && (
                                                            <button
                                                                onClick={() => setComplianceTenant(doc.tenant)}
                                                                className="p-1.5 text-gray-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                                title="Tenant Compliance Profile"
                                                            >
                                                                <ShieldCheck className="h-4 w-4" />
                                                            </button>
                                                        )}

                                                        <button
                                                            onClick={() => !isReadOnly && handleDeleteDocument(doc.id)}
                                                            disabled={isReadOnly}
                                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                            title="Delete"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                            <span>
                                Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, totalDocuments)} of {totalDocuments} documents
                            </span>
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="px-3 py-1 rounded-lg border border-gray-200 disabled:opacity-50 hover:bg-gray-50"
                                >
                                    Previous
                                </button>
                                <span className="px-3 py-1 font-bold text-gray-800">
                                    Page {page} of {totalPages}
                                </span>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="px-3 py-1 rounded-lg border border-gray-200 disabled:opacity-50 hover:bg-gray-50"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* TAB 2: COMPLIANCE DASHBOARD */}
            {activeSection === 'dashboard' && (
                <div className="space-y-6">
                    {/* Controls Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                                Warning Window:
                            </span>
                            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                                {DOCUMENT_WARNING_WINDOWS.map(days => (
                                    <button
                                        key={days}
                                        onClick={() => setWarningDays(days)}
                                        className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                                            warningDays === days
                                                ? 'bg-white shadow-xs text-primary-700 font-bold'
                                                : 'text-gray-500 hover:text-gray-800'
                                        }`}
                                    >
                                        {days} Days
                                    </button>
                                ))}
                            </div>
                        </div>

                        {summary.nonCompliantCount > 0 && (
                            <button
                                onClick={() => setIsBulkRequestModalOpen(true)}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-primary-gradient rounded-xl shadow-md hover:brightness-110 transition-all"
                            >
                                <Send className="h-4 w-4" /> Request All Missing ({summary.nonCompliantCount} Tenants)
                            </button>
                        )}
                    </div>

                    {/* Property-by-Property Breakdown */}
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
                        <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <Building className="h-4 w-4 text-primary-600" />
                            Property Compliance Breakdown
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {(summaryData?.propertyBreakdown || []).map(pStat => (
                                <div
                                    key={pStat.property.id}
                                    className="p-4 rounded-xl border border-gray-200 bg-gray-50/50 hover:bg-white hover:border-primary-200 transition-all shadow-2xs space-y-3"
                                >
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h4 className="font-bold text-sm text-gray-900">{pStat.property.title}</h4>
                                            <p className="text-xs text-gray-400 truncate">{pStat.property.address || 'Multi-Unit'}</p>
                                        </div>
                                        <span className={`text-xs font-black px-2.5 py-1 rounded-xl border ${
                                            pStat.complianceRate === 100
                                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                : 'bg-amber-50 text-amber-700 border-amber-200'
                                        }`}>
                                            {pStat.complianceRate}%
                                        </span>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="bg-emerald-500 h-full rounded-full transition-all"
                                            style={{ width: `${pStat.complianceRate}%` }}
                                        />
                                    </div>

                                    <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-gray-100 text-[11px]">
                                        <div>
                                            <span className="text-gray-400 block">Tenants</span>
                                            <span className="font-bold text-gray-800">{pStat.totalTenants}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-400 block">Missing</span>
                                            <span className="font-bold text-rose-600">{pStat.missing}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-400 block">Expiring</span>
                                            <span className="font-bold text-amber-600">{pStat.expiringSoon}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Non-Compliant Residents Table */}
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                        <div className="p-4 sm:p-6 border-b border-gray-200 flex items-center justify-between">
                            <div>
                                <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                                    Non-Compliant Residents ({summary.nonCompliantCount})
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Residents missing required documents or with expired policies requiring renewal.
                                </p>
                            </div>
                        </div>

                        {(summaryData?.nonCompliantTenants || []).length === 0 ? (
                            <div className="p-12 text-center text-gray-400">
                                <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-2" />
                                <p className="font-bold text-gray-800 text-sm">All Active Tenants are 100% Compliant!</p>
                                <p className="text-xs text-gray-400 mt-1">No missing or expired documents found across your properties.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-100">
                                {summaryData.nonCompliantTenants.map((item, idx) => (
                                    <div key={idx} className="p-4 hover:bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-sm text-gray-900">{item.tenant.name}</span>
                                                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-100 text-[10px]">
                                                    {item.property?.title} {item.tenant.unit_number ? `• Unit ${item.tenant.unit_number}` : ''}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {item.issues.map((issue, iIdx) => (
                                                    <span
                                                        key={iIdx}
                                                        className={`px-2.5 py-1 rounded-lg font-medium text-[11px] border ${
                                                            issue.status === 'expired'
                                                                ? 'bg-red-50 text-red-700 border-red-200'
                                                                : issue.status === 'expiring_soon'
                                                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                                                : issue.status === 'rejected'
                                                                ? 'bg-purple-50 text-purple-700 border-purple-200'
                                                                : 'bg-rose-50 text-rose-700 border-rose-200'
                                                        }`}
                                                    >
                                                        {issue.requirement}: {issue.message}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 self-end sm:self-center">
                                            <button
                                                onClick={() => setComplianceTenant(item.tenant)}
                                                className="px-3 py-1.5 text-xs font-bold text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-xl transition-colors"
                                            >
                                                View Profile
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB 3: REQUIREMENTS RULES ENGINE */}
            {activeSection === 'rules' && (
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                    <Settings2 className="h-5 w-5 text-primary-600" />
                                    Compliance Requirements Rules Engine
                                </h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    Configure mandatory documents (Leases, Renter Insurance, Pet Addendums, Vehicle Permits) and expiration alerts.
                                </p>
                            </div>
                            <Button onClick={() => setIsRuleModalOpen(true)}>
                                <Plus className="h-4 w-4 mr-1.5" /> Add Requirement Rule
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {requirements.map((req) => (
                                <div
                                    key={req.id}
                                    className="p-5 rounded-2xl border border-gray-200 bg-gray-50/50 flex flex-col justify-between gap-3 shadow-2xs"
                                >
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-bold text-sm text-gray-900">{req.name}</h4>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                req.is_mandatory ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-gray-100 text-gray-600'
                                            }`}>
                                                {req.is_mandatory ? 'Mandatory' : 'Optional'}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1">{req.description || 'No description provided'}</p>

                                        <div className="flex flex-wrap gap-2 mt-3 text-[11px] text-gray-600">
                                            <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200 font-medium">
                                                Category: {DOCUMENT_CATEGORY_LABELS[req.category] || req.category}
                                            </span>
                                            <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200 font-medium">
                                                Warning Window: {req.warning_days || 30} Days
                                            </span>
                                            <span className="px-2 py-0.5 rounded-md bg-white border border-gray-200 font-medium">
                                                Applies To: {req.applies_to?.replace(/_/g, ' ')}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-end pt-3 border-t border-gray-200/60">
                                        {!req.id.startsWith('default-') && (
                                            <button
                                                onClick={() => handleDeleteRule(req.id)}
                                                className="text-xs font-bold text-red-600 hover:text-red-800 transition-colors"
                                            >
                                                Remove Rule
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 4: REQUESTS & REMINDERS */}
            {activeSection === 'requests' && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                    <div className="p-4 sm:p-6 border-b border-gray-200 flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                                <Send className="h-4 w-4 text-primary-600" />
                                Outgoing Document Requests & Reminders
                            </h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Track document requests sent to residents and trigger automated email reminders.
                            </p>
                        </div>
                        <Button onClick={() => setIsRequestModalOpen(true)}>
                            <Plus className="h-4 w-4 mr-1.5" /> New Request
                        </Button>
                    </div>

                    <div className="overflow-x-auto">
                        {loadingRequests ? (
                            <div className="py-20 text-center text-gray-400">
                                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-primary-500" />
                                <p className="text-xs font-semibold">Loading requests...</p>
                            </div>
                        ) : requestsList.length === 0 ? (
                            <div className="p-16 text-center text-gray-400">
                                <Send className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                                <p className="font-bold text-sm text-gray-800">No active document requests</p>
                                <p className="text-xs text-gray-400 mt-1">Send a request to a resident when a document is missing or expired.</p>
                            </div>
                        ) : (
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Request Title
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Resident / Unit
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Category
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Due Date
                                        </th>
                                        <th className="px-6 py-3 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Status
                                        </th>
                                        <th className="px-6 py-3 text-right text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {requestsList.map((req) => (
                                        <tr key={req.id} className="hover:bg-gray-50/70 text-xs">
                                            <td className="px-6 py-4">
                                                <span className="font-bold text-gray-900 block">{req.title}</span>
                                                <span className="text-[10px] text-gray-400">
                                                    Requested on {new Date(req.created_at).toLocaleDateString()}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className="font-bold text-gray-800">{req.tenant?.name || 'Resident'}</span>
                                                {req.tenant?.unit_number && (
                                                    <span className="text-[10px] text-gray-400 block">Unit {req.tenant.unit_number}</span>
                                                )}
                                            </td>

                                            <td className="px-6 py-4 font-medium text-gray-700">
                                                {DOCUMENT_CATEGORY_LABELS[req.category] || req.category}
                                            </td>

                                            <td className="px-6 py-4 font-semibold text-gray-700">
                                                {req.due_date || 'No due date'}
                                            </td>

                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                                    req.status === 'overdue'
                                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                                        : req.status === 'submitted'
                                                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                                        : req.status === 'approved'
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                }`}>
                                                    {req.status}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleSendReminder(req.id)}
                                                    className="px-3 py-1 text-xs font-bold text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors"
                                                >
                                                    Send Reminder
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}

            {/* MODALS */}
            {previewDoc && (
                <DocumentPreview
                    document={previewDoc}
                    onClose={() => setPreviewDoc(null)}
                />
            )}

            {reviewingDoc && (
                <DocumentReviewModal
                    document={reviewingDoc}
                    onClose={() => setReviewingDoc(null)}
                    onReviewed={handleReviewSubmit}
                />
            )}

            {isUploadModalOpen && (
                <DocumentForm
                    document={editingDoc}
                    properties={properties}
                    tenants={tenants}
                    leases={leases}
                    maintenanceRequests={maintenanceRequests}
                    dispatch={dispatch}
                    onSave={async (docData) => {
                        if (editingDoc) {
                            await documentsService.updateDocument({ id: editingDoc.id, documentData: docData });
                            dispatch(showSuccessMessage('Document updated'));
                        } else {
                            await documentsService.createDocument({ documentData: docData, userId });
                            dispatch(showSuccessMessage('Document uploaded'));
                        }
                        setIsUploadModalOpen(false);
                        setEditingDoc(null);
                        loadDocuments();
                        loadComplianceSummary();
                    }}
                    onCancel={() => {
                        setIsUploadModalOpen(false);
                        setEditingDoc(null);
                    }}
                />
            )}

            {isRequestModalOpen && (
                <DocumentRequestModal
                    isOpen={isRequestModalOpen}
                    onClose={() => setIsRequestModalOpen(false)}
                    properties={properties}
                    tenants={tenants}
                    initialPropertyId={selectedPropertyId}
                    onSubmit={async (payload) => {
                        await documentsService.createRequest(payload);
                        dispatch(showSuccessMessage('Document request sent to resident'));
                        loadRequests();
                        loadComplianceSummary();
                    }}
                />
            )}

            {isBulkRequestModalOpen && (
                <DocumentRequestModal
                    isOpen={isBulkRequestModalOpen}
                    onClose={() => setIsBulkRequestModalOpen(false)}
                    properties={properties}
                    initialPropertyId={selectedPropertyId || properties[0]?.id}
                    isBulk={true}
                    nonCompliantTenants={summaryData?.nonCompliantTenants || []}
                    onSubmit={async (bulkPayload) => {
                        const res = await documentsService.createBulkRequests(bulkPayload);
                        dispatch(showSuccessMessage(`Sent requests to ${res.count || 0} residents`));
                        loadRequests();
                        loadComplianceSummary();
                    }}
                />
            )}

            {complianceTenant && (
                <TenantComplianceModal
                    tenant={complianceTenant}
                    isOpen={!!complianceTenant}
                    onClose={() => setComplianceTenant(null)}
                    onRefreshParent={() => {
                        loadDocuments();
                        loadComplianceSummary();
                    }}
                />
            )}

            {/* Create Requirement Rule Modal */}
            {isRuleModalOpen && (
                <Modal
                    isOpen={isRuleModalOpen}
                    onClose={() => setIsRuleModalOpen(false)}
                    title="Add Compliance Requirement Rule"
                    maxWidth="max-w-lg"
                    footer={
                        <>
                            <Button variant="ghost" onClick={() => setIsRuleModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={handleCreateRule}>
                                Save Requirement
                            </Button>
                        </>
                    }
                >
                    <form onSubmit={handleCreateRule} className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Requirement Name *
                            </label>
                            <input
                                type="text"
                                value={newRule.name}
                                onChange={(e) => setNewRule(r => ({ ...r, name: e.target.value }))}
                                required
                                placeholder="e.g. Pet Vaccination & City License"
                                className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                    Category *
                                </label>
                                <select
                                    value={newRule.category}
                                    onChange={(e) => setNewRule(r => ({ ...r, category: e.target.value }))}
                                    className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl font-medium"
                                >
                                    {Object.entries(DOCUMENT_CATEGORIES).map(([k, v]) => (
                                        <option key={k} value={v}>{DOCUMENT_CATEGORY_LABELS[v] || v}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                    Warning Window (Days)
                                </label>
                                <select
                                    value={newRule.warning_days}
                                    onChange={(e) => setNewRule(r => ({ ...r, warning_days: parseInt(e.target.value, 10) }))}
                                    className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl font-medium"
                                >
                                    {DOCUMENT_WARNING_WINDOWS.map(d => (
                                        <option key={d} value={d}>{d} Days</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Scope (Property)
                            </label>
                            <select
                                value={newRule.property_id}
                                onChange={(e) => setNewRule(r => ({ ...r, property_id: e.target.value }))}
                                className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl font-medium"
                            >
                                <option value="">All Properties (Organization-wide)</option>
                                {properties.map(p => (
                                    <option key={p.id} value={p.id}>{p.title}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                                Description
                            </label>
                            <textarea
                                value={newRule.description}
                                onChange={(e) => setNewRule(r => ({ ...r, description: e.target.value }))}
                                rows={2}
                                placeholder="Explain guidelines, coverage minimums, or requirements..."
                                className="w-full text-xs p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                            />
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default DocumentComplianceCenter;
