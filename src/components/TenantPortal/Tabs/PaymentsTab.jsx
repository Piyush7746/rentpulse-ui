import React, { useState } from 'react'
import { Search, Filter, Calendar, DollarSign, CreditCard } from 'lucide-react'

const PaymentsTab = ({ payments, onPayRentClick, formatDate, getStatusColor }) => {
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [typeFilter, setTypeFilter] = useState('all')

    const formatType = (type) => {
        if (!type) return 'Rent'
        return type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')
    }

    const formatRentMonth = (dateString) => {
        if (!dateString) return 'N/A'
        const date = new Date(dateString)
        return date.toLocaleString('default', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    }

    const filteredPayments = payments.filter(p => {
        const matchesSearch =
            formatRentMonth(p.due_date).toLowerCase().includes(searchTerm.toLowerCase()) ||
            formatType(p.type).toLowerCase().includes(searchTerm.toLowerCase())
        const matchesStatus = statusFilter === 'all' || p.status === statusFilter
        const matchesType = typeFilter === 'all' || (p.type || 'rent') === typeFilter
        return matchesSearch && matchesStatus && matchesType
    })

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-900">Payment History</h2>
                <button
                    onClick={onPayRentClick}
                    className="px-4 py-2.5 bg-primary-gradient text-white rounded-xl font-bold hover:brightness-110 transition-all premium-card flex items-center justify-center gap-2"
                >
                    <CreditCard className="h-5 w-5" />
                    Make Payment
                </button>
            </div>

            {/* Filters & Search */}
            <div className="glass-card rounded-2xl p-4 premium-card grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search by month or type..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm"
                >
                    <option value="all">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                </select>
                <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm"
                >
                    <option value="all">All Categories</option>
                    <option value="rent">Rent</option>
                    <option value="electricity">Electricity</option>
                    <option value="water">Water</option>
                    <option value="internet">Internet</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="other">Other</option>
                </select>
            </div>

            {filteredPayments.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                    <p className="text-gray-500">No payment records found matching your filters.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Mobile View */}
                    <div className="md:hidden space-y-4">
                        {filteredPayments.map((payment) => (
                            <div
                                key={payment.id}
                                className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h4 className="font-bold text-gray-900 text-lg">
                                                {formatRentMonth(payment.due_date)}
                                            </h4>
                                            <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full font-bold uppercase">
                                                {formatType(payment.type)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 flex items-center gap-1.5">
                                            <Calendar className="h-3.5 w-3.5" />
                                            Due: {formatDate(payment.due_date)}
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider 
                    ${getStatusColor(payment.status)}`}>
                                        {payment.status}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="h-5 w-5 text-gray-400" />
                                        <span className="text-2xl font-bold text-gray-900">${payment.amount}</span>
                                    </div>
                                    {payment.paid_date && (
                                        <div className="text-xs text-gray-500 italic">
                                            Paid on {formatDate(payment.paid_date)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop View */}
                    <div className="hidden md:block glass-card rounded-2xl overflow-hidden premium-card">
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead className="bg-gray-50/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Month</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Due Date</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Paid Date</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-50">
                                {filteredPayments.map((payment) => (
                                    <tr key={payment.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-900 font-semibold">
                                            {formatRentMonth(payment.due_date)}
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-500">
                                            {formatType(payment.type)}
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-600 font-medium">
                                            {formatDate(payment.due_date)}
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-sm font-bold text-gray-900">
                                            ${payment.amount}
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider 
                        ${getStatusColor(payment.status)}`}>
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-500">
                                            {payment.paid_date ? formatDate(payment.paid_date) : (
                                                <span className="text-gray-300 italic text-xs">Pending</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}

export default PaymentsTab
