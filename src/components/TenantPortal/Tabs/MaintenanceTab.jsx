import React, { useState } from 'react'
import { Plus, Edit, Trash2, Search, Filter, Wrench, Calendar } from 'lucide-react'

const MaintenanceTab = ({ requests, onAdd, onEdit, onDelete, formatDate }) => {
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')

    const filteredRequests = requests.filter(r => {
        const matchesSearch =
            r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            r.description.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesStatus = statusFilter === 'all' || r.status === statusFilter
        return matchesSearch && matchesStatus
    })

    const getStatusStyle = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-700 border-green-200'
            case 'in_progress': return 'bg-blue-100 text-blue-700 border-blue-200'
            case 'cancelled': return 'bg-gray-100 text-gray-500 border-gray-200'
            case 'new': return 'bg-yellow-100 text-yellow-700 border-yellow-200'
            default: return 'bg-gray-100 text-gray-700 border-gray-200'
        }
    }

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-900">Maintenance Requests</h2>
                <button
                    onClick={onAdd}
                    className="px-4 py-2.5 bg-primary-gradient text-white rounded-xl font-bold hover:brightness-110 transition-all premium-card flex items-center justify-center gap-2"
                >
                    <Plus className="h-5 w-5" />
                    Submit New Request
                </button>
            </div>

            {/* Filters & Search */}
            <div className="glass-card rounded-2xl p-4 premium-card grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search requests..."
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
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            {filteredRequests.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                    <p className="text-gray-500">No requests found matching your filters.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Mobile View (Cards) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-4">
                        {filteredRequests.map((request) => (
                            <div key={request.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:border-primary-200 transition-all group relative overflow-hidden">
                                <div className="flex justify-between items-start gap-4 mb-3">
                                    <div className="flex-1">
                                        <h4 className="font-bold text-gray-900 text-lg group-hover:text-primary-700 transition-colors uppercase tracking-tight">
                                            {request.title}
                                        </h4>
                                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                {formatDate(request.created_at)}
                                            </span>
                                            {request.property?.title && (
                                                <span className="flex items-center gap-1">
                                                    🏠 {request.property.title}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusStyle(request.status)}`}>
                                        {request.status.replace('_', ' ')}
                                    </span>
                                </div>

                                <p className="text-gray-600 text-sm mb-6 line-clamp-3 leading-relaxed">
                                    {request.description}
                                </p>

                                <div className="flex items-center justify-end gap-2 pt-4 border-t border-gray-50">
                                    {(request.status === 'new' || request.status === 'in_progress') && (
                                        <>
                                            <button
                                                onClick={() => onEdit(request)}
                                                className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all"
                                                title="Edit"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => onDelete(request)}
                                                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                                                title="Delete"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Desktop View (Table) */}
                    <div className="hidden lg:block glass-card rounded-2xl overflow-hidden premium-card">
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead className="bg-gray-50/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Request</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Property</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Date Submitted</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-50">
                                {filteredRequests.map((request) => (
                                    <tr key={request.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-gray-900 group-hover:text-primary-700">{request.title}</span>
                                                <span className="text-xs text-gray-500 line-clamp-1 mt-0.5">{request.description}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className="text-sm text-gray-600 font-medium">
                                                {request.property?.title || 'General'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="flex items-center gap-2 text-sm text-gray-900">
                                                <Calendar className="h-4 w-4 text-gray-400" />
                                                {formatDate(request.created_at)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusStyle(request.status)}`}>
                                                {request.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                {(request.status === 'new' || request.status === 'in_progress') && (
                                                    <>
                                                        <button
                                                            onClick={() => onEdit(request)}
                                                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                                                            title="Edit"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => onDelete(request)}
                                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                                            title="Delete"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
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

export default MaintenanceTab
