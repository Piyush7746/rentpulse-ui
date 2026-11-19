import React, { useState } from 'react'
import { useAppDispatch, useAppState } from '../../../state/AppStateProvider'
import { Plus, Search, Home, Edit, Trash2, RefreshCw, Globe, Eye, EyeOff, CheckCircle, XCircle, ChevronDown, Building2 } from 'lucide-react'
import { setSearchTerm, setEditingItem, setShowForm } from '../../../state/ui'
import Tooltip from '../../Common/Tooltip'
import TableRowSkeleton from '../../Common/TableRowSkeleton'
import SegmentedToggle from '../../Common/SegmentedToggle'
import PropertyDetailModal from '../../Properties/PropertyDetailModal'

const PropertiesTable = ({
    properties,
    loading,
    selectedItems,
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onEdit,
    onDelete,
    onAdd,
    onRefresh,
    onTogglePublic,
    onBulkTogglePublic,
    onToggleAvailability,
    onBulkToggleAvailability,
    onViewMultiUnit,
    isReadOnly
}) => {
    const dispatch = useAppDispatch()
    const searchTerm = useAppState('ui').searchTerm
    const [showStatusMenu, setShowStatusMenu] = useState(false)
    const [showAvailabilityMenu, setShowAvailabilityMenu] = useState(false)
    const [detailProperty, setDetailProperty] = useState(null)

    const isMultiUnit = (property) =>
        property.property_structure === 'multi-unit' ||
        property.type === 'apartment_building' ||
        property.type === 'multi_family'

    return (
        <div className="bg-white rounded-xl shadow-md">
            <div className="p-4 sm:p-6 border-b border-gray-200">
                <div className="flex flex-col space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <h2 className="text-xl font-bold text-gray-900 whitespace-nowrap">Properties</h2>
                        <div className="flex items-center justify-end gap-2">
                            <button
                                onClick={onRefresh}
                                className="p-2 bg-white border border-gray-300 rounded-lg 
                                    hover:bg-gray-50 text-gray-700 transition-colors"
                                title="Refresh"
                                aria-label="Refresh properties"
                            >
                                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                            </button>

                            <Tooltip
                                text={isReadOnly ? "Subscription ended. Upgrade to add properties." : ""}
                                disabled={!isReadOnly}
                                position="bottom"
                            >
                                <button
                                    onClick={() => !isReadOnly && onAdd()}
                                    className={`inline-flex items-center justify-center p-2 sm:px-4 sm:py-2 
                                        ${isReadOnly
                                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                            : 'bg-primary-gradient text-white rounded-lg hover:brightness-110 shadow-lg shadow-green-900/20'} 
                                        transition-all rounded-lg`}
                                    title={isReadOnly ? "Add Property (Locked)" : "Add Property"}
                                >
                                    <Plus className="h-4 w-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Add Property</span>
                                </button>
                            </Tooltip>
                        </div>
                    </div>

                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 
                            h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search properties..."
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
                    <div className="px-4 sm:px-6 py-3 sm:py-4 bg-gray-50 border-b border-gray-200">
                        {/* Mobile: Stack vertically, Desktop: Side by side */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            {/* Selection Info */}
                            <div className="flex items-center justify-between sm:justify-start gap-3 sm:gap-4">
                                <span className="text-sm font-medium text-gray-700">
                                    {selectedItems.length} selected
                                </span>
                                <button
                                    onClick={() => onSelectAll([])}
                                    className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
                                >
                                    Clear
                                </button>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2 flex-wrap">
                                {/* Status Dropdown */}
                                <div className="relative">
                                    <Tooltip
                                        text={isReadOnly ? "Subscription ended. Upgrade to modify." : ""}
                                        disabled={!isReadOnly}
                                        position="bottom"
                                    >
                                        <button
                                            onClick={() => !isReadOnly && setShowStatusMenu(!showStatusMenu)}
                                            className={`inline-flex items-center px-3 py-1.5 text-sm font-medium border rounded-md transition-all ${isReadOnly
                                                ? 'bg-white border-gray-200 text-gray-400 cursor-not-allowed'
                                                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'} 
                                                gap-1.5 shadow-sm`}
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            <span className="hidden xs:inline">Visibility</span>
                                            <ChevronDown className="h-3 w-3" />
                                        </button>
                                    </Tooltip>
                                    {showStatusMenu && !isReadOnly && (
                                        <div className="absolute top-full left-0 mt-1 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50 min-w-[160px]">
                                            <button
                                                onClick={() => {
                                                    onBulkTogglePublic(selectedItems, true);
                                                    setShowStatusMenu(false);
                                                }}
                                                className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700 transition-colors"
                                            >
                                                <Eye className="h-3.5 w-3.5 text-gray-500" />
                                                Make Public
                                            </button>
                                            <button
                                                onClick={() => {
                                                    onBulkTogglePublic(selectedItems, false);
                                                    setShowStatusMenu(false);
                                                }}
                                                className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700 transition-colors"
                                            >
                                                <EyeOff className="h-3.5 w-3.5 text-gray-500" />
                                                Make Private
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Availability Dropdown */}
                                <div className="relative">
                                    <Tooltip
                                        text={isReadOnly ? "Subscription ended. Upgrade to modify." : ""}
                                        disabled={!isReadOnly}
                                        position="bottom"
                                    >
                                        <button
                                            onClick={() => !isReadOnly && setShowAvailabilityMenu(!showAvailabilityMenu)}
                                            className={`inline-flex items-center px-3 py-1.5 text-sm font-medium border rounded-md transition-all ${isReadOnly
                                                ? 'bg-white border-gray-200 text-gray-400 cursor-not-allowed'
                                                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'} 
                                                gap-1.5 shadow-sm`}
                                        >
                                            <CheckCircle className="h-3.5 w-3.5" />
                                            <span className="hidden xs:inline">Availability</span>
                                            <ChevronDown className="h-3 w-3" />
                                        </button>
                                    </Tooltip>
                                    {showAvailabilityMenu && !isReadOnly && (
                                        <div className="absolute top-full left-0 mt-1 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50 min-w-[180px]">
                                            <button
                                                onClick={() => {
                                                    onBulkToggleAvailability(selectedItems, true);
                                                    setShowAvailabilityMenu(false);
                                                }}
                                                className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700 transition-colors"
                                            >
                                                <CheckCircle className="h-3.5 w-3.5 text-gray-500" />
                                                Mark Available
                                            </button>
                                            <button
                                                onClick={() => {
                                                    onBulkToggleAvailability(selectedItems, false);
                                                    setShowAvailabilityMenu(false);
                                                }}
                                                className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700 transition-colors"
                                            >
                                                <XCircle className="h-3.5 w-3.5 text-gray-500" />
                                                Mark Unavailable
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Delete Button */}
                                <Tooltip
                                    text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                    disabled={!isReadOnly}
                                    position="bottom"
                                >
                                    <button
                                        onClick={() => !isReadOnly && onBulkDelete()}
                                        className={`inline-flex items-center px-3 py-1.5 text-sm font-medium border rounded-md transition-all ${isReadOnly
                                            ? 'bg-white border-gray-200 text-gray-400 cursor-not-allowed'
                                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-red-300 hover:text-red-600'} 
                                            gap-1.5 shadow-sm`}
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        <span className="hidden xs:inline">Delete</span>
                                    </button>
                                </Tooltip>
                            </div>
                        </div>
                    </div>
                )}

                {properties.length === 0 && !loading ? (
                    <div className="text-center py-12">
                        <Home className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                            No properties found
                        </h3>
                        <p className="text-gray-500 mb-6">
                            Try adjusting your search terms or add a new property.
                        </p>
                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Upgrade to add properties." : ""}
                            disabled={!isReadOnly}
                            position="bottom"
                        >
                            <button
                                onClick={() => !isReadOnly && onAdd()}
                                className={`inline-flex items-center px-4 py-2 ${isReadOnly
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                                    : 'bg-primary-gradient text-white hover:brightness-110 shadow-lg shadow-green-900/20'} 
                                    rounded-lg transition-all`}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Your First Property
                            </button>
                        </Tooltip>
                    </div>
                ) : (
                    <>
                        {/* Mobile/Tablet View (Cards) */}
                        <div className="lg:hidden">
                            {loading ? (
                                <div className="p-4 space-y-4">
                                    {[...Array(3)].map((_, i) => (
                                        <div key={i} className="animate-pulse flex flex-col space-y-2">
                                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                            <div className="h-8 bg-gray-200 rounded w-full"></div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                properties.map((property) => (
                                    <div
                                        key={property.id}
                                        onClick={() => setDetailProperty(property)}
                                        className={`p-5 border-b border-gray-200 hover:bg-slate-50 transition-colors cursor-pointer group
                                            ${selectedItems.includes(property.id) ? 'bg-blue-50/70' : ''}`}
                                    >
                                        {/* Header Row with Checkbox and Title */}
                                        <div className="flex items-start gap-3 mb-3">
                                            <div onClick={(e) => e.stopPropagation()}>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedItems.includes(property.id)}
                                                    onChange={() => onSelectItem(property.id)}
                                                    className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 mt-0.5"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-gray-900 text-base mb-1 truncate group-hover:text-primary-600 transition-colors">
                                                    {property.title}
                                                </h3>
                                                <p className="text-sm text-gray-500 line-clamp-1">{property.address}</p>
                                            </div>
                                        </div>

                                        {/* Property Type and Strategy Tags */}
                                        <div className="flex flex-wrap gap-2 mb-3">
                                            <span className="px-2.5 py-1 text-xs font-semibold rounded-md bg-blue-50 text-blue-700 border border-blue-200 capitalize">
                                                {property.type}
                                            </span>
                                            {property.rental_strategy && (
                                                <span className={`px-2.5 py-1 text-xs font-semibold rounded-md border capitalize
                                                    ${property.rental_strategy === 'room_wise'
                                                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                                                        : 'bg-green-50 text-green-700 border-green-200'}`}>
                                                    {property.rental_strategy === 'room_wise' ? 'Room Wise' : 'Whole Unit'}
                                                </span>
                                            )}
                                        </div>

                                        {/* Price and Details Row */}
                                        <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
                                            <div>
                                                <div className="text-xs text-gray-500 mb-0.5">Monthly Rent</div>
                                                <div className="text-xl font-bold text-gray-900">
                                                    ${property.rent?.toLocaleString()}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-xs text-gray-500 mb-0.5">Beds / Baths</div>
                                                <div className="text-base font-semibold text-gray-700">
                                                    {property.bedrooms || 0} / {property.bathrooms || 0}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Status Indicators - Segmented Toggle Design */}
                                        <div className="grid grid-cols-1 gap-3 mb-4" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex flex-col gap-1.5">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 ml-1">Visibility</span>
                                                <SegmentedToggle
                                                    options={[
                                                        { label: 'Private', value: false, icon: EyeOff },
                                                        { label: 'Public', value: true, icon: Eye }
                                                    ]}
                                                    value={property.is_public}
                                                    onChange={() => !isReadOnly && onTogglePublic(property)}
                                                />
                                            </div>
                                            <div className="flex flex-col gap-1.5">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 ml-1">Status</span>
                                                <SegmentedToggle
                                                    options={[
                                                        { label: 'Unavailable', value: false, icon: XCircle },
                                                        { label: 'Available', value: true, icon: CheckCircle }
                                                    ]}
                                                    value={property.is_available}
                                                    onChange={() => !isReadOnly && onToggleAvailability(property)}
                                                />
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                                            {isMultiUnit(property) && onViewMultiUnit && (
                                                <button
                                                    type="button"
                                                    onClick={() => onViewMultiUnit(property)}
                                                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border bg-white text-primary-600 border-primary-200 hover:bg-primary-50 transition-colors"
                                                >
                                                    <Building2 className="h-4 w-4" />
                                                    <span className="text-sm font-medium">View Complex</span>
                                                </button>
                                            )}
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
                                                disabled={!isReadOnly}
                                                position="top"
                                            >
                                                <button
                                                    onClick={() => !isReadOnly && onEdit(property)}
                                                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-colors ${isReadOnly
                                                        ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                                                        : 'bg-white text-blue-600 border-blue-200 hover:bg-blue-50'
                                                        }`}
                                                >
                                                    <Edit className="h-4 w-4" />
                                                    <span className="text-sm font-medium">Edit</span>
                                                </button>
                                            </Tooltip>
                                            <Tooltip
                                                text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                                disabled={!isReadOnly}
                                                position="top"
                                            >
                                                <button
                                                    onClick={() => !isReadOnly && onDelete(property.id)}
                                                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-colors ${isReadOnly
                                                        ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                                                        : 'bg-white text-red-600 border-red-200 hover:bg-red-50'
                                                        }`}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                    <span className="text-sm font-medium">Delete</span>
                                                </button>
                                            </Tooltip>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Desktop/Tablet View (Table) */}
                        <table className="hidden lg:table min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left w-12">
                                        <input
                                            type="checkbox"
                                            checked={selectedItems.length === properties.length &&
                                                properties.length > 0}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    onSelectAll(properties.map(p => p.id))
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
                                        Property
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Address
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Type
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Rent
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Beds/Baths
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Availability
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium 
                                        text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {loading && <TableRowSkeleton rows={5} columns={7} />}
                                {!loading && properties.map((property) => (
                                    <tr
                                        key={property.id}
                                        onClick={() => setDetailProperty(property)}
                                        className={`hover:bg-blue-50/50 cursor-pointer transition-colors group
                                            ${selectedItems.includes(property.id) ? 'bg-blue-50' : ''}`}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                            <input
                                                type="checkbox"
                                                checked={selectedItems.includes(property.id)}
                                                onChange={() => onSelectItem(property.id)}
                                                className="h-4 w-4 text-blue-600 border-gray-300 
                                                    rounded focus:ring-blue-500"
                                            />
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center">
                                                <Home className="h-5 w-5 text-gray-400 mr-2 flex-shrink-0 group-hover:text-blue-600 transition-colors" />
                                                <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors break-words" style={{ maxWidth: '200px' }}>
                                                    {property.title}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 break-words" style={{ maxWidth: '250px' }}>{property.street_address || property.address}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col gap-1">
                                                <span className="px-2 py-1 inline-flex text-xs leading-5 
                                                    font-semibold rounded-full bg-blue-100 text-blue-800 
                                                    capitalize w-fit">
                                                    {property.type}
                                                </span>
                                                {property.rental_strategy && (
                                                    <span className={`px-2 py-1 inline-flex text-xs leading-5 
                                                        font-semibold rounded-full capitalize w-fit
                                                        ${property.rental_strategy === 'room_wise'
                                                            ? 'bg-purple-100 text-purple-800'
                                                            : 'bg-green-100 text-green-800'}`}>
                                                        {property.rental_strategy === 'room_wise' ? 'Room Wise' : 'Whole Unit'}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-semibold text-gray-900">
                                                ${property.rent?.toLocaleString()}/mo
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {property.bedrooms || 0} bed / {property.bathrooms || 0} bath
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                            <button
                                                onClick={() => !isReadOnly && onTogglePublic(property)}
                                                className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all
                                                    ${property.is_public
                                                        ? 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100'
                                                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'}`}
                                                title={property.is_public ? "Click to unpublish" : "Click to publish"}
                                            >
                                                {property.is_public ? (
                                                    <>
                                                        <Eye className="h-4 w-4" />
                                                        <span className="text-xs font-bold">Public</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <EyeOff className="h-4 w-4" />
                                                        <span className="text-xs font-bold">Private</span>
                                                    </>
                                                )}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                                            <button
                                                onClick={() => !isReadOnly && onToggleAvailability(property)}
                                                className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all
                                                    ${property.is_available
                                                        ? 'bg-green-50 border-green-200 text-green-700 hover:bg-green-100'
                                                        : 'bg-red-50 border-red-200 text-red-700 hover:bg-red-100'}`}
                                                title={property.is_available ? "Mark as unavailable" : "Mark as available"}
                                            >
                                                {property.is_available ? (
                                                    <>
                                                        <CheckCircle className="h-4 w-4" />
                                                        <span className="text-xs font-bold">Available</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <XCircle className="h-4 w-4" />
                                                        <span className="text-xs font-bold">Unavailable</span>
                                                    </>
                                                )}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right 
                                            text-sm font-medium" onClick={(e) => e.stopPropagation()}>
                                            <div className="flex items-center justify-end space-x-2">
                                                {isMultiUnit(property) && onViewMultiUnit && (
                                                    <button
                                                        onClick={() => onViewMultiUnit(property)}
                                                        className="text-primary-600 hover:text-primary-900 p-1 rounded hover:bg-primary-50 transition-colors"
                                                        title="View Complex"
                                                    >
                                                        <Building2 className="h-5 w-5" />
                                                    </button>
                                                )}
                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to edit." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onEdit(property)}
                                                        className={`${isReadOnly
                                                            ? 'text-gray-400 cursor-not-allowed'
                                                            : 'text-blue-600 hover:text-blue-900'
                                                            }`}
                                                        title={!isReadOnly ? "Edit" : undefined}
                                                    >
                                                        <Edit className="h-5 w-5" />
                                                    </button>
                                                </Tooltip>
                                                <Tooltip
                                                    text={isReadOnly ? "Subscription ended. Upgrade to delete." : ""}
                                                    disabled={!isReadOnly}
                                                    position="left"
                                                >
                                                    <button
                                                        onClick={() => !isReadOnly && onDelete(property.id)}
                                                        className={`${isReadOnly
                                                            ? 'text-gray-400 cursor-not-allowed'
                                                            : 'text-red-600 hover:text-red-900'
                                                            }`}
                                                        title={!isReadOnly ? "Delete" : undefined}
                                                    >
                                                        <Trash2 className="h-5 w-5" />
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

            {/* Property Detail Modal */}
            <PropertyDetailModal
                isOpen={!!detailProperty}
                onClose={() => setDetailProperty(null)}
                property={detailProperty}
                onEdit={onEdit}
                onViewMultiUnit={onViewMultiUnit}
                isReadOnly={isReadOnly}
            />
        </div>
    )
}

export default PropertiesTable
