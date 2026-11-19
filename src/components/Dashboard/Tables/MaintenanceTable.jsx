import React, { useState } from 'react'
import { useAppDispatch, useAppState } from '../../../state/AppStateProvider'
import { Plus, Search, Wrench, Home, Edit, Trash2, RefreshCw } from 'lucide-react'
import { setSearchTerm, setEditingItem, setShowForm } from '../../../state/ui'
import TableRowSkeleton from '../../Common/TableRowSkeleton'
import Tooltip from '../../Common/Tooltip'
import MaintenanceDetailModal from '../../Maintenance/MaintenanceDetailModal'

const MaintenanceTable = ({
    maintenanceRequests,
    loading,
    selectedItems,
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onEdit,
    onDelete,
    onUpdateStatus,
    onRefresh,
    isReadOnly
}) => {
    const dispatch = useAppDispatch()
    const searchTerm = useAppState('ui').searchTerm
    const [detailRequest, setDetailRequest] = useState(null)

    return (
        <div className="bg-white rounded-xl shadow-md">
            <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex flex-col space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <h2 className="text-xl font-bold text-gray-900 whitespace-nowrap">Maintenance Requests</h2>
                        <div className="flex items-center justify-end gap-2">
                            <button
                                onClick={onRefresh}
                                className="p-2 bg-white border border-gray-300 rounded-lg 
                                    hover:bg-gray-50 text-gray-700 transition-colors"
                                title="Refresh"
                            >
                                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                            </button>

                            <Tooltip
                                text={isReadOnly ? "Subscription ended. Upgrade to create requests." : ""}
                                disabled={!isReadOnly}
                                position="bottom"
                            >
                                <button
                                    onClick={() => {
                                        if (!isReadOnly) {
                                            dispatch(setEditingItem(null));
                                            dispatch(setShowForm(true));
                                        }
                                    }}
                                    className={`inline-flex items-center justify-center p-2 sm:px-4 sm:py-2 
                                        ${isReadOnly
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                            : 'bg-primary-gradient text-white rounded-lg hover:brightness-110 shadow-lg shadow-green-900/20'} 
                                        transition-all rounded-lg`}
                                    title={isReadOnly ? "Create Request (Locked)" : "Create Request"}
                                >
                                    <Plus className="h-4 w-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Create Request</span>
                                </button>
                            </Tooltip>
                        </div>
                    </div>

                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 
                            h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search maintenance..."
                            value={searchTerm}
                            onChange={(e) => dispatch(setSearchTerm(e.target.value))}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg 
                                focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        />
                    </div>
                </div>
            </div>

            <div className="overflow-x-auto">
                {/* Bulk Action Toolbar */}
                {selectedItems.length > 0 && (
                    <div className="px-6 py-3 bg-blue-50 border-b border-blue-200 flex 
                        items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <span className="text-sm font-medium text-blue-900">
                                {selectedItems.length} item{selectedItems.length > 1 ? 's' : ''} selected
                            </span>
                            <button
                                onClick={() => onSelectAll([])}
                                className="text-sm text-blue-600 hover:text-blue-800"
                            >
                                Clear selection
                            </button>
                        </div>
                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Use upgrade to delete data." : ""}
                            disabled={!isReadOnly}
                            position="bottom"
                        >
                            <button
                                onClick={() => !isReadOnly && onBulkDelete()}
                                className={`inline-flex items-center px-4 py-2 ${isReadOnly
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-red-600 text-white hover:bg-red-700'} 
                                    rounded-lg transition-colors`}
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete Selected
                            </button>
                        </Tooltip>
                    </div>
                )}

                {maintenanceRequests.length === 0 && !loading ? (
                    <div className="text-center py-12">
                        <Wrench className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            No maintenance requests found
                        </h3>
                        <p className="text-gray-500 mb-6">
                            Track property maintenance and repairs or adjust your search.
                        </p>
                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Upgrade to create requests." : ""}
                            disabled={!isReadOnly}
                            position="bottom"
                        >
                            <button
                                onClick={() => {
                                    if (!isReadOnly) {
                                        dispatch(setEditingItem(null));
                                        dispatch(setShowForm(true));
                                    }
                                }}
                                className={`inline-flex items-center px-4 py-2 ${isReadOnly
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                    : 'bg-primary-gradient text-white hover:brightness-110 shadow-lg shadow-green-900/20'} 
                                    rounded-lg transition-all`}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Create Request
                            </button>
                        </Tooltip>
                    </div>
                ) : (
                    <>
                        {/* Mobile View (Cards) */}
                        <div className="lg:hidden">
                            {loading ? (
                                <div className="p-4 space-y-4">
                                    {[...Array(3)].map((_, i) => (
                                        <div key={i} className="animate-pulse flex flex-col space-y-2">
                                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                maintenanceRequests.map((request) => (
                                    <div
                                        key={request.id}
                                        onClick={() => setDetailRequest(request)}
                                        className={`p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50/80 transition-colors
                                            ${selectedItems.includes(request.id) ? 'bg-blue-50' : ''}`}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center">
                                                <div onClick={(e) => e.stopPropagation()}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedItems.includes(request.id)}
                                                        onChange={() => onSelectItem(request.id)}
                                                        className="h-5 w-5 text-blue-600 border-gray-300 
                                                            rounded focus:ring-blue-500 mr-3 cursor-pointer"
                                                    />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="font-medium text-gray-900 hover:text-green-700 transition-colors">
                                                        {request.title}
                                                    </div>
                                                    <div className="text-xs text-gray-500 truncate 
                                                        max-w-[200px]">
                                                        {request.description}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full 
                                                capitalize ${request.status === 'completed'
                                                    ? 'bg-green-100 text-green-800'
                                                    : request.status === 'in_progress'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {request.status.replace('_', ' ')}
                                            </span>
                                        </div>

                                        <div className="ml-8 space-y-1 text-sm text-gray-600">
                                            <div className="flex items-center text-gray-900">
                                                <Home className="h-4 w-4 text-gray-400 mr-2" />
                                                {request.property?.title || 'General'}
                                            </div>
                                            <div className="flex justify-between items-center pt-2">
                                                <span className={`px-2 py-1 text-xs font-semibold 
                                                    rounded-full capitalize ${request.priority === 'high'
                                                        ? 'bg-red-100 text-red-800'
                                                        : request.priority === 'medium'
                                                            ? 'bg-yellow-100 text-yellow-800'
                                                            : 'bg-green-100 text-green-800'
                                                    }`}>
                                                    {request.priority} Priority
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(request.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>

                                        <div 
                                            onClick={(e) => e.stopPropagation()}
                                            className="mt-4 flex justify-end space-x-3 ml-8 
                                            border-t border-gray-100 pt-3"
                                        >
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to change status." : ""}
                                                disabled={!isReadOnly}
                                                position="left"
                                            >
                                                <button
                                                    onClick={() => !isReadOnly && onUpdateStatus(
                                                        request,
                                                        request.status === 'new'
                                                            ? 'in_progress'
                                                            : request.status === 'in_progress'
                                                                ? 'completed'
                                                                : 'new'
                                                    )}
                                                    className={`flex items-center text-sm font-medium transition-colors ${isReadOnly
                                                        ? 'text-gray-300 cursor-not-allowed'
                                                        : 'text-blue-600 hover:text-blue-900'
                                                        }`}
                                                >
                                                    <Wrench className="h-4 w-4 mr-1" /> Status
                                                </button>
                                            </Tooltip>
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
                                                disabled={!isReadOnly}
                                                position="left"
                                            >
                                                <button
                                                    onClick={() => !isReadOnly && onEdit(request)}
                                                    className={`flex items-center text-sm font-medium transition-colors ${isReadOnly
                                                        ? 'text-gray-300 cursor-not-allowed'
                                                        : 'text-indigo-600 hover:text-indigo-900'
                                                        }`}
                                                >
                                                    <Edit className="h-4 w-4 mr-1" /> Edit
                                                </button>
                                            </Tooltip>
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                                disabled={!isReadOnly}
                                                position="left"
                                            >
                                                <button
                                                    onClick={() => !isReadOnly && onDelete(request.id)}
                                                    className={`flex items-center text-sm font-medium transition-colors ${isReadOnly
                                                        ? 'text-gray-300 cursor-not-allowed'
                                                        : 'text-red-600 hover:text-red-900'
                                                        }`}
                                                >
                                                    <Trash2 className="h-4 w-4 mr-1" /> Delete
                                                </button>
                                            </Tooltip>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Desktop View (Table) */}
                        <table className="hidden lg:table min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left w-12">
                                        <input
                                            type="checkbox"
                                            checked={selectedItems.length === maintenanceRequests.length &&
                                                maintenanceRequests.length > 0}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    onSelectAll(maintenanceRequests.map(r => r.id))
                                                } else {
                                                    onSelectAll([])
                                                }
                                            }}
                                            className="h-4 w-4 text-blue-600 border-gray-300 
                                                rounded focus:ring-blue-500"
                                        />
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Request
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Property
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Priority
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {loading && <TableRowSkeleton rows={5} columns={7} />}
                                {!loading && maintenanceRequests.map((request) => (
                                    <tr
                                        key={request.id}
                                        onClick={() => setDetailRequest(request)}
                                        className={`hover:bg-gray-50/80 cursor-pointer transition-colors
                                            ${selectedItems.includes(request.id) ? 'bg-blue-50' : ''}`}
                                    >
                                        <td 
                                            className="px-6 py-4 whitespace-nowrap"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedItems.includes(request.id)}
                                                onChange={() => onSelectItem(request.id)}
                                                className="h-4 w-4 text-blue-600 border-gray-300 
                                                    rounded focus:ring-blue-500 cursor-pointer"
                                            />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900 group-hover:text-green-700 transition-colors">
                                                {request.title}
                                            </div>
                                            <div className="text-xs text-gray-500 truncate max-w-xs">
                                                {request.description}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <Home className="h-4 w-4 text-gray-400 mr-2" />
                                                <div className="text-sm text-gray-900">
                                                    {request.property?.title || 'General'}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 inline-flex text-xs leading-5 
                                                font-semibold rounded-full capitalize 
                                                ${request.priority === 'high'
                                                    ? 'bg-red-100 text-red-800'
                                                    : request.priority === 'medium'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-green-100 text-green-800'
                                                }`}>
                                                {request.priority}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 inline-flex text-xs leading-5 
                                                font-semibold rounded-full capitalize 
                                                ${request.status === 'completed'
                                                    ? 'bg-green-100 text-green-800'
                                                    : request.status === 'in_progress'
                                                        ? 'bg-blue-100 text-blue-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {request.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(request.created_at).toLocaleDateString()}
                                        </td>
                                        <td 
                                            className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <div className="flex items-center justify-end space-x-2">
                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to change status." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onUpdateStatus(
                                                            request,
                                                            request.status === 'new'
                                                                ? 'in_progress'
                                                                : request.status === 'in_progress'
                                                                    ? 'completed'
                                                                    : 'new'
                                                        )}
                                                        className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-blue-600 hover:text-blue-900'}`}
                                                        title={isReadOnly ? "Change Status (Locked)" : "Change Status"}
                                                    >
                                                        <Wrench className="h-4 w-4" />
                                                    </button>
                                                </Tooltip>
                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onEdit(request)}
                                                        className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-indigo-600 hover:text-indigo-900'}`}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </button>
                                                </Tooltip>
                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onDelete(request.id)}
                                                        className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-red-600 hover:text-red-900'}`}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </Tooltip>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </>
                )}
            </div>

            <MaintenanceDetailModal
                isOpen={!!detailRequest}
                onClose={() => setDetailRequest(null)}
                request={detailRequest}
                onEdit={onEdit}
                onUpdateStatus={onUpdateStatus}
                isReadOnly={isReadOnly}
            />
        </div>
    )
}

export default MaintenanceTable
