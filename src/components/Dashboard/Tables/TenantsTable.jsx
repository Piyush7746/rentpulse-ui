import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Plus, Search, User, Edit, Trash2, Users, RefreshCw, Lock, Archive, ShieldCheck } from 'lucide-react'
import { setSearchTerm, setEditingItem, setShowForm, showSuccessMessage } from '../../../store/slices/uiSlice'
import { updateTenant } from '../../../store/slices/tenantsSlice'
import NotificationDropdown from '../../Common/NotificationDropdown'
import Tooltip from '../../Common/Tooltip'
import TableRowSkeleton from '../../Common/TableRowSkeleton'
import SegmentedToggle from '../../Common/SegmentedToggle'
import TenantComplianceModal from '../../Tenants/TenantComplianceModal'
import TenantDetailModal from '../../Tenants/TenantDetailModal'

const TenantsTable = ({
    tenants,
    loading,
    selectedItems,
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onEdit,
    onDelete,
    onAdd,
    onRefresh,
    isReadOnly
}) => {
    const dispatch = useDispatch()
    const searchTerm = useSelector(state => state.ui.searchTerm)
    const [complianceTenant, setComplianceTenant] = useState(null)
    const [detailTenant, setDetailTenant] = useState(null)
    const [activeTab, setActiveTab] = useState('active')
    const userId = useSelector(state => state.auth.user?.id)

    // Filter Logic
    const activeTenants = tenants.filter(t => t.status === 'active' || !t.status) // Default to active if null
    const pastTenants = tenants.filter(t => t.status === 'past')

    const displayedTenants = activeTab === 'active' ? activeTenants : pastTenants

    const handleArchive = async (tenantId) => {
        try {
            await dispatch(updateTenant({
                id: tenantId,
                tenantData: { status: 'past' },
                userId
            })).unwrap()
            dispatch(showSuccessMessage('Tenant moved to Past list'))
        } catch (error) {
            console.error('Failed to archive tenant:', error)
        }
    }

    return (
        <div className="bg-white rounded-xl shadow-md">
            <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex flex-col space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1">
                            <h2 className="text-xl font-bold text-gray-900 whitespace-nowrap">Tenants</h2>
                            <SegmentedToggle
                                options={[
                                    { label: `Active (${activeTenants.length})`, value: 'active', icon: User },
                                    { label: `Past (${pastTenants.length})`, value: 'past', icon: Archive }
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
                                aria-label="Refresh tenants"
                            >
                                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                            </button>

                            <Tooltip
                                text={isReadOnly ? "Subscription ended. Upgrade to add tenants." : ""}
                                disabled={!isReadOnly}
                                position="bottom"
                            >
                                <button
                                    onClick={() => !isReadOnly && onAdd()}
                                    className={`inline-flex items-center justify-center p-2 sm:px-4 sm:py-2 whitespace-nowrap flex-shrink-0
                                        ${isReadOnly
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                            : 'bg-primary-gradient text-white rounded-lg hover:brightness-110 shadow-lg shadow-green-900/20'} 
                                        transition-all rounded-lg`}
                                    title={isReadOnly ? "Add Tenant (Locked)" : "Add Tenant"}
                                >
                                    <Plus className="h-4 w-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Add Tenant</span>
                                </button>
                            </Tooltip>
                        </div>
                    </div>

                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 
                            h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search tenants..."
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
                                <span className="hidden sm:inline">Delete Selected</span>
                            </button>
                        </Tooltip>
                    </div>
                )}

                {displayedTenants.length === 0 && !loading ? (
                    <div className="text-center py-12">
                        <Users className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            No tenants found
                        </h3>
                        <p className="text-gray-500 mb-6">
                            Try adjusting your search terms or add a new tenant.
                        </p>
                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Upgrade to add tenants." : ""}
                            disabled={!isReadOnly}
                            position="bottom"
                        >
                            <button
                                onClick={() => !isReadOnly && onAdd()}
                                className={`inline-flex items-center px-4 py-2 ${isReadOnly
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                    : 'bg-primary-gradient text-white hover:brightness-110 shadow-lg shadow-green-900/20'} 
                                    rounded-lg transition-all`}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Your First Tenant
                            </button>
                        </Tooltip>
                    </div>
                ) : (
                    <>
                        {/* Mobile/Tablet View (Cards) */}
                        <div className="lg:hidden">
                            {loading ? (
                                <div className="p-4 space-y-4">
                                    {[...Array(3)].map((_, i) => (
                                        <div key={i} className="animate-pulse flex flex-col space-y-2">
                                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                displayedTenants.map((tenant) => (
                                    <div
                                        key={tenant.id}
                                        onClick={() => setDetailTenant(tenant)}
                                        className={`p-4 border-b border-gray-200 hover:bg-slate-50 transition-colors cursor-pointer group
                                            ${selectedItems.includes(tenant.id) ? 'bg-blue-50/70' : ''}`}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center">
                                                <div onClick={(e) => e.stopPropagation()}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedItems.includes(tenant.id)}
                                                        onChange={() => onSelectItem(tenant.id)}
                                                        className="h-5 w-5 text-blue-600 border-gray-300 
                                                            rounded focus:ring-blue-500 mr-3"
                                                    />
                                                </div>
                                                <div className="flex items-center">
                                                    <User className="h-5 w-5 text-gray-400 mr-2 group-hover:text-blue-600 transition-colors" />
                                                    <span className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                                                        {tenant.name}
                                                    </span>
                                                </div>
                                            </div>
                                            {tenant.invitation_status === 'accepted' ? (
                                                <span className="px-2 py-1 text-xs font-semibold 
                                                    rounded-full bg-green-100 text-green-800">
                                                    Active
                                                </span>
                                            ) : tenant.invitation_status === 'sent' ? (
                                                <span className="px-2 py-1 text-xs font-semibold 
                                                    rounded-full bg-yellow-100 text-yellow-800">
                                                    Invited
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 text-xs font-semibold 
                                                    rounded-full bg-gray-100 text-gray-800">
                                                    Pending
                                                </span>
                                            )}
                                        </div>

                                        <div className="ml-8 space-y-1 text-sm text-gray-600">
                                            <p>{tenant.email}</p>
                                            <p>{tenant.phone || 'No phone'}</p>
                                            {tenant.emergency_contact && (
                                                <div className="pt-1 text-xs text-gray-500">
                                                    <span className="font-medium">Emergency:</span>
                                                    {` ${tenant.emergency_contact}`}
                                                    {tenant.emergency_phone && ` (${tenant.emergency_phone})`}
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-4 flex justify-end space-x-3 ml-8 
                                            border-t border-gray-100 pt-3" onClick={(e) => e.stopPropagation()}>
                                            <button
                                                onClick={() => setComplianceTenant(tenant)}
                                                className="flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-800"
                                                title="Compliance Profile"
                                            >
                                                <ShieldCheck className="h-4 w-4 mr-1" /> Compliance
                                            </button>
                                            {tenant.status !== 'past' && (
                                                <button
                                                    onClick={() => handleArchive(tenant.id)}
                                                    disabled={isReadOnly}
                                                    className="flex items-center text-sm font-medium text-gray-500 hover:text-gray-900"
                                                    title="Archive Tenant"
                                                >
                                                    <Archive className="h-4 w-4 mr-1" /> Archive
                                                </button>
                                            )}
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
                                                disabled={!isReadOnly}
                                                position="left"
                                            >
                                                <button
                                                    onClick={() => !isReadOnly && onEdit(tenant)}
                                                    className={`flex items-center text-sm font-medium transition-colors ${isReadOnly
                                                        ? 'text-gray-400 cursor-not-allowed'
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
                                                    onClick={() => !isReadOnly && onDelete(tenant.id)}
                                                    className={`flex items-center text-sm font-medium transition-colors ${isReadOnly
                                                        ? 'text-gray-400 cursor-not-allowed'
                                                        : 'text-red-600 hover:text-red-900'
                                                        }`}
                                                >
                                                    <Trash2 className="h-4 w-4 mr-1" /> Delete
                                                </button>
                                            </Tooltip>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Desktop/Tablet View (Table) */}
                        <table className="hidden lg:table min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left w-12">
                                        <input
                                            type="checkbox"
                                            checked={selectedItems.length === displayedTenants.length &&
                                                displayedTenants.length > 0}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    onSelectAll(displayedTenants.map(t => t.id))
                                                } else {
                                                    onSelectAll([])
                                                }
                                            }}
                                            className="h-4 w-4 text-blue-600 border-gray-300 
                                                rounded focus:ring-blue-500"
                                        />
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Email
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Phone
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Emergency Contact
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {loading && <TableRowSkeleton rows={5} columns={7} />}
                                {!loading && displayedTenants.map((tenant) => (
                                    <tr
                                        key={tenant.id}
                                        onClick={() => setDetailTenant(tenant)}
                                        className={`hover:bg-blue-50/50 cursor-pointer transition-colors group
                                            ${selectedItems.includes(tenant.id) ? 'bg-blue-50' : ''}`}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                checked={selectedItems.includes(tenant.id)}
                                                onChange={() => onSelectItem(tenant.id)}
                                                className="h-4 w-4 text-blue-600 border-gray-300 
                                                    rounded focus:ring-blue-500"
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <User className="h-5 w-5 text-gray-400 mr-2 flex-shrink-0 group-hover:text-blue-600 transition-colors" />
                                                <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors break-words" style={{ maxWidth: '150px' }}>
                                                    {tenant.name}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 break-words" style={{ maxWidth: '200px' }}>{tenant.email}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{tenant.phone || '-'}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 break-words" style={{ maxWidth: '180px' }}>
                                                {tenant.emergency_contact || '-'}
                                            </div>
                                            {tenant.emergency_phone && (
                                                <div className="text-xs text-gray-500 break-words">
                                                    {tenant.emergency_phone}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {tenant.invitation_status === 'accepted' ? (
                                                <span className="px-2 py-1 inline-flex text-xs 
                                                    leading-5 font-semibold rounded-full bg-green-100 
                                                    text-green-800">
                                                    Active
                                                </span>
                                            ) : tenant.invitation_status === 'sent' ? (
                                                <span className="px-2 py-1 inline-flex text-xs 
                                                    leading-5 font-semibold rounded-full bg-yellow-100 
                                                    text-yellow-800">
                                                    Invited
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 inline-flex text-xs 
                                                    leading-5 font-semibold rounded-full bg-gray-100 
                                                    text-gray-800">
                                                    Pending
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right 
                                            text-sm font-medium" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-end space-x-2">
                                                <button
                                                    onClick={() => setComplianceTenant(tenant)}
                                                    className="text-emerald-600 hover:text-emerald-800 p-1"
                                                    title="Compliance Profile"
                                                >
                                                    <ShieldCheck className="h-5 w-5" />
                                                </button>
                                                {tenant.status !== 'past' && (
                                                    <button
                                                        onClick={() => handleArchive(tenant.id)}
                                                        className="text-gray-400 hover:text-gray-600 p-1"
                                                        title="Archive Tenant"
                                                    >
                                                        <Archive className="h-5 w-5" />
                                                    </button>
                                                )}
                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onEdit(tenant)}
                                                        className={`${isReadOnly
                                                            ? 'text-gray-400 cursor-not-allowed'
                                                            : 'text-blue-600 hover:text-blue-900'
                                                            }`}
                                                        title={!isReadOnly ? "Edit" : undefined}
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
                                                        onClick={() => !isReadOnly && onDelete(tenant.id)}
                                                        className={`${isReadOnly
                                                            ? 'text-gray-400 cursor-not-allowed'
                                                            : 'text-red-600 hover:text-red-900'
                                                            }`}
                                                        title={!isReadOnly ? "Delete" : undefined}
                                                    >
                                                        <Trash2 className="h-5 w-5" />
                                                    </button>
                                                </Tooltip>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}
            </div>

            {/* Tenant Compliance Profile Modal */}
            {complianceTenant && (
                <TenantComplianceModal
                    tenant={complianceTenant}
                    isOpen={!!complianceTenant}
                    onClose={() => setComplianceTenant(null)}
                    onRefreshParent={onRefresh}
                />
            )}

            {/* Tenant Detail Modal */}
            <TenantDetailModal
                isOpen={!!detailTenant}
                onClose={() => setDetailTenant(null)}
                tenant={detailTenant}
                onEdit={onEdit}
                onArchive={handleArchive}
                onViewCompliance={(t) => setComplianceTenant(t)}
                isReadOnly={isReadOnly}
            />
        </div>
    )
}

export default TenantsTable
