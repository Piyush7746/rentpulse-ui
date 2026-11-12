import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRentalHistoryRequests, fetchRentalHistoryLimit, deleteRentalHistoryRequest } from '../../store/slices/rentalHistorySlice';
import { showConfirmMessage, hideMessageModal, showSuccessMessage, showErrorMessage, showPricingModal } from '../../store/slices/uiSlice';
import RentalHistoryRequestModal from './RentalHistoryRequestModal';
import RentalHistoryRecordCard from './RentalHistoryRecordCard';
import { Plus, Search, Filter, Trash2, Clock, CheckCircle, Shield, AlertCircle, RefreshCw } from 'lucide-react';
import { format } from 'date-fns';
import SegmentedToggle from '../Common/SegmentedToggle';
import Tooltip from '../Common/Tooltip';
import Pagination from '../Common/Pagination';

const RentalHistoryView = () => {
    const dispatch = useDispatch();
    const { requests, requestsLoading, limitInfo } = useSelector(state => state.rentalHistory);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('requests'); // 'requests' or 'records'
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPageRequests, setCurrentPageRequests] = useState(1);
    const [currentPageRecords, setCurrentPageRecords] = useState(1);
    const [expandedRequestIds, setExpandedRequestIds] = useState(new Set());
    const [isRefreshing, setIsRefreshing] = useState(false);
    const itemsPerPage = 10;

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await Promise.all([
            dispatch(fetchRentalHistoryRequests()),
            dispatch(fetchRentalHistoryLimit())
        ]);
        setIsRefreshing(false);
    };

    useEffect(() => {
        dispatch(fetchRentalHistoryRequests());
        dispatch(fetchRentalHistoryLimit());
    }, [dispatch]);

    const handleNewRequest = () => {
        if (!limitInfo) return;
        
        if (!limitInfo.allowed) {
            dispatch(showConfirmMessage({
                title: 'Search Limit Reached',
                message: limitInfo.upgradeMessage,
                confirmText: 'Upgrade Plan',
                onConfirm: () => {
                    dispatch(hideMessageModal());
                    dispatch(showPricingModal());
                }
            }));
            return;
        }

        setIsModalOpen(true);
    };

    const toggleExpand = (id) => {
        const next = new Set(expandedRequestIds);
        if (next.has(id)) {
            next.delete(id);
        } else {
            next.add(id);
        }
        setExpandedRequestIds(next);
    };

    const handleDelete = (id) => {
        dispatch(showConfirmMessage({
            title: 'Delete Request',
            message: 'Are you sure you want to delete this screening request? All associated records will also be deleted.',
            onConfirm: async () => {
                try {
                    await dispatch(deleteRentalHistoryRequest(id)).unwrap();
                    dispatch(showSuccessMessage('Request deleted successfully'));
                } catch (err) {
                    dispatch(showErrorMessage(err?.message || err?.error || typeof err === 'string' ? err : 'Failed to delete request'));
                } finally {
                    dispatch(hideMessageModal());
                }
            }
        }));
    };

    const renderStatusBadge = (status) => {
        switch (status) {
            case 'pending_consent':
                return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3"/> Pending Consent</span>;
            case 'consented':
                return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"><CheckCircle className="w-3 h-3"/> Consented</span>;
            case 'completed':
                return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800"><CheckCircle className="w-3 h-3"/> Completed</span>;
            case 'expired':
                return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">Expired</span>;
            default:
                return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">{status}</span>;
        }
    };

    // Filter requests
    const filteredRequests = requests.filter(r => 
        (r.tenant_email?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.tenant_name?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Flatten records for the records tab
    const allRecords = requests.reduce((acc, req) => {
        if (req.records && req.records.length > 0) {
            const mappedRecords = req.records.map(rec => ({ ...rec, request: req }));
            return [...acc, ...mappedRecords];
        }
        return acc;
    }, []);

    const filteredRecords = allRecords.filter(r => 
        (r.request.tenant_email?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.request.tenant_name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.previous_landlord_name?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Pagination logic
    const paginatedRequests = filteredRequests.slice((currentPageRequests - 1) * itemsPerPage, currentPageRequests * itemsPerPage);
    const totalRequestPages = Math.ceil(filteredRequests.length / itemsPerPage);

    const paginatedRecords = filteredRecords.slice((currentPageRecords - 1) * itemsPerPage, currentPageRecords * itemsPerPage);
    const totalRecordPages = Math.ceil(filteredRecords.length / itemsPerPage);

    // Reset page when switching tabs or searching
    useEffect(() => {
        setCurrentPageRequests(1);
        setCurrentPageRecords(1);
    }, [searchTerm, activeTab]);

    return (
        <div className="space-y-6 animate-fade-in p-6">
            
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Verified Rental History</h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Consent-based tenant screening and verified factual references.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
                    {limitInfo && (
                        <div className="text-sm text-gray-500 bg-white px-3 py-2 rounded-xl border border-gray-200 flex items-center justify-center">
                            Usage: <span className="font-bold text-gray-900 ml-1">{limitInfo.used} / {(limitInfo.limit === Infinity || limitInfo.limit === null) ? 'Unlimited' : limitInfo.limit}</span>
                            <span className="ml-1">{limitInfo.scope === 'monthly' ? 'this month' : 'total'}</span>
                        </div>
                    )}
                    <button
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="w-full sm:w-auto px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-xl font-medium hover:bg-gray-50 transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        <RefreshCw className={`h-4 w-4 transition-transform ${isRefreshing ? 'animate-spin' : ''}`} />
                        {isRefreshing ? 'Refreshing...' : 'Refresh'}
                    </button>
                    <button
                        onClick={handleNewRequest}
                        className="w-full sm:w-auto px-4 py-2.5 bg-primary-gradient text-white rounded-xl font-bold hover:shadow-lg hover:shadow-primary-500/30 transition-all flex items-center justify-center gap-2"
                    >
                        <Plus className="h-5 w-5" />
                        New Screening Request
                    </button>
                </div>
            </div>

            {/* Privacy Notice Alert */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
                <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                    <p className="font-semibold mb-1">Privacy First & PIPEDA Compliant</p>
                    <p>
                        This tool facilitates consent-based collection of factual rental history. Landlords cannot search a global database. 
                        You can only see records for tenants who have explicitly consented to your screening request.
                    </p>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col lg:flex-row justify-between gap-4">
                <div className="w-full lg:w-auto overflow-x-auto">
                    <SegmentedToggle
                        options={[
                            { label: 'Screening Requests', value: 'requests' },
                            { label: 'Received Records', value: 'records' }
                        ]}
                        value={activeTab}
                        onChange={setActiveTab}
                    />
                </div>
                
                <div className="relative w-full lg:w-80 flex-shrink-0 flex items-center">
                    <Search className="absolute left-3 h-4 w-4 text-gray-400 pointer-events-none" style={{top: '50%', transform: 'translateY(-50%)'}} />
                    <input
                        type="text"
                        placeholder="Search tenant email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm shadow-sm leading-normal"
                    />
                </div>
            </div>

            {/* Content Area */}
            {requestsLoading && requests.length === 0 ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin h-8 w-8 border-4 border-primary-500 border-t-transparent rounded-full"></div>
                </div>
            ) : activeTab === 'requests' ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                                    <th className="p-4">Tenant</th>
                                    <th className="p-4">Date Sent</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Responses</th>
                                    <th className="p-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {isRefreshing ? (
                                    // Skeleton rows while refreshing
                                    [...Array(Math.max(paginatedRequests.length, 3))].map((_, i) => (
                                        <tr key={i} className="animate-pulse">
                                            <td className="p-4">
                                                <div className="h-4 bg-gray-200 rounded w-28 mb-1"></div>
                                                <div className="h-3 bg-gray-100 rounded w-40"></div>
                                            </td>
                                            <td className="p-4"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
                                            <td className="p-4"><div className="h-6 bg-gray-200 rounded-full w-24"></div></td>
                                            <td className="p-4"><div className="h-4 bg-gray-200 rounded w-16"></div></td>
                                            <td className="p-4"><div className="h-6 bg-gray-200 rounded w-6 ml-auto"></div></td>
                                        </tr>
                                    ))
                                ) : paginatedRequests.map(req => {
                                    const totalRecords = req.records?.length || 0;
                                    const submittedRecords = req.records?.filter(r => r.status === 'submitted').length || 0;
                                    const isExpanded = expandedRequestIds.has(req.id);
                                    
                                    return (
                                        <React.Fragment key={req.id}>
                                            <tr 
                                                className={`hover:bg-gray-50/50 transition-colors cursor-pointer ${isExpanded ? 'bg-gray-50/50' : ''}`}
                                                onClick={() => toggleExpand(req.id)}
                                            >
                                                <td className="p-4">
                                                    <div className="font-medium text-gray-900">{req.tenant_name || 'Unknown Name'}</div>
                                                    <div className="text-sm text-gray-500">{req.tenant_email}</div>
                                                </td>
                                            <td className="p-4 text-sm text-gray-600">
                                                {format(new Date(req.created_at), 'MMM d, yyyy')}
                                            </td>
                                            <td className="p-4">
                                                {renderStatusBadge(req.status)}
                                            </td>
                                            <td className="p-4 text-sm text-gray-600">
                                                {totalRecords > 0 ? (
                                                    <span className={submittedRecords === totalRecords ? 'text-green-600 font-medium' : ''}>
                                                        {submittedRecords} / {totalRecords} submitted
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400">-</span>
                                                )}
                                            </td>
                                            <td className="p-4 text-right">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(req.id);
                                                    }}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete request"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                        {isExpanded && (
                                            <tr className="bg-blue-50/40 border-b border-blue-100">
                                                <td colSpan="5" className="px-6 py-5">
                                                    <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                                        <Shield className="w-4 h-4 text-blue-600" />
                                                        Consent Details
                                                    </h4>
                                                    {req.consent_given ? (
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                                            {/* Consent Date */}
                                                            <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
                                                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Consent Provided</p>
                                                                <p className="text-sm font-medium text-gray-800">{format(new Date(req.consent_given_at), 'MMM d, yyyy')}</p>
                                                                <p className="text-xs text-gray-500">{format(new Date(req.consent_given_at), 'h:mm a')}</p>
                                                            </div>
                                                            {/* Authorized Landlords */}
                                                            <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
                                                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Authorized Contacts</p>
                                                                <div className="space-y-1">
                                                                    {(req.authorized_previous_landlord_emails || []).map((email, i) => (
                                                                        <p key={i} className="text-sm text-gray-700 truncate" title={email}>{email}</p>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                            {/* Audit Metadata */}
                                                            <div className="bg-white rounded-xl border border-gray-200 p-3 shadow-sm">
                                                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Audit Trail</p>
                                                                {req.tenant_ip_address
                                                                    ? <p className="text-xs text-gray-600 font-mono">IP: {req.tenant_ip_address}</p>
                                                                    : <p className="text-xs text-gray-400 italic">IP not captured</p>
                                                                }
                                                                {req.tenant_user_agent
                                                                    ? <p className="text-xs text-gray-500 mt-1 truncate" title={req.tenant_user_agent}>{req.tenant_user_agent}</p>
                                                                    : <p className="text-xs text-gray-400 italic">Device not captured</p>
                                                                }
                                                                <p className="text-xs text-gray-400 font-mono mt-1 truncate" title={req.consent_token}>Token: {req.consent_token?.slice(0, 16)}…</p>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="bg-white rounded-xl border border-yellow-200 p-3 text-sm text-yellow-700 flex items-center gap-2">
                                                            <Clock className="w-4 h-4 flex-shrink-0" />
                                                            Awaiting tenant consent — link sent to <span className="font-medium">{req.tenant_email}</span>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        )}
                                        </React.Fragment>
                                    );
                                })}
                                {paginatedRequests.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="p-8 text-center text-gray-500">
                                            No screening requests found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {totalRequestPages > 1 && (
                        <Pagination
                            currentPage={currentPageRequests}
                            totalPages={totalRequestPages}
                            onPageChange={setCurrentPageRequests}
                            totalItems={filteredRequests.length}
                            itemsPerPage={itemsPerPage}
                        />
                    )}
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredRecords.length === 0 ? (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
                            <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                            <p className="text-gray-500">No rental history records received yet.</p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {paginatedRecords.map(record => (
                                    <RentalHistoryRecordCard key={record.id} record={record} />
                                ))}
                            </div>
                            {totalRecordPages > 1 && (
                                <Pagination
                                    currentPage={currentPageRecords}
                                    totalPages={totalRecordPages}
                                    onPageChange={setCurrentPageRecords}
                                    totalItems={filteredRecords.length}
                                    itemsPerPage={itemsPerPage}
                                />
                            )}
                        </>
                    )}
                </div>
            )}

            <RentalHistoryRequestModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
            />
        </div>
    );
};

export default RentalHistoryView;
