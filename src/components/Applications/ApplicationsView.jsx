import React, { useState, useMemo } from 'react'
import { useAppDispatch, useAppState } from '../../state/AppStateProvider'
import { Users, Clock, CheckCircle, Copy, Check, RefreshCw, Search, Mail, LayoutList, Columns } from 'lucide-react'
import { setSearchTerm } from '../../state/ui'
import { useProperties } from '../../hooks/useDomainState'
import ApplicationsTable from './ApplicationsTable'
import InviteModal from './InviteModal'
import Button from '../Common/Button'
import Tooltip from '../Common/Tooltip'

// Application statuses and their Kanban pipeline columns
const PIPELINE_COLUMNS = [
    { id: 'submitted', label: 'Submitted', statuses: ['pending', 'submitted'] },
    { id: 'reviewing', label: 'Under Review', statuses: ['reviewing', 'under_review'] },
    { id: 'approved', label: 'Approved', statuses: ['approved'] },
    { id: 'leased', label: 'Leased', statuses: ['leased', 'completed'] }
];

const STATUS_COLORS = {
    pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    submitted: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    reviewing: 'bg-blue-100 text-blue-700 border-blue-200',
    under_review: 'bg-blue-100 text-blue-700 border-blue-200',
    approved: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    leased: 'bg-purple-100 text-purple-700 border-purple-200',
    completed: 'bg-purple-100 text-purple-700 border-purple-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
    withdrawn: 'bg-gray-100 text-gray-600 border-gray-200',
    invited: 'bg-indigo-100 text-indigo-700 border-indigo-200',
};

