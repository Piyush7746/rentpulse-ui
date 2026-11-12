import React, { useState } from 'react'
import PaymentsTable from '../Tables/PaymentsTable'
import PropertyPaymentSummary from '../PropertyPaymentSummary'
import { showSuccessMessage, showErrorMessage } from '../../../store/slices/uiSlice'
import { fetchPayments } from '../../../store/slices/paymentsSlice'
import { paymentsService } from '../../../backend/services/payments'
import Modal from '../../Common/Modal'
import Button from '../../Common/Button'
import MonthPicker from '../../Common/MonthPicker'
import { Download } from 'lucide-react'

const PaymentsSection = ({
    payments,
    loading,
    selectedItems,
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onEdit,
    onDelete,
    onMarkPaid,
    userId,
    dispatch,
    isReadOnly,
    pagination,
    onPageChange,
    onSort,
    tenants = [],
    properties = [],
    leases = [],
    filters = {},
    onFilterChange
}) => {
    const [exporting, setExporting] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);
    const [exportFilters, setExportFilters] = useState({
        propertyId: '',
        tenantId: '',
        month: ''
    });

    // Determine active properties and tenants from active leases
    const activeLeases = leases.filter(l => l.status === 'active');
    const activeProperties = Array.from(
        new Map(activeLeases.map(l => [
            l.property?.id || l.property_id, 
            l.property || properties.find(p => p.id === l.property_id)
        ])).values()
    ).filter(Boolean);
    const activeTenants = tenants.filter(t => t.status === 'active');

    const handleExportClick = () => {
        setExportFilters({
            propertyId: filters.propertyId || '',
            tenantId: filters.tenantId || '',
            month: filters.month || ''
        });
        setShowExportModal(true);
    };

    const confirmExport = async () => {
        try {
            setExporting(true);
            // Fetch all payments (high limit)
            const res = await paymentsService.fetchPayments({ 
                userId, 
                limit: 99999, 
                searchTerm: '', // export doesn't use search term
                tenantId: exportFilters.tenantId, 
                propertyId: exportFilters.propertyId,
                month: exportFilters.month
            });
            const allPayments = res.items || res.data || [];

            if (allPayments.length === 0) {
                dispatch(showErrorMessage('No payments to export'));
                return;
            }

            // Generate CSV
            let csvContent = "Property,Tenant,Amount,Type,Status,Due Date,Paid Date,Notes\n";
            
            allPayments.forEach(p => {
                const prop = p.lease?.property?.title || p.lease?.property?.address || '';
                const tenant = p.tenant?.name || '';
                const amount = p.amount || 0;
                const type = p.type || 'rent';
                const status = p.status || '';
                const dueDate = p.due_date ? new Date(p.due_date).toLocaleDateString() : '';
                const paidDate = p.paid_date ? new Date(p.paid_date).toLocaleDateString() : '';
                const notes = p.notes || '';
                
                // Escape quotes and commas
                const row = [prop, tenant, amount, type, status, dueDate, paidDate, notes]
                    .map(val => `"${String(val).replace(/"/g, '""')}"`)
                    .join(',');
                csvContent += row + "\n";
            });

            // Trigger download
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.setAttribute("href", url);
            link.setAttribute("download", `payments_export_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            dispatch(showSuccessMessage('Exported successfully!'));
            setShowExportModal(false);
        } catch (error) {
            console.error('Export failed:', error);
            dispatch(showErrorMessage('Failed to export payments'));
        } finally {
            setExporting(false);
        }
    };

    const handleResendReceipt = async (paymentId) => {
        try {
            await paymentsService.resendReceipt(paymentId);
            dispatch(showSuccessMessage('Receipt sent to tenant successfully!'));
        } catch (error) {
            console.error('Failed to resend receipt:', error);
            dispatch(showErrorMessage(error.message || 'Failed to send receipt'));
        }
    };

    return (
        <>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Tenant</label>
                <select
                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2.5 border bg-white"
                    value={filters.tenantId || ''}
                    onChange={(e) => onFilterChange({ tenantId: e.target.value })}
                >
                    <option value="">All Tenants</option>
                    {tenants.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Property</label>
                <select
                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2.5 border bg-white"
                    value={filters.propertyId || ''}
                    onChange={(e) => onFilterChange({ propertyId: e.target.value })}
                >
                    <option value="">All Properties</option>
                    {properties.map(p => (
                        <option key={p.id} value={p.id}>{p.title || p.street_address}</option>
                    ))}
                </select>
            </div>
            <div>
                <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium text-gray-700">Filter by Month</label>
                    {filters.month && (
                        <button
                            type="button"
                            onClick={() => onFilterChange({ month: '' })}
                            className="text-xs text-primary-600 hover:text-primary-800 font-semibold transition-colors"
                        >
                            Clear Month
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex-1">
                        <MonthPicker
                            value={filters.month || ''}
                            onChange={(val) => onFilterChange({ month: val })}
                            placeholder="All Months"
                            ariaLabel="Filter by Month"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            const now = new Date();
                            const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
                            onFilterChange({ month: currentMonth });
                        }}
                        className={`h-[42px] px-3.5 text-xs font-semibold rounded-lg whitespace-nowrap border transition-all duration-150 ${
                            filters.month === `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`
                                ? 'bg-primary-50 text-primary-700 border-primary-300 shadow-xs'
                                : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-300 hover:border-gray-400 shadow-xs'
                        }`}
                        title="Filter by Current Month"
                    >
                        This Month
                    </button>
                </div>
            </div>
        </div>

        {(filters.tenantId || filters.propertyId || filters.month) && (
            <div className="flex items-center justify-between mb-6 px-3.5 py-2 bg-blue-50/70 border border-blue-100 rounded-lg text-sm text-blue-800">
                <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-xs uppercase tracking-wider text-blue-900">Active Filters:</span>
                    {filters.tenantId && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white border border-blue-200 text-blue-700 shadow-sm">
                            Tenant: {tenants.find(t => t.id === filters.tenantId)?.name || 'Selected'}
                            <button
                                type="button"
                                onClick={() => onFilterChange({ tenantId: '' })}
                                className="ml-1 text-gray-400 hover:text-red-500"
                                title="Remove tenant filter"
                            >
                                ×
                            </button>
                        </span>
                    )}
                    {filters.propertyId && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white border border-blue-200 text-blue-700 shadow-sm">
                            Property: {properties.find(p => p.id === filters.propertyId)?.title || properties.find(p => p.id === filters.propertyId)?.street_address || 'Selected'}
                            <button
                                type="button"
                                onClick={() => onFilterChange({ propertyId: '' })}
                                className="ml-1 text-gray-400 hover:text-red-500"
                                title="Remove property filter"
                            >
                                ×
                            </button>
                        </span>
                    )}
                    {filters.month && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-white border border-blue-200 text-blue-700 shadow-sm">
                            Month: {(() => {
                                const [y, m] = filters.month.split('-');
                                const d = new Date(Date.UTC(parseInt(y, 10), parseInt(m, 10) - 1, 1));
                                return d.toLocaleString('default', { month: 'long', year: 'numeric', timeZone: 'UTC' });
                            })()}
                            <button
                                type="button"
                                onClick={() => onFilterChange({ month: '' })}
                                className="ml-1 text-gray-400 hover:text-red-500"
                                title="Remove month filter"
                            >
                                ×
                            </button>
                        </span>
                    )}
                </div>
                <button
                    type="button"
                    onClick={() => onFilterChange({ tenantId: '', propertyId: '', month: '' })}
                    className="text-xs text-blue-600 hover:text-blue-900 font-semibold underline ml-2 whitespace-nowrap"
                >
                    Reset All
                </button>
            </div>
        )}

        <PropertyPaymentSummary
            propertyBreakdown={pagination?.propertyBreakdown || []}
            totalPaidAmount={pagination?.totalPaidAmount || 0}
        />
        <PaymentsTable
            payments={payments || []}
            pagination={pagination}
            onPageChange={onPageChange}
            onSort={onSort}
            loading={loading}
            selectedItems={selectedItems}
            onSelectItem={onSelectItem}
            onSelectAll={onSelectAll}
            onBulkDelete={onBulkDelete}
            onEdit={onEdit}
            onDelete={onDelete}
            onMarkPaid={onMarkPaid}
            onResendReceipt={handleResendReceipt}
            isReadOnly={isReadOnly}
            onExport={handleExportClick}
            exporting={exporting}
            onRefresh={() => {
                dispatch(fetchPayments({
                    userId,
                    tenantId: filters.tenantId,
                    propertyId: filters.propertyId,
                    month: filters.month
                }))
                    .unwrap()
                    .then(() => {
                        dispatch(showSuccessMessage('Payments refreshed'))
                    })
            }}
        />

        {showExportModal && (
            <Modal
                isOpen={showExportModal}
                onClose={() => setShowExportModal(false)}
                title="Export Payments"
                maxWidth="max-w-md"
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setShowExportModal(false)} disabled={exporting}>
                            Cancel
                        </Button>
                        <Button onClick={confirmExport} isLoading={exporting}>
                            <Download className="h-4 w-4 mr-2" />
                            {exporting ? 'Exporting...' : 'Export to Excel'}
                        </Button>
                    </>
                }
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-500 mb-4">
                        Select which payments you want to export. Leave blank to export all payments.
                    </p>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Property</label>
                        <select
                            className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2.5 border"
                            value={exportFilters.propertyId}
                            onChange={(e) => setExportFilters(prev => ({ ...prev, propertyId: e.target.value, tenantId: '' }))}
                        >
                            <option value="">All Properties</option>
                            {activeProperties.map(p => (
                                <option key={p.id} value={p.id}>{p.title || p.street_address}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Tenant</label>
                        <select
                            className={`block w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2.5 border ${exportFilters.propertyId ? '' : 'bg-slate-50'}`}
                            value={exportFilters.tenantId}
                            onChange={(e) => setExportFilters(prev => ({ ...prev, tenantId: e.target.value }))}
                            disabled={!exportFilters.propertyId}
                        >
                            <option value="">{exportFilters.propertyId ? 'Select a tenant' : 'Select a property first'}</option>
                            {activeLeases
                                .filter(l => l.property?.id === exportFilters.propertyId || l.property_id === exportFilters.propertyId)
                                .map(lease => {
                                    const tenant = lease.tenant || tenants.find(t => t.id === lease.tenant_id);
                                    return tenant ? (
                                        <option key={tenant.id} value={tenant.id}>{tenant.name}</option>
                                    ) : null;
                                })}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Filter by Month (Optional)</label>
                        <MonthPicker
                            value={exportFilters.month || ''}
                            onChange={(val) => setExportFilters(prev => ({ ...prev, month: val }))}
                            placeholder="All Months (Entire Lease)"
                            ariaLabel="Export Month Filter"
                        />
                    </div>
                </div>
            </Modal>
        )}
    </>
    )
}

export default PaymentsSection
