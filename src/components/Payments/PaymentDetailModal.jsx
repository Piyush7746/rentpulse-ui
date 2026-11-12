import React, { useState } from 'react';
import {
    DollarSign, Calendar, CreditCard, User, Home, Mail, Phone,
    CheckCircle2, Clock, AlertTriangle, XCircle, FileText,
    Copy, Check, Send, Edit, ArrowUpRight
} from 'lucide-react';
import Modal from '../Common/Modal';

const PaymentDetailModal = ({
    isOpen,
    onClose,
    payment,
    onEdit,
    onMarkPaid,
    onResendReceipt,
    isReadOnly
}) => {
    const [copiedId, setCopiedId] = useState(false);

    if (!payment) return null;

    const copyStripeId = (id) => {
        if (!id) return;
        navigator.clipboard.writeText(id);
        setCopiedId(true);
        setTimeout(() => setCopiedId(false), 2000);
    };

    const formatRentMonth = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleString('default', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'paid':
                return {
                    bg: 'bg-green-100 text-green-800 border-green-200',
                    icon: CheckCircle2,
                    label: 'Paid'
                };
            case 'pending':
                return {
                    bg: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                    icon: Clock,
                    label: 'Pending'
                };
            case 'overdue':
                return {
                    bg: 'bg-red-100 text-red-800 border-red-200',
                    icon: AlertTriangle,
                    label: 'Overdue'
                };
            case 'failed':
                return {
                    bg: 'bg-rose-100 text-rose-800 border-rose-200',
                    icon: XCircle,
                    label: 'Failed'
                };
            default:
                return {
                    bg: 'bg-gray-100 text-gray-800 border-gray-200',
                    icon: Clock,
                    label: status || 'Unknown'
                };
        }
    };

    const statusInfo = getStatusBadge(payment.status);
    const StatusIcon = statusInfo.icon;

    const tenantName = payment.tenant?.name || payment.tenant_name || 'Unknown Tenant';
    const tenantEmail = payment.tenant?.email || payment.tenant_email;
    const tenantPhone = payment.tenant?.phone || payment.tenant_phone;

    const propertyTitle = payment.lease?.property?.title || payment.property?.title || payment.property_title || 'N/A';
    const propertyAddress = payment.lease?.property?.address || payment.property?.address || payment.property_address;
    const unitNumber = payment.unit?.unit_number || payment.lease?.unit?.unit_number;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            maxWidth="max-w-2xl"
            title={
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-green-50 text-green-600 border border-green-100 flex-shrink-0">
                        <DollarSign className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                            Payment Details
                        </h3>
                        <p className="text-xs text-gray-500">
                            Rent for {formatRentMonth(payment.due_date)} • ID: {payment.id ? payment.id.slice(0, 8) + '...' : 'N/A'}
                        </p>
                    </div>
                </div>
            }
            footer={
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                        {payment.status === 'paid' && onResendReceipt && (
                            <button
                                type="button"
                                onClick={() => onResendReceipt(payment.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all"
                            >
                                <Send className="h-4 w-4" />
                                <span>Resend Receipt</span>
                            </button>
                        )}
                        {payment.status === 'pending' && onMarkPaid && !isReadOnly && (
                            <button
                                type="button"
                                onClick={() => {
                                    onMarkPaid(payment.id);
                                    onClose();
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-green-700 bg-green-50 hover:bg-green-100 rounded-xl transition-all"
                            >
                                <CheckCircle2 className="h-4 w-4" />
                                <span>Mark as Paid</span>
                            </button>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
                        >
                            Close
                        </button>
                        {!isReadOnly && onEdit && (
                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onEdit(payment);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-primary-gradient hover:brightness-110 shadow-md shadow-green-900/10 rounded-xl transition-all"
                            >
                                <Edit className="h-4 w-4" />
                                <span>Edit Payment</span>
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <div className="space-y-6">
                {/* Hero Amount & Status Card */}
                <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
                    <div>
                        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-1">
                            Total Payment Amount
                        </span>
                        <div className="text-3xl sm:text-4xl font-black tracking-tight text-white flex items-baseline gap-1">
                            ${payment.amount?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
                            <span className="text-sm font-normal text-slate-400">CAD</span>
                        </div>
                    </div>
                    <div className="flex flex-col sm:items-end gap-2">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${statusInfo.bg}`}>
                            <StatusIcon className="h-4 w-4" />
                            {statusInfo.label}
                        </span>
                        <span className="text-xs text-slate-300 capitalize">
                            Type: {payment.type || 'Rent'}
                        </span>
                    </div>
                </div>

                {/* Timeline Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                            <Calendar className="h-3.5 w-3.5 text-blue-500" />
                            <span>Due Date</span>
                        </div>
                        <div className="text-sm font-bold text-gray-900">
                            {payment.due_date ? new Date(payment.due_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }) : 'N/A'}
                        </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                            <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                            <span>Paid Date</span>
                        </div>
                        <div className="text-sm font-bold text-gray-900">
                            {payment.paid_date || payment.payment_date ? (
                                new Date(payment.paid_date || payment.payment_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                            ) : (
                                <span className="text-gray-400 font-normal">Not yet paid</span>
                            )}
                        </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                            <CreditCard className="h-3.5 w-3.5 text-purple-500" />
                            <span>Payment Method</span>
                        </div>
                        <div className="text-sm font-bold text-gray-900 capitalize">
                            {payment.payment_method ? payment.payment_method.replace(/_/g, ' ') : 'Standard / Bank'}
                        </div>
                    </div>
                </div>

                {/* Associated Parties: Tenant & Property */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Tenant Info */}
                    <div className="p-4 rounded-xl border border-gray-100 bg-white space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <User className="h-3.5 w-3.5 text-blue-500" />
                            <span>Tenant Details</span>
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-base font-bold text-gray-900">{tenantName}</p>
                            {tenantEmail && (
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <Mail className="h-3.5 w-3.5 text-gray-400" />
                                    <a href={`mailto:${tenantEmail}`} className="hover:underline text-blue-600">
                                        {tenantEmail}
                                    </a>
                                </div>
                            )}
                            {tenantPhone && (
                                <div className="flex items-center gap-2 text-xs text-gray-600">
                                    <Phone className="h-3.5 w-3.5 text-gray-400" />
                                    <a href={`tel:${tenantPhone}`} className="hover:underline">
                                        {tenantPhone}
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Property / Unit Info */}
                    <div className="p-4 rounded-xl border border-gray-100 bg-white space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <Home className="h-3.5 w-3.5 text-blue-500" />
                            <span>Property & Unit</span>
                        </div>
                        <div className="space-y-1.5">
                            <p className="text-base font-bold text-gray-900 flex items-center gap-2">
                                <span>{propertyTitle}</span>
                                {unitNumber && (
                                    <span className="text-xs px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold">
                                        Unit {unitNumber}
                                    </span>
                                )}
                            </p>
                            {propertyAddress && (
                                <p className="text-xs text-gray-500 font-medium">
                                    {propertyAddress}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Processing Reference & Gateway Data */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2.5">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                        Processing & Transaction Details
                    </h4>
                    <div className="space-y-2 text-xs">
                        {payment.stripe_payment_intent_id && (
                            <div className="flex items-center justify-between py-1 border-b border-slate-200">
                                <span className="text-gray-500 font-medium">Stripe Payment Intent</span>
                                <div className="flex items-center gap-1.5 font-mono text-gray-800">
                                    <span>{payment.stripe_payment_intent_id}</span>
                                    <button
                                        type="button"
                                        onClick={() => copyStripeId(payment.stripe_payment_intent_id)}
                                        className="p-1 hover:bg-slate-200 rounded text-gray-500"
                                        title="Copy Transaction ID"
                                    >
                                        {copiedId ? <Check className="h-3.5 w-3.5 text-green-600" /> : <Copy className="h-3.5 w-3.5" />}
                                    </button>
                                </div>
                            </div>
                        )}
                        <div className="flex items-center justify-between py-1 border-b border-slate-200">
                            <span className="text-gray-500 font-medium">Payment ID</span>
                            <span className="font-mono text-gray-800">{payment.id}</span>
                        </div>
                        {payment.created_at && (
                            <div className="flex items-center justify-between py-1">
                                <span className="text-gray-500 font-medium">Recorded At</span>
                                <span className="text-gray-800">
                                    {new Date(payment.created_at).toLocaleString()}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Notes */}
                {payment.notes && (
                    <div className="p-4 rounded-xl border border-gray-100 space-y-1.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <FileText className="h-3.5 w-3.5" />
                            <span>Notes & Memo</span>
                        </div>
                        <p className="text-sm text-gray-700 whitespace-pre-line font-medium">
                            {payment.notes}
                        </p>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default PaymentDetailModal;
