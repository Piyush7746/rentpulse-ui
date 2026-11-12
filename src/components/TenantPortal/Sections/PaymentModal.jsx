import React, { useState } from 'react'
import { X, CreditCard, Calendar, DollarSign, Tag } from 'lucide-react'

const PaymentModal = ({ isOpen, onClose, payments, onPay, onCancelPayment, processingPayment, activeLeases = [] }) => {
    const currentMonth = new Date().toISOString().slice(0, 7) // YYYY-MM format

    // Find payment for current month or first unpaid payment
    const defaultPayment = payments.find(p =>
        p.due_date?.startsWith(currentMonth) && p.status !== 'paid' && (p.type === 'rent' || !p.type)
    ) || payments.find(p => p.status !== 'paid') || payments[0]

    const [selectedPaymentId, setSelectedPaymentId] = useState(defaultPayment?.id || 'adhoc')
    const [adhocData, setAdhocData] = useState({
        amount: '',
        type: 'electricity',
        lease_id: activeLeases[0]?.id || '',
        due_date: new Date().toISOString().split('T')[0]
    })

    if (!isOpen) return null

    const isAdhoc = selectedPaymentId === 'adhoc'
    const selectedPayment = isAdhoc ? null : payments.find(p => p.id === selectedPaymentId)

    const formatMonthYear = (dateString, type) => {
        const typeDisplay = type ? type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ') : 'Rent'
        if (!dateString) return typeDisplay
        const date = new Date(dateString)
        const monthYear = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        return `${typeDisplay} (${monthYear})`
    }

    const handlePay = () => {
        if (isAdhoc) {
            if (!adhocData.amount || !adhocData.lease_id) return
            onPay({ isAdhoc: true, ...adhocData })
        } else if (selectedPayment) {
            onPay(selectedPayment)
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="glass-card rounded-2xl max-w-md w-full p-6 premium-card animate-fade-in shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                        <CreditCard className="h-6 w-6 text-primary-600" />
                        Make Payment
                    </h3>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X className="h-5 w-5 text-gray-500" />
                    </button>
                </div>

                {/* Item Selection */}
                <div className="mb-6">
                    <label className="block text-sm font-bold text-gray-700 mb-2">
                        Select Item to Pay
                    </label>
                    <select
                        value={selectedPaymentId || ''}
                        onChange={(e) => setSelectedPaymentId(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white"
                    >
                        <option value="adhoc">✨ Pay Other Bill (Electric, Internet, etc.)</option>
                        {payments.map((payment) => (
                            <option key={payment.id} value={payment.id}>
                                {formatMonthYear(payment.due_date, payment.type)} - ${payment.amount}
                                {payment.status === 'paid' ? ' (Paid)' : ''}
                                {payment.status === 'overdue' ? ' (Overdue)' : ''}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Ad-hoc Form */}
                {isAdhoc && (
                    <div className="space-y-4 mb-6 animate-slide-up">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Category</label>
                                <div className="relative">
                                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <select
                                        value={adhocData.type}
                                        onChange={(e) => setAdhocData({ ...adhocData, type: e.target.value })}
                                        className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white text-sm"
                                    >
                                        <option value="electricity">Electricity</option>
                                        <option value="water">Water</option>
                                        <option value="gas">Gas</option>
                                        <option value="internet">Internet</option>
                                        <option value="maintenance">Maintenance</option>
                                        <option value="taxes">Taxes/Insurance</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Amount ($)</label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        value={adhocData.amount}
                                        onChange={(e) => setAdhocData({ ...adhocData, amount: e.target.value })}
                                        className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm font-bold"
                                    />
                                </div>
                            </div>
                        </div>

                        {activeLeases.length > 1 && (
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Property</label>
                                <select
                                    value={adhocData.lease_id}
                                    onChange={(e) => setAdhocData({ ...adhocData, lease_id: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-white text-sm"
                                >
                                    {activeLeases.map(lease => (
                                        <option key={lease.id} value={lease.id}>
                                            {lease.property?.title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5 ml-1">Month / Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="date"
                                    value={adhocData.due_date}
                                    onChange={(e) => setAdhocData({ ...adhocData, due_date: e.target.value })}
                                    className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Existing Payment Details */}
                {selectedPayment && (
                    <div className="bg-gray-50 rounded-xl p-4 mb-6 border border-gray-100">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gray-600">Category</span>
                            <span className="text-sm font-bold text-gray-900 capitalize">
                                {selectedPayment.type?.replace('_', ' ') || 'Rent'}
                            </span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gray-600">Amount</span>
                            <span className="text-2xl font-bold text-gray-900">
                                ${selectedPayment.amount}
                            </span>
                        </div>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-gray-600">Due Date</span>
                            <span className="text-sm font-medium text-gray-900">
                                {new Date(selectedPayment.due_date).toLocaleDateString()}
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Status</span>
                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${selectedPayment.status === 'paid' ? 'bg-green-100 text-green-800 border border-green-200' :
                                selectedPayment.status === 'overdue' ? 'bg-red-100 text-red-800 border border-red-200' :
                                    'bg-gray-100 text-gray-800 border border-gray-200'
                                }`}>
                                {selectedPayment.status}
                            </span>
                        </div>

                        {selectedPayment.status === 'pending' && (
                            <div className="mt-4 pt-4 border-t border-gray-200 flex justify-end">
                                <button
                                    onClick={() => {
                                        const desc = `${selectedPayment.type || 'rent'} payment of $${selectedPayment.amount}`
                                        onCancelPayment(selectedPayment.id, desc)
                                        onClose()
                                    }}
                                    className="text-xs font-bold text-red-600 hover:text-red-700 transition-colors uppercase tracking-wider"
                                >
                                    Cancel Payment
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 mt-8">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-all text-sm order-2 sm:order-1"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handlePay}
                        disabled={(isAdhoc && !adhocData.amount) || (!isAdhoc && !selectedPayment) || processingPayment}
                        className="flex-1 px-4 py-3 bg-primary-gradient text-white rounded-xl font-bold hover:brightness-110 transition-all disabled:opacity-50 flex items-center justify-center gap-2 premium-card shadow-lg shadow-primary-500/20 text-sm order-1 sm:order-2"
                    >
                        {processingPayment ? (
                            <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                        ) : (
                            <>
                                <CreditCard className="h-5 w-5" />
                                Pay with Stripe
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    )
}

export default PaymentModal
