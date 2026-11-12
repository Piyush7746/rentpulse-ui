import React from 'react';
import {
    Wrench, Home, User, Mail, Phone, Calendar,
    AlertTriangle, CheckCircle2, Clock, Edit, Check
} from 'lucide-react';
import Modal from '../Common/Modal';

const MaintenanceDetailModal = ({
    isOpen,
    onClose,
    request,
    onEdit,
    onUpdateStatus,
    isReadOnly
}) => {
    if (!request) return null;

    const getPriorityBadge = (priority) => {
        switch (priority) {
            case 'high':
            case 'urgent':
                return {
                    bg: 'bg-red-100 text-red-800 border-red-200',
                    label: 'High Priority'
                };
            case 'medium':
                return {
                    bg: 'bg-amber-100 text-amber-800 border-amber-200',
                    label: 'Medium Priority'
                };
            default:
                return {
                    bg: 'bg-green-100 text-green-800 border-green-200',
                    label: 'Low Priority'
                };
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'completed':
                return {
                    bg: 'bg-green-100 text-green-800 border-green-200',
                    icon: CheckCircle2,
                    label: 'Completed'
                };
            case 'in_progress':
                return {
                    bg: 'bg-blue-100 text-blue-800 border-blue-200',
                    icon: Clock,
                    label: 'In Progress'
                };
            default:
                return {
                    bg: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                    icon: Clock,
                    label: 'New Request'
                };
        }
    };

    const priorityInfo = getPriorityBadge(request.priority);
    const statusInfo = getStatusBadge(request.status);
    const StatusIcon = statusInfo.icon;

    const nextStatus =
        request.status === 'new'
            ? 'in_progress'
            : request.status === 'in_progress'
                ? 'completed'
                : 'new';

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            maxWidth="max-w-2xl"
            title={
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 border border-amber-100 flex-shrink-0">
                        <Wrench className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                            {request.title || 'Maintenance Request'}
                        </h3>
                        <p className="text-xs text-gray-500">
                            ID: {request.id ? request.id.slice(0, 8) + '...' : 'N/A'}
                        </p>
                    </div>
                </div>
            }
            footer={
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                        {onUpdateStatus && !isReadOnly && (
                            <button
                                type="button"
                                onClick={() => {
                                    onUpdateStatus(request, nextStatus);
                                    onClose();
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all"
                            >
                                <Wrench className="h-4 w-4" />
                                <span>Move to {nextStatus.replace(/_/g, ' ')}</span>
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
                                    onEdit(request);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-primary-gradient hover:brightness-110 shadow-md shadow-green-900/10 rounded-xl transition-all"
                            >
                                <Edit className="h-4 w-4" />
                                <span>Edit Request</span>
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <div className="space-y-6">
                {/* Badges Header */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${statusInfo.bg}`}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {statusInfo.label}
                    </span>

                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${priorityInfo.bg}`}>
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {priorityInfo.label}
                    </span>

                    {request.created_at && (
                        <span className="text-xs text-gray-500 ml-auto">
                            Submitted on {new Date(request.created_at).toLocaleDateString()}
                        </span>
                    )}
                </div>

                {/* Description */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                        Issue Description
                    </h4>
                    <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line font-medium">
                        {request.description || 'No description provided.'}
                    </p>
                </div>

                {/* Property & Requestor */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Property Card */}
                    <div className="p-4 rounded-xl border border-gray-100 bg-white space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <Home className="h-3.5 w-3.5 text-blue-500" />
                            <span>Location</span>
                        </div>
                        <p className="text-base font-bold text-gray-900">
                            {request.property?.title || 'General / Unassigned'}
                        </p>
                        {request.property?.address && (
                            <p className="text-xs text-gray-600 font-medium">
                                {request.property.address}
                            </p>
                        )}
                        {request.unit?.unit_number && (
                            <div className="pt-1">
                                <span className="text-xs px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold">
                                    Unit {request.unit.unit_number}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Resident Card */}
                    <div className="p-4 rounded-xl border border-gray-100 bg-white space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <User className="h-3.5 w-3.5 text-blue-500" />
                            <span>Reported By</span>
                        </div>
                        <p className="text-base font-bold text-gray-900">
                            {request.tenant?.name || 'Property Manager / Landlord'}
                        </p>
                        {request.tenant?.email && (
                            <div className="flex items-center gap-2 text-xs text-gray-600">
                                <Mail className="h-3.5 w-3.5 text-gray-400" />
                                <a href={`mailto:${request.tenant.email}`} className="hover:underline text-blue-600">
                                    {request.tenant.email}
                                </a>
                            </div>
                        )}
                        {request.tenant?.phone && (
                            <div className="flex items-center gap-2 text-xs text-gray-600">
                                <Phone className="h-3.5 w-3.5 text-gray-400" />
                                <a href={`tel:${request.tenant.phone}`} className="hover:underline">
                                    {request.tenant.phone}
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default MaintenanceDetailModal;
