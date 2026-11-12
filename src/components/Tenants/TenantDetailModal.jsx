import React, { useState } from 'react';
import {
    User, Mail, Phone, Home, ShieldCheck, Calendar,
    AlertCircle, CheckCircle2, Clock, Archive, Edit,
    Copy, Check, FileText, Send
} from 'lucide-react';
import Modal from '../Common/Modal';

const TenantDetailModal = ({
    isOpen,
    onClose,
    tenant,
    onEdit,
    onArchive,
    onViewCompliance,
    isReadOnly
}) => {
    const [copiedEmail, setCopiedEmail] = useState(false);
    const [copiedPhone, setCopiedPhone] = useState(false);

    if (!tenant) return null;

    const copyText = (text, type) => {
        if (!text) return;
        navigator.clipboard.writeText(text);
        if (type === 'email') {
            setCopiedEmail(true);
            setTimeout(() => setCopiedEmail(false), 2000);
        } else {
            setCopiedPhone(true);
            setTimeout(() => setCopiedPhone(false), 2000);
        }
    };

    const isPast = tenant.status === 'past';

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            maxWidth="max-w-2xl"
            title={
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm flex-shrink-0">
                        {tenant.name
                            ? tenant.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
                            : <User className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                            {tenant.name || 'Tenant Details'}
                        </h3>
                        <p className="text-xs text-gray-500">
                            ID: {tenant.id ? tenant.id.slice(0, 8) + '...' : 'N/A'}
                        </p>
                    </div>
                </div>
            }
            footer={
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                        {onViewCompliance && (
                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onViewCompliance(tenant);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-xl transition-all"
                            >
                                <ShieldCheck className="h-4 w-4" />
                                <span>Compliance</span>
                            </button>
                        )}
                        {!isPast && onArchive && !isReadOnly && (
                            <button
                                type="button"
                                onClick={() => {
                                    onArchive(tenant.id);
                                    onClose();
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 rounded-xl transition-all"
                            >
                                <Archive className="h-4 w-4" />
                                <span>Move to Past</span>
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
                                    onEdit(tenant);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-primary-gradient hover:brightness-110 shadow-md shadow-green-900/10 rounded-xl transition-all"
                            >
                                <Edit className="h-4 w-4" />
                                <span>Edit Tenant</span>
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <div className="space-y-6">
                {/* Status Badges Header */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        !isPast
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-700'
                    }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${!isPast ? 'bg-green-500' : 'bg-gray-400'}`} />
                        {!isPast ? 'Active Resident' : 'Past Tenant'}
                    </span>

                    {tenant.invitation_status === 'accepted' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Portal Account Active
                        </span>
                    ) : tenant.invitation_status === 'sent' ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
                            <Clock className="h-3.5 w-3.5" />
                            Invite Sent (Pending)
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                            <Clock className="h-3.5 w-3.5" />
                            Not Yet Invited
                        </span>
                    )}
                </div>

                {/* Contact Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                                <Mail className="h-3.5 w-3.5 text-blue-500" />
                                Email Address
                            </span>
                            {tenant.email && (
                                <button
                                    type="button"
                                    onClick={() => copyText(tenant.email, 'email')}
                                    className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                                >
                                    {copiedEmail ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                                    <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                                </button>
                            )}
                        </div>
                        <p className="text-sm font-bold text-gray-900 break-all">
                            {tenant.email || 'No email provided'}
                        </p>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 text-green-500" />
                                Phone Number
                            </span>
                            {tenant.phone && (
                                <button
                                    type="button"
                                    onClick={() => copyText(tenant.phone, 'phone')}
                                    className="text-xs font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                                >
                                    {copiedPhone ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                                    <span>{copiedPhone ? 'Copied' : 'Copy'}</span>
                                </button>
                            )}
                        </div>
                        <p className="text-sm font-bold text-gray-900">
                            {tenant.phone || 'No phone provided'}
                        </p>
                    </div>
                </div>

                {/* Emergency Contact */}
                <div className="p-4 rounded-xl border border-gray-100 bg-white space-y-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                        <AlertCircle className="h-3.5 w-3.5 text-red-500" />
                        Emergency Contact
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div>
                            <span className="text-xs text-gray-500 block mb-0.5">Contact Name</span>
                            <span className="font-semibold text-gray-900">
                                {tenant.emergency_contact || 'None listed'}
                            </span>
                        </div>
                        <div>
                            <span className="text-xs text-gray-500 block mb-0.5">Emergency Phone</span>
                            <span className="font-semibold text-gray-900">
                                {tenant.emergency_phone || 'None listed'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Property & Residence Info */}
                <div className="p-4 rounded-xl border border-gray-100 bg-white space-y-3">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Home className="h-3.5 w-3.5 text-blue-500" />
                        Current Residence Details
                    </h4>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between py-1 border-b border-gray-50">
                            <span className="text-gray-500">Property</span>
                            <span className="font-semibold text-gray-800">
                                {tenant.property?.title || tenant.property_title || 'Unassigned'}
                            </span>
                        </div>
                        {(tenant.unit?.unit_number || tenant.unit_number) && (
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="text-gray-500">Unit</span>
                                <span className="font-semibold text-gray-800">
                                    Unit {tenant.unit?.unit_number || tenant.unit_number}
                                </span>
                            </div>
                        )}
                        <div className="flex justify-between py-1">
                            <span className="text-gray-500">Record Created</span>
                            <span className="font-semibold text-gray-800">
                                {tenant.created_at ? new Date(tenant.created_at).toLocaleDateString() : 'N/A'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default TenantDetailModal;
