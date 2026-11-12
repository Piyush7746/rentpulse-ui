import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Plus, Search, CreditCard, User, Home, DollarSign, Edit, Trash2, RefreshCw, Calendar, ChevronUp, ChevronDown, Download, Mail } from 'lucide-react'
import { setSearchTerm, setEditingItem, setShowForm } from '../../../store/slices/uiSlice'
import Pagination from '../../Common/Pagination'
import TableRowSkeleton from '../../Common/TableRowSkeleton'
import Tooltip from '../../Common/Tooltip'
import PaymentDetailModal from '../../Payments/PaymentDetailModal'

const PaymentsTable = ({
    payments = [],
    loading,
    selectedItems = [],
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onEdit,
    onDelete,
    onMarkPaid,
    onRefresh,
    onResendReceipt,
    isReadOnly,
    onExport,
    exporting,
    pagination = { currentPage: 1, totalPages: 1, totalItems: 0, itemsPerPage: 20 },
    onPageChange,
    onSort
}) => {
    const dispatch = useDispatch()
    const searchTerm = useSelector(state => state.ui.searchTerm)
    const { sortBy, sortOrder } = useSelector(state => state.payments)
    const [detailPayment, setDetailPayment] = useState(null)

    const formatRentMonth = (dateString) => {
        if (!dateString) return 'N/A';
        // Use UTC to avoid timezone shifts converting the 1st to prev month's 31st
        const date = new Date(dateString);
        return date.toLocaleString('default', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    };

    const renderSortIcon = (field) => {
        if (sortBy !== field) return null
        return sortOrder === 'asc' ? <ChevronUp className="ml-1 h-3 w-3" /> : <ChevronDown className="ml-1 h-3 w-3" />
    }

    return (
        <div className="bg-white rounded-xl shadow-md">
            <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex flex-col space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl font-bold text-gray-900 whitespace-nowrap">Payments</h2>
                            <div className="px-3 py-1 bg-green-50 rounded-full border border-green-100">
                                <span className="text-sm font-semibold text-green-700">
                                    Total Received: ${pagination.totalPaidAmount?.toLocaleString() || '0'}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                            <button
                                onClick={onExport}
                                disabled={exporting || loading}
                                className={`inline-flex items-center justify-center p-2 sm:px-4 sm:py-2 
                                    bg-white border border-gray-300 text-gray-700 
                                    hover:bg-gray-50 transition-all rounded-lg
                                    ${(exporting || loading) ? 'opacity-50 cursor-not-allowed' : ''}`}
                                title="Export to Excel (CSV)"
                            >
                                <Download className={`h-4 w-4 sm:mr-2 ${exporting ? 'animate-bounce' : ''}`} />
                                <span className="hidden sm:inline">{exporting ? 'Exporting...' : 'Export'}</span>
                            </button>

                            <button
                                onClick={onRefresh}
                                className="p-2 bg-white border border-gray-300 rounded-lg 
                                    hover:bg-gray-50 text-gray-700 transition-colors"
                                title="Refresh"
                                aria-label="Refresh payments"
                            >
                                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                            </button>

                            <Tooltip
                                text={isReadOnly ? "Subscription ended. Upgrade to add payments." : ""}
                                disabled={!isReadOnly}
                                position="bottom"
                            >
                                <button
                                    onClick={() => {
                                        if (!isReadOnly) {
                                            dispatch(setEditingItem(null));
                                            dispatch(setShowForm(true));
                                        }
                                    }}
                                    className={`inline-flex items-center justify-center p-2 sm:px-4 sm:py-2 
                                        ${isReadOnly
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                            : 'bg-primary-gradient text-white shadow-lg shadow-green-900/20 hover:brightness-110'} 
                                        transition-all rounded-lg`}
                                    title={isReadOnly ? "Add Payment (Locked)" : "Add Payment"}
                                >
                                    <Plus className="h-4 w-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Add Payment</span>
                                </button>
                            </Tooltip>
                        </div>
                    </div>

                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 
                            h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search payments..."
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

                {payments.length === 0 && !loading ? (
                    <div className="text-center py-12">
                        <CreditCard className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            No payments found
                        </h3>
                        <p className="text-gray-500 mb-6">
                            Start tracking rent payments or adjust your search.
                        </p>
                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Upgrade to add payments." : ""}
                            disabled={!isReadOnly}
                            position="bottom"
                        >
                            <button
                                onClick={() => {
                                    if (!isReadOnly) {
                                        dispatch(setEditingItem(null));
                                        dispatch(setShowForm(true));
                                    }
                                }}
                                className={`inline-flex items-center px-4 py-2 ${isReadOnly
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                    : 'bg-primary-gradient text-white hover:brightness-110 shadow-lg shadow-green-900/20'} 
                                    rounded-lg transition-all`}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Payment
                            </button>
                        </Tooltip>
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
                                payments.map((payment) => (
                                    <div
                                        key={payment.id}
                                        onClick={() => setDetailPayment(payment)}
                                        className={`p-4 border-b border-gray-200 hover:bg-slate-50 transition-colors cursor-pointer group
                                            ${selectedItems.includes(payment.id) ? 'bg-blue-50/70' : ''}`}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center">
                                                <div onClick={(e) => e.stopPropagation()}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedItems.includes(payment.id)}
                                                        onChange={() => onSelectItem(payment.id)}
                                                        className="h-5 w-5 text-blue-600 border-gray-300 
                                                            rounded focus:ring-blue-500 mr-3"
                                                    />
                                                </div>
                                                <div className="flex items-center">
                                                    <User className="h-5 w-5 text-gray-400 mr-2 group-hover:text-blue-600 transition-colors" />
                                                    <span className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                                                        {payment.tenant?.name || 'Unknown'}
                                                    </span>
                                                </div>
                                            </div>
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full 
                                                ${payment.status === 'paid'
                                                    ? 'bg-green-100 text-green-800'
                                                    : payment.status === 'pending'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                {payment.status?.charAt(0).toUpperCase() +
                                                    payment.status?.slice(1)}
                                            </span>
                                        </div>

                                        <div className="ml-8 space-y-1 text-sm text-gray-600">
                                            <div className="flex items-center text-gray-900">
                                                <Home className="h-4 w-4 text-gray-400 mr-2" />
                                                {payment.lease?.property?.title || 'N/A'}
                                            </div>
                                            <div className="flex items-center text-gray-900">
                                                <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                                                <span className="font-medium">
                                                    {formatRentMonth(payment.due_date)}
                                                </span>
                                            </div>
                                            <div className="flex justify-between items-center pt-2">
                                                <span className="font-semibold text-gray-900">
                                                    ${payment.amount?.toLocaleString()}
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    Due: {new Date(payment.due_date).toLocaleDateString()}
                                                </span>
                                            </div>
                                            {payment.payment_date && (
                                                <div className="text-xs text-green-600 pt-1">
                                                    Paid on: {new Date(payment.payment_date).toLocaleDateString()}
                                                </div>
                                            )}
                                        </div>

                                        <div className="mt-4 flex justify-end space-x-3 ml-8 
                                            border-t border-gray-100 pt-3" onClick={(e) => e.stopPropagation()}>
                                            {payment.status !== 'paid' && (
                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to mark paid." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onMarkPaid(payment)}
                                                        className={`flex items-center text-sm font-medium transition-colors ${isReadOnly
                                                            ? 'text-gray-300 cursor-not-allowed'
                                                            : 'text-green-600 hover:text-green-900'
                                                            }`}
                                                    >
                                                        <DollarSign className="h-4 w-4 mr-1" /> Mark Paid
                                                    </button>
                                                </Tooltip>
                                            )}
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
                                                disabled={!isReadOnly}
                                                position="left"
                                            >
                                                <button
                                                    onClick={() => !isReadOnly && onEdit(payment)}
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
                                                    onClick={() => !isReadOnly && onDelete(payment.id)}
                                                    className={`flex items-center text-sm font-medium transition-colors ${isReadOnly
                                                        ? 'text-gray-300 cursor-not-allowed'
                                                        : 'text-red-600 hover:text-red-900'
                                                        }`}
                                                >
                                                    <Trash2 className="h-4 w-4 mr-1" /> Delete
                                                </button>
                                            </Tooltip>
                                            <button
                                                onClick={() => onResendReceipt && onResendReceipt(payment.id)}
                                                className="flex items-center text-sm font-medium text-purple-600 hover:text-purple-900 transition-colors"
                                                title="Resend Receipt to Tenant"
                                            >
                                                <Mail className="h-4 w-4 mr-1" /> Receipt
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Desktop View (Table) */}
                        <table className="hidden lg:table min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left w-12">
                                        <input
                                            type="checkbox"
                                            checked={(selectedItems?.length === payments?.length) &&
                                                (payments?.length > 0)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    onSelectAll(payments.map(p => p.id))
                                                } else {
                                                    onSelectAll([])
                                                }
                                            }}
                                            className="h-4 w-4 text-blue-600 border-gray-300 
                                                rounded focus:ring-blue-500"
                                        />
                                    </th>
                                    <th
                                        onClick={() => onSort('tenant')}
                                        className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="flex items-center">
                                            Tenant
                                            {renderSortIcon('tenant')}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => onSort('property')}
                                        className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="flex items-center">
                                            Property
                                            {renderSortIcon('property')}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => onSort('due_date')}
                                        className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="flex items-center">
                                            Month
                                            {renderSortIcon('due_date')}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => onSort('amount')}
                                        className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="flex items-center">
                                            Amount
                                            {renderSortIcon('amount')}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => onSort('due_date')}
                                        className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="flex items-center">
                                            Due Date
                                            {renderSortIcon('due_date')}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => onSort('status')}
                                        className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="flex items-center">
                                            Status
                                            {renderSortIcon('status')}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => onSort('payment_method')}
                                        className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="flex items-center">
                                            Method
                                            {renderSortIcon('payment_method')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {loading && <TableRowSkeleton rows={5} columns={9} />}
                                {!loading && payments.map((payment) => (
                                    <tr
                                        key={payment.id}
                                        onClick={() => setDetailPayment(payment)}
                                        className={`hover:bg-blue-50/50 cursor-pointer transition-colors group
                                            ${selectedItems.includes(payment.id) ? 'bg-blue-50' : ''}`}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                checked={selectedItems.includes(payment.id)}
                                                onChange={() => onSelectItem(payment.id)}
                                                className="h-4 w-4 text-blue-600 border-gray-300 
                                                    rounded focus:ring-blue-500"
                                            />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <User className="h-5 w-5 text-gray-400 mr-2 group-hover:text-blue-600 transition-colors" />
                                                <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
                                                    {payment.tenant?.name || 'Unknown'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <Home className="h-5 w-5 text-gray-400 mr-2" />
                                                <div className="text-sm text-gray-900">
                                                    {payment.lease?.property?.title || 'N/A'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {formatRentMonth(payment.due_date)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-semibold text-gray-900">
                                                ${payment.amount?.toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {new Date(payment.due_date).toLocaleDateString()}
                                            </div>
                                            {payment.payment_date && (
                                                <div className="text-xs text-gray-500">
                                                    Paid: {new Date(payment.payment_date).toLocaleDateString()}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 inline-flex text-xs 
                                                leading-5 font-semibold rounded-full 
                                                ${payment.status === 'paid'
                                                    ? 'bg-green-100 text-green-800'
                                                    : payment.status === 'pending'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                {payment.status?.charAt(0).toUpperCase() +
                                                    payment.status?.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900 capitalize">
                                                {payment.payment_method?.replace('_', ' ') || '-'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right 
                                            text-sm font-medium" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-end space-x-2">
                                                {payment.status !== 'paid' && (
                                                    <Tooltip
                                                        text={isReadOnly ? "Subscription ended. Upgrade to mark paid." : ""}
                                                        disabled={!isReadOnly}
                                                        position="left"
                                                    >
                                                        <button
                                                            onClick={() => !isReadOnly && onMarkPaid(payment)}
                                                            className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-green-600 hover:text-green-900'}`}
                                                            title={isReadOnly ? "Mark as Paid (Locked)" : "Mark as Paid"}
                                                        >
                                                            <DollarSign className="h-5 w-5" />
                                                        </button>
                                                    </Tooltip>
                                                )}
                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onEdit(payment)}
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
                                                        onClick={() => !isReadOnly && onDelete(payment.id)}
                                                        className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-red-600 hover:text-red-900'}`}
                                                        title={isReadOnly ? "Delete (Locked)" : "Delete"}
                                                    >
                                                        <Trash2 className="h-5 w-5" />
                                                    </button>
                                                </Tooltip>
                                                <button
                                                    onClick={() => onResendReceipt && onResendReceipt(payment.id)}
                                                    className="text-purple-600 hover:text-purple-900"
                                                    title="Resend Receipt to Tenant"
                                                >
                                                    <Mail className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )
                }
            </div >
            <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                itemsPerPage={pagination.itemsPerPage}
                onPageChange={onPageChange}
                loading={loading}
            />

            {/* Payment Detail Modal */}
            <PaymentDetailModal
                isOpen={!!detailPayment}
                onClose={() => setDetailPayment(null)}
                payment={detailPayment}
                onEdit={onEdit}
                onMarkPaid={onMarkPaid}
                onResendReceipt={onResendReceipt}
                isReadOnly={isReadOnly}
            />
        </div >
    )
}

export default PaymentsTable