const ApplicationsView = ({ user, applications, loading, onUpdateStatus, onDelete, onRefresh, isReadOnly }) => {
    const dispatch = useAppDispatch()
    const searchTerm = useAppState('ui').searchTerm
    const properties = useProperties()
    const [copied, setCopied] = useState(false)
    const [isInviteOpen, setIsInviteOpen] = useState(false)
    const [filterProperty, setFilterProperty] = useState('all')
    const [viewMode, setViewMode] = useState('list') // 'list' | 'pipeline'

    // Calculate stats
    const safeApps = applications || []
    const stats = {
        total: safeApps.length,
        pending: safeApps.filter(a => a.status === 'pending' || a.status === 'submitted').length,
        approved: safeApps.filter(a => a.status === 'approved').length
    }

    const applicationLink = `${window.location.origin}/apply?ref=${user?.id}`

    const handleCopyLink = () => {
        if (isReadOnly) return
        navigator.clipboard.writeText(applicationLink)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const filteredApps = useMemo(() => safeApps.filter(app => {
        const fullName = `${app.first_name || ''} ${app.last_name || ''}`
        const matchesSearch =
            fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.property?.title?.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesProperty =
            filterProperty === 'all' ||
            (filterProperty === 'general' && !app.property_id) ||
            app.property_id === filterProperty

        return matchesSearch && matchesProperty
    }), [safeApps, searchTerm, filterProperty])

    // Group apps into pipeline columns
    const pipelineGroups = useMemo(() => {
        return PIPELINE_COLUMNS.map(col => ({
            ...col,
            apps: filteredApps.filter(a => col.statuses.includes(a.status))
        }));
    }, [filteredApps]);

    return (
        <div className="space-y-6">
            {/* Invite Modal */}
            <InviteModal
                isOpen={isInviteOpen}
                onClose={() => setIsInviteOpen(false)}
                properties={properties?.items || []}
                onInviteSent={onRefresh}
            />

            {/* Header */}
            <div className="flex flex-col space-y-4 mb-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-display font-bold text-slate-900">
                            Application Pipeline
                        </h1>
                        <p className="text-slate-500 hidden sm:block">
                            Manage and screen potential tenants.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={onRefresh}
                            title="Refresh Applications"
                            className="bg-white"
                        >
                            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        </Button>

                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Upgrade to invite applicants." : ""}
                            disabled={!isReadOnly}
                        >
                            <Button
                                onClick={() => !isReadOnly && setIsInviteOpen(true)}
                                variant="outline"
                                className={`sm:px-4 sm:py-2 bg-white ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                <Mail className="h-4 w-4 sm:mr-2" />
                                <span className="hidden sm:inline">Invite Applicants</span>
                                <span className="sm:hidden text-xs">Invite</span>
                            </Button>
                        </Tooltip>

                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Upgrade to share application link." : ""}
                            disabled={!isReadOnly}
                            position="bottom"
                        >
                            <Button
                                onClick={handleCopyLink}
                                variant="primary"
                                className={`sm:px-4 sm:py-2 ${isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {copied ? (
                                    <>
                                        <Check className="h-4 w-4 sm:mr-2" />
                                        <span className="hidden sm:inline">Copied!</span>
                                        <span className="sm:hidden text-xs">Copied</span>
                                    </>
                                ) : (
                                    <>
                                        <Copy className="h-4 w-4 sm:mr-2" />
                                        <span className="hidden sm:inline">Share Link</span>
                                        <span className="sm:hidden text-xs">Share</span>
                                    </>
                                )}
                            </Button>
                        </Tooltip>
                    </div>
                </div>

                {/* Search + Property Filter + View Toggle */}
                <div className="flex flex-col sm:flex-row gap-3 w-full">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search applications..."
                            value={searchTerm}
                            onChange={(e) => dispatch(setSearchTerm(e.target.value))}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 
                                rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent 
                                transition-all shadow-sm"
                        />
                    </div>

                    <select
                        value={filterProperty}
                        onChange={(e) => setFilterProperty(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:ring-2 focus:ring-primary-500 outline-none shadow-sm"
                    >
                        <option value="all">All Properties</option>
                        <option value="general">General (No Property)</option>
                        {(properties?.items || []).map(p => (
                            <option key={p.id} value={p.id}>{p.title}</option>
                        ))}
                    </select>

                    {/* View Mode Toggle */}
                    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg shrink-0">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                            title="List view"
                        >
                            <LayoutList className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('pipeline')}
                            className={`p-1.5 rounded-md transition-all ${viewMode === 'pipeline' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                            title="Pipeline view"
                        >
                            <Columns className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-200 flex items-center">
                    <div className="p-2 sm:p-3 bg-blue-50 rounded-lg text-blue-600 mr-3 sm:mr-4">
                        <Users className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-medium text-slate-500">Total Applications</p>
                        <p className="text-xl sm:text-2xl font-bold text-slate-900">{stats.total}</p>
                    </div>
                </div>

                <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-200 flex items-center">
                    <div className="p-2 sm:p-3 bg-yellow-50 rounded-lg text-yellow-600 mr-3 sm:mr-4">
                        <Clock className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-medium text-slate-500">Pending Review</p>
                        <p className="text-xl sm:text-2xl font-bold text-slate-900">{stats.pending}</p>
                    </div>
                </div>

                <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm border border-slate-200 flex items-center">
                    <div className="p-2 sm:p-3 bg-green-50 rounded-lg text-green-600 mr-3 sm:mr-4">
                        <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                        <p className="text-xs sm:text-sm font-medium text-slate-500">Approved</p>
                        <p className="text-xl sm:text-2xl font-bold text-slate-900">{stats.approved}</p>
                    </div>
                </div>
            </div>

            {/* List View */}
            {viewMode === 'list' && (
                <ApplicationsTable
                    applications={filteredApps}
                    loading={loading}
                    onUpdateStatus={onUpdateStatus}
                    onDelete={onDelete}
                    isReadOnly={isReadOnly}
                />
            )}

            {/* Pipeline View */}
            {viewMode === 'pipeline' && (
                <div className="flex gap-4 overflow-x-auto pb-4 min-h-[400px]">
                    {pipelineGroups.map(col => (
                        <div key={col.id} className="flex-1 min-w-[240px] bg-gray-50/50 rounded-2xl border border-gray-100 flex flex-col">
                            <div className="p-3 border-b border-gray-200/50 flex items-center justify-between">
                                <h3 className="font-bold text-sm text-gray-700">{col.label}</h3>
                                <span className="text-xs font-semibold bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                                    {col.apps.length}
                                </span>
                            </div>
                            <div className="p-3 flex-1 space-y-3 overflow-y-auto">
                                {col.apps.map(app => {
                                    const name = `${app.first_name || ''} ${app.last_name || ''}`.trim() || app.email;
                                    const statusColor = STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-600 border-gray-200';
                                    return (
                                        <div key={app.id} className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs space-y-2">
                                            <div className="flex justify-between items-start">
                                                <p className="font-semibold text-sm text-gray-900 truncate">{name}</p>
                                                <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-md border ${statusColor} ml-2 shrink-0`}>
                                                    {app.status}
                                                </span>
                                            </div>
                                            {app.property?.title && (
                                                <p className="text-xs text-gray-400 truncate">{app.property.title}</p>
                                            )}
                                            <p className="text-[10px] text-gray-400">
                                                Applied {app.created_at ? new Date(app.created_at).toLocaleDateString() : '—'}
                                            </p>
                                            {col.id === 'approved' && !isReadOnly && (
                                                <button
                                                    type="button"
                                                    className="text-[10px] font-bold text-primary-600 hover:text-primary-800 transition-colors"
                                                    onClick={() => onUpdateStatus && onUpdateStatus(app.id, 'leased')}
                                                >
                                                    Mark as Leased →
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                                {col.apps.length === 0 && (
                                    <div className="h-20 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl text-gray-400 text-sm">
                                        None
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default ApplicationsView
