import React, { useState } from 'react'
import { Check, X, Trash2, Mail, Phone, Eye } from 'lucide-react'
import TableRowSkeleton from '../Common/TableRowSkeleton'
import Tooltip from '../Common/Tooltip'
import ApplicationDetailDrawer from './ApplicationDetailDrawer'
const ApplicationsTable = ({
    applications,
    loading,
    onUpdateStatus,
    onDelete,
    isReadOnly
}) => {
    const [selectedApp, setSelectedApp] = useState(null)

    return (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
            {/* Full detail drawer */}
            <ApplicationDetailDrawer
                application={selectedApp}
                isOpen={!!selectedApp}
                onClose={() => setSelectedApp(null)}
                onUpdateStatus={(id, status) => {
                    onUpdateStatus(id, status)
                    setSelectedApp(null)
                }}
                onDelete={(id) => {
                    onDelete(id)
                    setSelectedApp(null)
                }}
                isReadOnly={isReadOnly}
            />
            <div className="p-4 sm:p-6 border-b border-gray-200">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">Rental Applications</h2>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">Review and manage incoming tenant applications.</p>
            </div>

            {/* Mobile Card View */}
            <div className="block md:hidden">
                {loading ? (
                    <div className="p-4 space-y-4">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="animate-pulse bg-gray-100 rounded-lg p-4 h-48"></div>
                        ))}
                    </div>
                ) : applications.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        No applications found.
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200">
                        {applications.map((app) => (
                            <div 
                                key={app.id} 
                                className="p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors cursor-pointer"
                                onClick={() => setSelectedApp(app)}
                            >
                                {/* Header with name and status */}
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center">
                                        <div className="h-10 w-10 flex-shrink-0 bg-primary-100 rounded-full 
                                            flex items-center justify-center text-primary-600 font-bold text-sm">
                                            {(app.first_name?.[0] || '?')}{(app.last_name?.[0] || '')}
                                        </div>
                                        <div className="ml-3">
                                            <div className="text-sm font-medium text-gray-900">
                                                {app.first_name || app.email || 'Invited'}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {new Date(app.created_at).toLocaleDateString()}
                                            </div>
                                        </div>
                                    </div>
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full 
                                        capitalize
                                        ${app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                            app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                            app.status === 'invited' ? 'bg-gray-100 text-gray-600' :
                                                'bg-yellow-100 text-yellow-800'}`}>
                                        {app.status}
                                    </span>
                                </div>

                                {/* Contact info */}
                                <div className="space-y-1 mb-3">
                                    <div className="text-xs text-gray-600 flex items-center">
                                        <Mail className="h-3 w-3 mr-2 text-gray-400" />
                                        {app.email || '-'}
                                    </div>
                                    {app.phone && (
                                        <div className="text-xs text-gray-600 flex items-center">
                                            <Phone className="h-3 w-3 mr-2 text-gray-400" />
                                            {app.phone}
                                        </div>
                                    )}
                                    {app.income && (
                                        <div className="text-xs font-medium text-gray-900">
                                            Income: ${Number(app.income).toLocaleString()}/year
                                        </div>
                                    )}
                                    {app.property?.title && (
                                        <div className="text-xs text-blue-600 font-medium flex items-center gap-1.5 flex-wrap">
                                            <span>📍 {app.property.title}</span>
                                            {app.unit?.unit_number && (
                                                <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded text-[10px] font-bold border border-emerald-200">
                                                    Unit {app.unit.unit_number}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Message */}
                                {app.message && (
                                    <div className="text-xs text-gray-600 mb-3 line-clamp-2">
                                        {app.message}
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="flex gap-2">
                                    {app.status === 'pending' && (
                                        <>
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to approve." : ""}
                                                disabled={!isReadOnly}
                                                className="flex-1"
                                            >
                                                <button
                                                    onClick={() => !isReadOnly && onUpdateStatus(app.id, 'approved')}
                                                    className={`flex-1 inline-flex items-center justify-center 
                                                        px-3 py-2 ${isReadOnly ? 'bg-gray-100 text-gray-400' : 'bg-green-50 text-green-700 hover:bg-green-100'} 
                                                        rounded-lg transition-colors text-xs font-medium`}
                                                >
                                                    <Check className="h-4 w-4 mr-1" />
                                                    Approve
                                                </button>
                                            </Tooltip>
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to reject." : ""}
                                                disabled={!isReadOnly}
                                                className="flex-1"
                                            >
                                                <button
                                                    onClick={() => !isReadOnly && onUpdateStatus(app.id, 'rejected')}
                                                    className={`flex-1 inline-flex items-center justify-center 
                                                        px-3 py-2 ${isReadOnly ? 'bg-gray-100 text-gray-400' : 'bg-red-50 text-red-700 hover:bg-red-100'} 
                                                        rounded-lg transition-colors text-xs font-medium`}
                                                >
                                                    <X className="h-4 w-4 mr-1" />
                                                    Reject
                                                </button>
                                            </Tooltip>
                                        </>
                                    )}
                                    <Tooltip
                                        text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                        disabled={!isReadOnly}
                                    >
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                !isReadOnly && onDelete(app.id)
                                            }}
                                            className={`px-3 py-2 ${isReadOnly ? 'bg-gray-100 text-gray-400' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'} 
                                                rounded-lg transition-colors text-xs`}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </Tooltip>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 
                                uppercase tracking-wider">
                                Applicant
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 
                                uppercase tracking-wider">
                                Contact
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 
                                uppercase tracking-wider">
                                Property
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 
                                uppercase tracking-wider">
                                Income
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 
                                uppercase tracking-wider">
                                Status
                            </th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 
                                uppercase tracking-wider">
                                Actions
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <TableRowSkeleton rows={5} columns={6} />
                        ) : applications.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                                    No applications found.
                                </td>
                            </tr>
                        ) : (
                            applications.map((app) => (
                                <tr 
                                    key={app.id} 
                                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                                    onClick={() => setSelectedApp(app)}
                                >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="h-10 w-10 flex-shrink-0 bg-primary-100 
                                                rounded-full flex items-center justify-center 
                                                text-primary-600 font-bold">
                                                {(app.first_name?.[0] || '?')}{(app.last_name?.[0] || '')}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {app.first_name ? `${app.first_name} ${app.last_name}` : app.email || 'Invited'}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {app.status === 'invited' ? 'Invite sent' : `Applied: ${new Date(app.created_at).toLocaleDateString()}`}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900 flex items-center">
                                            <Mail className="h-3 w-3 mr-2 text-gray-400" />
                                            {app.email || '-'}
                                        </div>
                                        {app.phone && (
                                            <div className="text-sm text-gray-500 flex items-center mt-1">
                                                <Phone className="h-3 w-3 mr-2 text-gray-400" />
                                                {app.phone}
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {app.property?.title ? (
                                            <div>
                                                <div className="text-sm font-medium text-gray-900 max-w-[200px] truncate flex items-center gap-1.5" title={app.property.title}>
                                                    <span>{app.property.title}</span>
                                                    {app.unit?.unit_number && (
                                                        <span className="text-[11px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold border border-emerald-200 shrink-0">
                                                            Unit {app.unit.unit_number}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-gray-400 max-w-[200px] truncate">{app.property.address}</div>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-gray-400">General</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        {app.income ? (
                                            <>
                                                <div className="text-sm font-medium text-gray-900">
                                                    ${Number(app.income).toLocaleString()}
                                                </div>
                                                <div className="text-xs text-gray-500">Annual</div>
                                            </>
                                        ) : (
                                            <span className="text-xs text-gray-400">—</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 inline-flex text-xs leading-5 
                                            font-semibold rounded-full capitalize
                                            ${app.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                app.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                app.status === 'invited' ? 'bg-gray-100 text-gray-600' :
                                                    'bg-yellow-100 text-yellow-800'}`}>
                                            {app.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex items-center justify-end space-x-2">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setSelectedApp(app)
                                                }}
                                                className="text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 p-1 rounded transition-colors"
                                                title="View Details"
                                            >
                                                <Eye className="h-5 w-5" />
                                            </button>
                                            {app.status === 'pending' && (
                                                <>
                                                    <Tooltip
                                                        text={isReadOnly ? "Subscription ended. Upgrade to approve." : ""}
                                                        disabled={!isReadOnly}
                                                        position="left"
                                                    >
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                !isReadOnly && onUpdateStatus(app.id, 'approved')
                                                            }}
                                                            className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-green-600 hover:text-green-900 hover:bg-green-50'} 
                                                                p-1 rounded transition-colors`}
                                                            title={isReadOnly ? "Approve (Locked)" : "Approve"}
                                                        >
                                                            <Check className="h-5 w-5" />
                                                        </button>
                                                    </Tooltip>
                                                    <Tooltip
                                                        text={isReadOnly ? "Subscription ended. Upgrade to reject." : ""}
                                                        disabled={!isReadOnly}
                                                        position="left"
                                                    >
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation()
                                                                !isReadOnly && onUpdateStatus(app.id, 'rejected')
                                                            }}
                                                            className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-red-600 hover:text-red-900 hover:bg-red-50'} 
                                                                p-1 rounded transition-colors`}
                                                            title={isReadOnly ? "Reject (Locked)" : "Reject"}
                                                        >
                                                            <X className="h-5 w-5" />
                                                        </button>
                                                    </Tooltip>
                                                </>
                                            )}
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                                disabled={!isReadOnly}
                                                position="left"
                                            >
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        !isReadOnly && onDelete(app.id)
                                                    }}
                                                    className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-gray-400 hover:text-red-600 hover:bg-red-50'} 
                                                        p-1 rounded transition-colors`}
                                                    title={isReadOnly ? "Delete (Locked)" : "Delete"}
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
                                            </Tooltip>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

export default ApplicationsTable
