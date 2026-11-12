import React from 'react'
import { Search } from 'lucide-react'

const HistoryFilters = ({
    searchTerm,
    setSearchTerm,
    activeTab,
    selectedProperty,
    setSelectedProperty,
    selectedTenant,
    setSelectedTenant,
    properties,
    tenants,
    activityFilter,
    setActivityFilter,
    activityTypes,
    dateRange,
    setDateRange,
    onClear
}) => (
    <div className="p-6 border-b border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 
                    text-gray-400" />
                <input
                    type="text"
                    placeholder="Search activities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg"
                />
            </div>
            {activeTab === 'property' ? (
                <select
                    value={selectedProperty}
                    onChange={(e) => setSelectedProperty(e.target.value)}
                    className="px-3 py-2 border rounded-lg"
                >
                    <option value="">All Properties</option>
                    {properties.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
            ) : (
                <select
                    value={selectedTenant}
                    onChange={(e) => setSelectedTenant(e.target.value)}
                    className="px-3 py-2 border rounded-lg"
                >
                    <option value="">All Tenants</option>
                    {tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
            )}
            <select
                value={activityFilter}
                onChange={(e) => setActivityFilter(e.target.value)}
                className="px-3 py-2 border rounded-lg"
            >
                <option value="">All Activities</option>
                {activityTypes.map(t => (
                    <option key={t} value={t}>
                        {t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </option>
                ))}
            </select>
            <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-3 py-2 border rounded-lg"
            >
                <option value="all">All Time</option>
                <option value="7days">Last 7 Days</option>
                <option value="30days">Last 30 Days</option>
                <option value="90days">Last 90 Days</option>
            </select>
            <button
                onClick={onClear}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg"
            >
                Clear Filters
            </button>
        </div>
    </div>
)

export default HistoryFilters
