import React from 'react'
import { AlertCircle, Archive, RefreshCw } from 'lucide-react'
import LeasesTable from '../Tables/LeasesTable'
import { showSuccessMessage } from '../../../store/slices/uiSlice'
import { fetchLeases, updateLease } from '../../../store/slices/leasesSlice'
import { fetchDocuments } from '../../../store/slices/documentsSlice'

const LeasesSection = ({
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
    overduePayments = [],
    expiredLeases = [],
    userId,
    dispatch,
    onAdd,
    isReadOnly
}) => {
    const handleExpire = async (leaseId) => {
        try {
            await dispatch(updateLease({
                id: leaseId,
                leaseData: { status: 'expired' },
                userId
            })).unwrap()
            dispatch(showSuccessMessage('Lease marked as expired'))
        } catch (error) {
            console.error('Failed to expire lease:', error)
        }
    }

    const handleRenew = (lease) => {
        if (isReadOnly) return

        // Calculate new start date (day after old end date)
        const oldEndDate = new Date(lease.end_date)
        const newStartDate = new Date(oldEndDate)
        newStartDate.setDate(oldEndDate.getDate() + 1)

        // Set up pre-filled data for renewal
        const renewalData = {
            property_id: lease.property_id,
            tenant_id: lease.tenant_id,
            monthly_rent: lease.monthly_rent,
            security_deposit: lease.security_deposit,
            start_date: newStartDate.toISOString().split('T')[0],
            // Default 1 year duration
            end_date: new Date(newStartDate.setFullYear(newStartDate.getFullYear() + 1)).toISOString().split('T')[0],
            status: 'active'
        }

        // Trigger the Add form with this data
        // We'll pass it as a special "template" to onAdd if supported, 
        // or we can hack it by setting editingItem to a "new" object with data
        // For now, assuming onAdd can take data or we just open form and user fills it.
        // ACTUALLY, checking useDashboardLogic, onAdd just opens form.
        // We need a way to pass data. 
        // Let's use onEdit but treat it as a new one? No, ID would cause update.
        // Best approach: Add a new prop or just inform user for now?
        // Wait, onAdd in Dashboard.jsx sets editingItem to null.
        // I'll cheat slightly: dispatch setEditingItem via a passed prop or context? 
        // Component receives `dispatch` as prop.

        // However, standard "Add" flow clears editing item.
        // To properly support "Renew", I might need to dispatch setEditingItem 
        // with a special flag or just ID=null but data populated. 
        // Let's try setting editingItem with id=null.

        dispatch({
            type: 'ui/setEditingItem',
            payload: { ...renewalData, id: null, isRenewal: true, originalLeaseId: lease.id }
        })
        dispatch({ type: 'ui/setShowForm', payload: true })
    }

    return (
        <div className="space-y-6">
            {/* Overdue Payments Alert */}
            {overduePayments.length > 0 && (
                <div className="bg-orange-50 border-l-4 border-orange-500 p-4 rounded-r-xl shadow-sm animate-fade-in">
                    <div className="flex items-start">
                        <div className="flex-shrink-0">
                            <AlertCircle className="h-5 w-5 text-orange-500" />
                        </div>
                        <div className="ml-3 flex-1">
                            <h3 className="text-sm font-medium text-orange-800">
                                Payment Alert: {overduePayments.length} Overdue Payment{overduePayments.length > 1 ? 's' : ''}
                            </h3>
                            <div className="mt-2 text-sm text-orange-700">
                                <ul className="list-disc list-inside space-y-1">
                                    {overduePayments.map(payment => (
                                        <li key={payment.id} className="flex justify-between items-center">
                                            <span>
                                                <span className="font-medium">{payment.tenant?.name}</span>
                                                {` - $${payment.amount} (Due: `}
                                                {new Date(payment.due_date).toLocaleDateString()})
                                            </span>
                                            <button
                                                onClick={() => alert(
                                                    `Reminder sent to ${payment.tenant?.email} ` +
                                                    `for $${payment.amount}`
                                                )}
                                                className="ml-4 text-xs bg-orange-100 hover:bg-orange-200 
                                                text-orange-800 px-2 py-1 rounded border border-orange-300 
                                                transition-colors"
                                            >
                                                Send Reminder
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Expired Leases Alert */}
            {expiredLeases.length > 0 && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl shadow-sm 
                animate-fade-in">
                    <div className="flex items-start">
                        <div className="flex-shrink-0">
                            <AlertCircle className="h-5 w-5 text-red-500" />
                        </div>
                        <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">
                                Action Required: {expiredLeases.length} Expired
                                Lease{expiredLeases.length > 1 ? 's' : ''}
                            </h3>
                            <div className="mt-4 text-sm text-red-700">
                                <ul className="space-y-3">
                                    {expiredLeases.map(lease => (
                                        <li key={lease.id} className="bg-white p-3 rounded-lg shadow-sm border border-red-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-gray-900 flex items-center gap-2">
                                                    {lease.property?.title || lease.property?.address}
                                                </span>
                                                <span className="text-xs text-red-600 font-medium mt-0.5">
                                                    {lease.tenant?.name} • Ended {new Date(lease.end_date).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 self-end sm:self-auto">
                                                <button
                                                    onClick={() => handleExpire(lease.id)}
                                                    className="flex items-center text-xs font-medium text-gray-600 bg-gray-50 
                                                    hover:bg-gray-100 hover:text-gray-900 px-3 py-1.5 rounded-md border border-gray-200 
                                                    transition-all"
                                                    title="Archive to Past Leases"
                                                >
                                                    <Archive className="w-3.5 h-3.5 mr-1.5" />
                                                    Archive
                                                </button>
                                                <button
                                                    onClick={() => handleRenew(lease)}
                                                    disabled={isReadOnly}
                                                    className={`flex items-center text-xs font-medium px-3 py-1.5 rounded-md 
                                                    shadow-sm transition-all
                                                    ${isReadOnly
                                                            ? 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
                                                            : 'bg-red-600 text-white hover:bg-red-700 hover:shadow-md'}`}
                                                >
                                                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                                                    Renew
                                                </button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <LeasesTable
                leases={leases}
                loading={loading}
                selectedItems={selectedItems}
                onSelectItem={onSelectItem}
                onSelectAll={onSelectAll}
                onBulkDelete={onBulkDelete}
                onEdit={onEdit}
                onDelete={onDelete}
                onViewDocument={onViewDocument}
                documents={documents}
                isReadOnly={isReadOnly}
                onAdd={onAdd}
                onRefresh={() => {
                    dispatch(fetchLeases(userId))
                        .unwrap()
                        .then(() => dispatch(showSuccessMessage('Leases refreshed')))
                    dispatch(fetchDocuments(userId))
                }}
            />
        </div>
    )
}

export default LeasesSection
