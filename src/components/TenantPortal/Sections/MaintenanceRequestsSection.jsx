import React from 'react'
import { Plus, Edit, Trash2 } from 'lucide-react'

const MaintenanceRequestsSection = ({ requests, onAdd, onEdit, onDelete, formatDate }) => (
    <div className="glass-card rounded-2xl p-6 premium-card">
        <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <span className="p-2 bg-primary-gradient rounded-lg text-white">
                    <Plus className="h-5 h-5" />
                </span>
                Maintenance
            </h3>
            <button
                onClick={onAdd}
                className="text-primary-600 hover:text-primary-700 text-sm font-bold flex items-center gap-1 transition-colors"
            >
                Submit New Request
            </button>
        </div>
        {requests.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <p className="text-gray-500 text-sm">No requests found.</p>
            </div>
        ) : (
            <div className="space-y-4 max-h-[260px] overflow-y-auto pr-2 custom-scrollbar">
                {requests.map((request) => (
                    <div key={request.id} className="bg-white rounded-xl p-4 border border-gray-50 shadow-sm hover:border-primary-100 transition-all group">
                        <div className="flex justify-between items-start gap-4 mb-2">
                            <h4 className="font-bold text-gray-900 text-sm group-hover:text-primary-700 transition-colors uppercase tracking-tight">
                                {request.title}
                            </h4>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider whitespace-nowrap
                                ${request.status === 'completed'
                                    ? 'bg-green-100 text-green-700'
                                    : request.status === 'in_progress'
                                        ? 'bg-blue-100 text-blue-700'
                                        : 'bg-yellow-100 text-yellow-700'}`}>
                                {request.status.replace('_', ' ')}
                            </span>
                        </div>
                        <p className="text-gray-500 text-xs mb-4 line-clamp-2">{request.description}</p>
                        <div className="flex items-center justify-between mt-auto">
                            <div className="flex items-center gap-4">
                                {(request.status === 'new' || request.status === 'in_progress') && (
                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={() => onEdit(request)}
                                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all"
                                            title="Edit"
                                        >
                                            <Edit className="h-3.5 w-3.5" />
                                        </button>
                                        <button
                                            onClick={() => onDelete(request)}
                                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                            title="Delete"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                )}
                            </div>
                            <span className="text-[10px] text-gray-400 font-medium">{formatDate(request.created_at)}</span>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
)

export default MaintenanceRequestsSection
