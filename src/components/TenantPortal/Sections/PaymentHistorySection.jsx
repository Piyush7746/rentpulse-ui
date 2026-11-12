import React from 'react'
import { CreditCard, Calendar, DollarSign } from 'lucide-react'

const PaymentHistorySection = ({
    payments,
    onPayRentClick,
    formatDate,
    getStatusColor
}) => {
    const formatRentMonth = (dateString) => {
        if (!dateString) return 'N/A'
        const date = new Date(dateString)
        // Use UTC to avoid timezone shifts converting the 1st to prev month's 31st
        return date.toLocaleString('default', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    }

    const formatType = (type) => {
        if (!type) return 'Rent'
        return type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')
    }

    return (
        <div className="glass-card rounded-2xl p-6 premium-card">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                    <span className="p-2 bg-primary-gradient rounded-lg text-white">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 1.343-3 3s1.343 3 3 3 3-1.343 3-3-1.343-3-3-3zM12 2a10 10 0 100 20 10 10 0 000-20z" />
                        </svg>
                    </span>
                    Payment History
                </h3>
                {payments.length > 0 && (
                    <button
                        onClick={onPayRentClick}
                        className="px-4 py-2 bg-primary-gradient text-white rounded-xl font-bold hover:brightness-110 transition-all premium-card flex items-center gap-2"
                    >
                        <CreditCard className="h-5 w-5" />
                        <span className="hidden sm:inline">Make Payment</span>
                    </button>
                )}
            </div>
            {payments.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <p className="text-gray-500">No payment records found.</p>
                </div>
            ) : (
                <>
                    {/* Mobile View - Cards */}
                    <div className="md:hidden space-y-4">
                        {payments.map((payment) => (
                            <div
                                key={payment.id}
                                className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h4 className="font-bold text-gray-900 text-lg">
                                                {formatRentMonth(payment.due_date)}
                                            </h4>
                                            <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full font-bold uppercase">
                                                {formatType(payment.type)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                                            <Calendar className="h-3 w-3" />
                                            Due: {formatDate(payment.due_date)}
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider 
                                        ${getStatusColor(payment.status)}`}>
                                        {payment.status}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="h-5 w-5 text-gray-400" />
                                        <span className="text-2xl font-bold text-gray-900">
                                            ${payment.amount}
                                        </span>
                                    </div>
                                    {payment.paid_date && (
                                        <div className="text-xs text-gray-500">
                                            Paid: {formatDate(payment.paid_date)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop View - Table */}
                    <div className="hidden md:block overflow-x-auto -mx-6 px-6">
                        <table className="min-w-full">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="px-4 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Month</th>
                                    <th className="px-4 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Category</th>
                                    <th className="px-4 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Due Date</th>
                                    <th className="px-4 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                                    <th className="px-4 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                    <th className="px-4 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Paid Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {payments.map((payment) => (
                                    <tr key={payment.id} className="group hover:bg-gray-50/50 transition-colors">
                                        <td className="px-4 py-5 whitespace-nowrap text-sm text-gray-900 font-semibold">
                                            {formatRentMonth(payment.due_date)}
                                        </td>
                                        <td className="px-4 py-5 whitespace-nowrap text-sm text-gray-500">
                                            {formatType(payment.type)}
                                        </td>
                                        <td className="px-4 py-5 whitespace-nowrap text-sm text-gray-600 font-medium">
                                            {formatDate(payment.due_date)}
                                        </td>
                                        <td className="px-4 py-5 whitespace-nowrap text-sm font-bold text-gray-900">
                                            ${payment.amount}
                                        </td>
                                        <td className="px-4 py-5 whitespace-nowrap">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider 
                                                ${getStatusColor(payment.status)}`}>
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-5 whitespace-nowrap text-sm text-gray-500">
                                            {payment.paid_date ? formatDate(payment.paid_date) : (
                                                <span className="text-gray-300 italic text-xs">Waiting for payment</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    )
}

export default PaymentHistorySection
