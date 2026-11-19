import React, { useState } from 'react'
import { useAppDispatch, useAppState } from '../../../state/AppStateProvider'
import {
    Plus,
    Search,
    FileText,
    Home,
    User,
    Eye,
    Edit,
    Trash2,
    RefreshCw,
    Copy,
    Mail,
    Archive
} from 'lucide-react'
import {
    setSearchTerm,
    setEditingItem,
    setShowForm,
    showErrorMessage,
    showSuccessMessage
} from '../../../state/ui'
import TableRowSkeleton from '../../Common/TableRowSkeleton'
import Tooltip from '../../Common/Tooltip'
import SegmentedToggle from '../../Common/SegmentedToggle'
import { supabase } from '../../../lib/supabase'
import LeaseDetailModal from '../../Leases/LeaseDetailModal'

const LeasesTable = ({
    leases,
    loading,
    selectedItems,
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onEdit,
    onDelete,
    onViewDocument,
    documents,
    onRefresh,
    onAdd,
    isReadOnly
}) => {
    const searchTerm = useAppState('ui').searchTerm
    const dispatch = useAppDispatch()
    const [activeTab, setActiveTab] = useState('active')
    const [detailLease, setDetailLease] = useState(null)

    // Filter Logic
    const isLeaseExpired = (lease) => {
        if (lease.status === 'terminated' || lease.status === 'expired') return true
        // If status is active but date is passed, treat as expired for this view
        return new Date(lease.end_date) < new Date()
    }

    const activeLeases = leases.filter(l => !isLeaseExpired(l))
    const expiredLeases = leases.filter(l => isLeaseExpired(l))

    const displayedLeases = activeTab === 'active' ? activeLeases : expiredLeases

    const docItems = Array.isArray(documents?.items) ? documents.items : (Array.isArray(documents) ? documents : [])
    const getLeaseDoc = (l) => {
        if (!l) return null
        return docItems.find(doc =>
            (doc.lease_id === l.id || doc.metadata?.lease_id === l.id) &&
            (doc.type === 'lease_agreement' || doc.type === 'lease')
        )
    }

    const handleCopyLink = (leaseId) => {
        const link = `${window.location.origin}/lease/${leaseId}/review`
        navigator.clipboard.writeText(link)
        dispatch(showSuccessMessage('Lease review link copied to clipboard!'))
    }

    const handleSendEmail = async (lease) => {
        try {
            const link = `${window.location.origin}/lease/${lease.id}/review`
            const { error: functionError } = await supabase.functions.invoke('send-lease-email', {
                body: {
                    email: lease.tenant?.email,
                    redirectTo: link
                }
            })

            if (functionError) throw functionError
            dispatch(showSuccessMessage('Invitation email sent via Supabase!'))
        } catch (err) {
            console.error('Email automation failed, falling back to mail client:', err)
            const link = `${window.location.origin}/lease/${lease.id}/review`
            const subject = encodeURIComponent(`Lease Agreement for Review: ${lease.property?.title || ''}`)

            const greet = `Hello ${lease.tenant?.name || 'there'},`
            const intro = `Please review and sign the lease agreement for your new home ` +
                `at ${lease.property?.title || 'the property'}.`
            const action = `You can access the agreement here: ${link}`

            const bodyContent = `${greet}\n\n${intro}\n\n${action}\n\nThank you!`
            const body = encodeURIComponent(bodyContent)

            window.open(`mailto:${lease.tenant?.email || ''}?subject=${subject}&body=${body}`)
        }
    }

    return (
        <div className="bg-white rounded-xl shadow-md">
            <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex flex-col space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1">
                            <h2 className="text-xl font-bold text-gray-900 whitespace-nowrap">Lease Agreements</h2>
                            <SegmentedToggle
                                options={[
                                    { label: `Active (${activeLeases.length})`, value: 'active', icon: FileText },
                                    { label: `Past (${expiredLeases.length})`, value: 'expired', icon: Archive }
                                ]}
                                value={activeTab}
                                onChange={setActiveTab}
                                className="w-full sm:w-64"
                            />
                        </div>
                        <div className="flex items-center justify-end gap-2">
                            <button
                                onClick={onRefresh}
                                className="p-2 bg-white border border-gray-300 rounded-lg 
                                    hover:bg-gray-50 text-gray-700 transition-colors"
                                title="Refresh"
                            >
                                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                            </button>

                            <Tooltip
                                text={isReadOnly ? "Subscription ended. Upgrade to create leases." : ""}
                                disabled={!isReadOnly}
                                position="bottom"
                            >
                                <button
                                    onClick={onAdd}
                                    className={`inline-flex items-center justify-center p-2 sm:px-4 sm:py-2 whitespace-nowrap flex-shrink-0
                                        ${isReadOnly
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                            : 'bg-primary-gradient text-white rounded-lg hover:brightness-110 shadow-lg shadow-green-900/20'} 
                                        transition-all rounded-lg`}
                                    title={isReadOnly ? "Create Lease (Locked)" : "Create Lease"}
                                >
                                    <Plus className="h-4 w-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Create Lease</span>
                                </button>
                            </Tooltip>
                        </div>
                    </div>

                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 
                            h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search leases..."
                            value={searchTerm}
                            onChange={(e) => dispatch(setSearchTerm(e.target.value))}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg 
                                focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        />
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                {/* Bulk Action Toolbar */}
                {selectedItems.length > 0 && (
                    <div className="px-6 py-3 bg-blue-50 border-b border-blue-200 flex 
                        items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <span className="text-sm font-medium text-blue-900">
                                {selectedItems.length} item{selectedItems.length > 1 ? 's' : ''} selected
                            </span>
                            <button
                                onClick={() => onSelectAll([])}
                                className="text-sm text-blue-600 hover:text-blue-800"
                            >
                                Clear selection
                            </button>
                        </div>
                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Use upgrade to delete data." : ""}
                            disabled={!isReadOnly}
                            position="bottom"
                        >
                            <button
                                onClick={() => !isReadOnly && onBulkDelete()}
                                className={`inline-flex items-center px-4 py-2 ${isReadOnly
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-red-600 text-white hover:bg-red-700'} 
                                    rounded-lg transition-colors`}
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete Selected
                            </button>
                        </Tooltip>
                    </div>
                )}

                {displayedLeases.length === 0 && !loading ? (
                    <div className="text-center py-12">
                        <FileText className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            {activeTab === 'active' ? 'No active leases found' : 'No past leases found'}
                        </h3>
                        <p className="text-gray-500 mb-6">
                            {activeTab === 'active'
                                ? 'Create and manage lease agreements.'
                                : 'Expired or terminated leases will appear here.'}
                        </p>
                        {activeTab === 'active' && (
                            <button
                                onClick={onAdd}
                                className="inline-flex items-center px-4 py-2 bg-primary-gradient text-white rounded-lg hover:brightness-110 transition-all shadow-lg shadow-green-900/20"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Create Lease
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Mobile View (Cards) */}
                        <div className="lg:hidden">
                            {loading ? (
                                <div className="p-4 space-y-4">
                                    {[...Array(3)].map((_, i) => (
                                        <div key={i} className="animate-pulse flex flex-col space-y-2">
                                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                displayedLeases.map((lease) => {
                                    const isExpired = new Date(lease.end_date) < new Date() &&
                                        lease.status === 'active'
                                    const isSelected = selectedItems.includes(lease.id)

                                     return (
                                        <div
                                            key={lease.id}
                                            onClick={() => setDetailLease(lease)}
                                            className={`p-4 border-b border-gray-200 hover:bg-slate-50 transition-colors cursor-pointer group
                                                ${isSelected ? 'bg-blue-50/70' : ''}`}
                                        >
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex items-center">
                                                    <div onClick={(e) => e.stopPropagation()}>
                                                        <input
                                                            type="checkbox"
                                                            checked={isSelected}
                                                            onChange={() => onSelectItem(lease.id)}
                                                            className="h-5 w-5 text-blue-600 border-gray-300 
                                                                rounded focus:ring-blue-500 mr-3"
                                                        />
                                                    </div>
                                                    <div className="flex items-center">
                                                        <Home className="h-5 w-5 text-gray-400 mr-2 group-hover:text-blue-600 transition-colors" />
                                                        <span className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                                                            {lease.property?.title || 'N/A'}
                                                        </span>
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full 
                                                    ${lease.signing_status !== 'fully_signed'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : lease.status === 'active'
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {lease.signing_status !== 'fully_signed'
                                                        ? 'Pending Signature'
                                                        : lease.status?.charAt(0).toUpperCase() +
                                                        lease.status?.slice(1)}
                                                </span>
                                                {isExpired && lease.signing_status === 'fully_signed' && (
                                                    <span className="ml-2 px-2 py-1 text-[10px] font-bold 
                                                        bg-red-100 text-red-600 rounded-full uppercase">
                                                        Expired
                                                    </span>
                                                )}
                                            </div>

                                            <div className="ml-8 space-y-1 text-sm text-gray-600">
                                                <div className="flex items-center text-gray-900">
                                                    <User className="h-4 w-4 text-gray-400 mr-2" />
                                                    {lease.tenant?.name || 'N/A'}
                                                </div>
                                                <div className="flex justify-between items-center pt-2">
                                                    <span className="font-semibold text-gray-900">
                                                        ${lease.monthly_rent?.toLocaleString()}/mo
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {new Date(lease.start_date).toLocaleDateString()}
                                                        {' - '}
                                                        {new Date(lease.end_date).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex justify-end space-x-3 ml-8 
                                                border-t border-gray-100 pt-3" onClick={(e) => e.stopPropagation()}>
                                                <button
                                                    onClick={() => {
                                                        const leaseDoc = getLeaseDoc(lease)
                                                        if (leaseDoc) {
                                                            onViewDocument(leaseDoc)
                                                        }
                                                    }}
                                                    disabled={!getLeaseDoc(lease)}
                                                    className={`flex items-center text-sm font-medium ${
                                                        getLeaseDoc(lease)
                                                            ? 'text-green-600 hover:text-green-900'
                                                            : 'text-gray-400 cursor-not-allowed'
                                                    }`}
                                                >
                                                    <Eye className="h-4 w-4 mr-1" /> View
                                                </button>
                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onEdit(lease)}
                                                        className={`flex items-center text-sm font-medium transition-colors ${isReadOnly
                                                            ? 'text-gray-300 cursor-not-allowed'
                                                            : 'text-blue-600 hover:text-blue-900'
                                                            }`}
                                                    >
                                                        <Edit className="h-4 w-4 mr-1" /> Edit
                                                    </button>
                                                </Tooltip>
                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onDelete(lease.id)}
                                                        className={`flex items-center text-sm font-medium transition-colors ${isReadOnly
                                                            ? 'text-gray-300 cursor-not-allowed'
                                                            : 'text-red-600 hover:text-red-900'
                                                            }`}
                                                    >
                                                        <Trash2 className="h-4 w-4 mr-1" /> Delete
                                                    </button>
                                                </Tooltip>
                                                {lease.signing_status !== 'fully_signed' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleCopyLink(lease.id)}
                                                            className="flex items-center text-amber-600 
                                                                hover:text-amber-900 text-sm font-medium"
                                                            title="Copy Review Link"
                                                        >
                                                            <Copy className="h-4 w-4 mr-1" /> Copy Link
                                                        </button>
                                                        <button
                                                            onClick={() => handleSendEmail(lease)}
                                                            className="flex items-center text-primary-600 
                                                                hover:text-primary-900 text-sm font-medium"
                                                            title="Send via Email"
                                                        >
                                                            <Mail className="h-4 w-4 mr-1" /> Email
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                        </div>

                        {/* Desktop View (Table) */}
                        <table className="hidden lg:table min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left w-12">
                                        <input
                                            type="checkbox"
                                            checked={selectedItems.length === displayedLeases.length && displayedLeases.length > 0}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    onSelectAll(displayedLeases.map(l => l.id))
                                                } else {
                                                    onSelectAll([])
                                                }
                                            }}
                                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                        />
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Property
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tenant
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Rent
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Start Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        End Date
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {loading && <TableRowSkeleton rows={5} columns={8} />}
                                {!loading && displayedLeases.map((lease) => {
                                    const isExpired = new Date(lease.end_date) < new Date() &&
                                        lease.status === 'active'
                                    const isSelected = selectedItems.includes(lease.id)

                                    return (
                                        <tr
                                            key={lease.id}
                                            onClick={() => setDetailLease(lease)}
                                            className={`hover:bg-blue-50/50 cursor-pointer transition-colors group
                                                ${isSelected ? 'bg-blue-50' : ''}`}
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() => onSelectItem(lease.id)}
                                                    className="h-4 w-4 text-blue-600 border-gray-300 
                                                        rounded focus:ring-blue-500"
                                                />
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <Home className="h-5 w-5 text-gray-400 mr-2 group-hover:text-blue-600 transition-colors" />
                                                    <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                                                        {lease.property?.title || 'N/A'}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <User className="h-5 w-5 text-gray-400 mr-2" />
                                                    <div className="text-sm text-gray-900">
                                                        {lease.tenant?.name || 'N/A'}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-gray-900">
                                                    ${lease.monthly_rent?.toLocaleString()}
                                                </div>
                                                {lease.security_deposit && (
                                                    <div className="text-xs text-gray-500">
                                                        Deposit: ${lease.security_deposit?.toLocaleString()}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {new Date(lease.start_date).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {new Date(lease.end_date).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 inline-flex text-xs 
                                                    leading-5 font-semibold rounded-full 
                                                    ${lease.signing_status !== 'fully_signed'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : lease.status === 'active'
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {lease.signing_status !== 'fully_signed'
                                                        ? 'Pending Signature'
                                                        : lease.status?.charAt(0).toUpperCase() +
                                                        lease.status?.slice(1)}
                                                </span>
                                            </td>
                                            <td
                                                className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <div className="flex items-center justify-end space-x-2">
                                                    <button
                                                        onClick={() => {
                                                            const leaseDoc = getLeaseDoc(lease)
                                                            if (leaseDoc) {
                                                                onViewDocument(leaseDoc)
                                                            }
                                                        }}
                                                        disabled={!getLeaseDoc(lease)}
                                                        className={
                                                            getLeaseDoc(lease)
                                                                ? 'text-green-600 hover:text-green-900'
                                                                : 'text-gray-400 cursor-not-allowed'
                                                        }
                                                        title={
                                                            getLeaseDoc(lease)
                                                                ? "View Document"
                                                                : "No Document Uploaded"
                                                        }
                                                    >
                                                        <Eye className="h-5 w-5" />
                                                    </button>
                                                    <Tooltip
                                                        text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
                                                        disabled={!isReadOnly}
                                                        position="left"
                                                    >
                                                        <button
                                                            onClick={() => !isReadOnly && onEdit(lease)}
                                                            className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-blue-600 hover:text-blue-900'}`}
                                                            title={isReadOnly ? "Edit (Locked)" : "Edit"}
                                                        >
                                                            <Edit className="h-5 w-5" />
                                                        </button>
                                                    </Tooltip>
                                                    <Tooltip
                                                        text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                                        disabled={!isReadOnly}
                                                        position="left"
                                                    >
                                                        <button
                                                            onClick={() => !isReadOnly && onDelete(lease.id)}
                                                            className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-red-600 hover:text-red-900'}`}
                                                            title={isReadOnly ? "Delete (Locked)" : "Delete"}
                                                        >
                                                            <Trash2 className="h-5 w-5" />
                                                        </button>
                                                    </Tooltip>
                                                    {lease.signing_status !== 'fully_signed' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleCopyLink(lease.id)}
                                                                className="text-amber-600 
                                                                    hover:text-amber-900"
                                                                title="Copy Review Link"
                                                            >
                                                                <Copy className="h-5 w-5" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleSendEmail(lease)}
                                                                className="text-primary-600 
                                                                    hover:text-primary-900"
                                                                title="Send via Email"
                                                            >
                                                                <Mail className="h-5 w-5" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </>
                )}
            </div>

            {/* Lease Detail Modal */}
            <LeaseDetailModal
                isOpen={!!detailLease}
                onClose={() => setDetailLease(null)}
                lease={detailLease}
                onEdit={onEdit}
                onViewDocument={onViewDocument}
                documents={docItems}
                isReadOnly={isReadOnly}
            />
        </div>
    )
}

export default LeasesTable
