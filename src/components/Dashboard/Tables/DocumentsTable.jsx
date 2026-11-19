import React from 'react'
import { useAppDispatch, useAppState } from '../../../state/AppStateProvider'
import { Plus, Search, FileText, Eye, Trash2, RefreshCw, Edit } from 'lucide-react'
import { setSearchTerm, setEditingItem, setShowForm } from '../../../state/ui'
import TableRowSkeleton from '../../Common/TableRowSkeleton'
import Tooltip from '../../Common/Tooltip'

const DocumentsTable = ({
    documents,
    loading,
    selectedItems,
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onPreview,
    onDelete,
    onRefresh,
    isReadOnly
}) => {
    const dispatch = useAppDispatch()
    const searchTerm = useAppState('ui').searchTerm

    return (
        <div className="bg-white rounded-xl shadow-md">
            <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex flex-col space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">Documents</h2>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={onRefresh}
                                className="p-2 bg-white border border-gray-300 rounded-lg 
                                    hover:bg-gray-50 text-gray-700 transition-colors"
                                title="Refresh"
                            >
                                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                            </button>

                            <Tooltip
                                text={isReadOnly ? "Subscription ended. Upgrade to upload documents." : ""}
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
                                    title={isReadOnly ? "Upload Document (Locked)" : "Upload Document"}
                                >
                                    <Plus className="h-4 w-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Upload Document</span>
                                </button>
                            </Tooltip>
                        </div>
                    </div>

                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 
                            h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search documents..."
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

                {documents.length === 0 && !loading ? (
                    <div className="text-center py-12">
                        <FileText className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            No documents found
                        </h3>
                        <p className="text-gray-500 mb-6">
                            Upload and organize property documents or adjust your search.
                        </p>
                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Upgrade to upload documents." : ""}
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
                                Upload Document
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
                                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                documents.map((document) => (
                                    <div
                                        key={document.id}
                                        onClick={() => onPreview(document)}
                                        className={`p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50/80 transition-colors
                                            ${selectedItems.includes(document.id) ? 'bg-blue-50' : ''}`}
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <div className="flex items-center flex-1 min-w-0 mr-2">
                                                <div onClick={(e) => e.stopPropagation()}>
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedItems.includes(document.id)}
                                                        onChange={() => onSelectItem(document.id)}
                                                        className="h-5 w-5 text-blue-600 border-gray-300 
                                                            rounded focus:ring-blue-500 mr-3 flex-shrink-0 cursor-pointer"
                                                    />
                                                </div>
                                                <div className="flex items-center min-w-0 flex-1">
                                                    <FileText className="h-5 w-5 text-gray-400 
                                                        mr-2 flex-shrink-0" />
                                                    <span className="font-medium text-gray-900 
                                                        truncate hover:text-green-700 transition-colors">{document.name}</span>
                                                </div>
                                            </div>
                                            <span className="px-2 py-1 text-xs font-semibold 
                                                rounded-full bg-blue-100 text-blue-800 capitalize">
                                                {document.type}
                                            </span>
                                        </div>

                                        <div className="ml-8 space-y-1 text-sm text-gray-600">
                                            <p>
                                                Related to: {document.property?.title ||
                                                    document.tenant?.name || 'General'}
                                            </p>
                                            <div className="flex justify-between items-center pt-2">
                                                <span className="text-xs text-gray-500">
                                                    {((document.file_size || 0) / 1024 / 1024).toFixed(2)} MB
                                                </span>
                                                <span className="text-xs text-gray-500">
                                                    {new Date(document.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>

                                        <div 
                                            onClick={(e) => e.stopPropagation()}
                                            className="mt-4 flex justify-end space-x-3 ml-8 
                                            border-t border-gray-100 pt-3"
                                        >
                                            <button
                                                onClick={() => onPreview(document)}
                                                className="text-green-600 hover:text-green-900"
                                            >
                                                <Eye className="h-4 w-4 mr-1" /> View
                                            </button>
                                            <button
                                                onClick={() => {
                                                    dispatch(setEditingItem(document));
                                                    dispatch(setShowForm(true));
                                                }}
                                                className="text-primary-600 hover:text-primary-900"
                                            >
                                                <Edit className="h-4 w-4 mr-1" /> Edit
                                            </button>
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                                disabled={!isReadOnly}
                                                position="left"
                                            >
                                                <button
                                                    onClick={() => !isReadOnly && onDelete(document.id)}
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
                                            checked={selectedItems.length === documents.length &&
                                                documents.length > 0}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    onSelectAll(documents.map(d => d.id))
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
                                        Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Type
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Related To
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Size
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
                                {loading && <TableRowSkeleton rows={5} columns={6} />}
                                {!loading && documents.map((document) => (
                                    <tr
                                        key={document.id}
                                        onClick={() => onPreview(document)}
                                        className={`hover:bg-gray-50/80 cursor-pointer transition-colors
                                            ${selectedItems.includes(document.id) ? 'bg-blue-50' : ''}`}
                                    >
                                        <td 
                                            className="px-6 py-4 whitespace-nowrap"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedItems.includes(document.id)}
                                                onChange={() => onSelectItem(document.id)}
                                                className="h-4 w-4 text-blue-600 border-gray-300 
                                                    rounded focus:ring-blue-500 cursor-pointer"
                                            />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <FileText className="h-5 w-5 text-gray-400 mr-2" />
                                                <div className="text-sm font-medium text-gray-900 hover:text-green-700 transition-colors">
                                                    {document.name}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 inline-flex text-xs leading-5 
                                                font-semibold rounded-full bg-blue-100 text-blue-800 
                                                capitalize">
                                                {document.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {document.property?.title ||
                                                    document.tenant?.name || 'General'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {((document.file_size || 0) / 1024 / 1024).toFixed(2)} MB
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {new Date(document.created_at).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td 
                                            className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <div className="flex items-center justify-end space-x-3">
                                                <button
                                                    onClick={() => onPreview(document)}
                                                    className="text-green-600 hover:text-green-900"
                                                    title="Preview"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </button>

                                                <button
                                                    onClick={() => {
                                                        dispatch(setEditingItem(document));
                                                        dispatch(setShowForm(true));
                                                    }}
                                                    className="text-primary-600 hover:text-primary-900"
                                                    title="Edit"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </button>

                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onDelete(document.id)}
                                                        className={`${isReadOnly ? 'text-gray-300 cursor-not-allowed' : 'text-red-600 hover:text-red-900'}`}
                                                        title={isReadOnly ? "Delete (Locked)" : "Delete"}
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
                )
                }
            </div >
        </div >
    )
}

export default DocumentsTable
