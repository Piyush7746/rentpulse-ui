import React from 'react'
import { Home, User, RefreshCw, History } from 'lucide-react'
import { useHistoryLogic } from '../../hooks/useHistoryLogic'
import HistoryFilters from './HistoryFilters'
import HistoryTable from './HistoryTable'
import Pagination from './Pagination'
import SegmentedToggle from '../Common/SegmentedToggle'

const HistoryView = () => {
  const logic = useHistoryLogic()
  const {
    history,
    properties,
    tenants,
    activeTab,
    setActiveTab,
    selectedProperty,
    setSelectedProperty,
    selectedTenant,
    setSelectedTenant,
    activityFilter,
    setActivityFilter,
    searchTerm,
    setSearchTerm,
    dateRange,
    setDateRange,
    currentPage,
    setCurrentPage,
    currentRecords,
    totalPages,
    filteredData,
    currentData,
    indexOfFirstRecord,
    indexOfLastRecord,
    activityTypes,
    handleRefresh
  } = logic

  const historyTabs = [
    { label: 'Property History', value: 'property', icon: Home },
    { label: 'Tenant History', value: 'tenant', icon: User }
  ]

  const formatDate = (ds) => {
    const d = new Date(ds)
    return {
      date: d.toLocaleDateString(),
      time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedProperty('')
    setSelectedTenant('')
    setActivityFilter('')
    setDateRange('all')
  }

  return (
    <div className="space-y-6">
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Activity History</h1>
          <p className="text-gray-600">Track all property and tenant activities over time</p>
        </div>
        <button
          onClick={handleRefresh}
          className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 
            text-gray-700 transition-colors"
          title="Refresh History"
        >
          <RefreshCw className="h-5 w-5" />
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-4 border-b border-gray-200 bg-gray-50/50 flex justify-center sm:justify-start">
          <SegmentedToggle
            options={historyTabs}
            value={activeTab}
            onChange={setActiveTab}
            className="w-full sm:w-80"
          />
        </div>

        <HistoryFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          activeTab={activeTab}
          selectedProperty={selectedProperty}
          setSelectedProperty={setSelectedProperty}
          selectedTenant={selectedTenant}
          setSelectedTenant={setSelectedTenant}
          properties={properties.items}
          tenants={tenants.items}
          activityFilter={activityFilter}
          setActivityFilter={setActivityFilter}
          activityTypes={activityTypes}
          dateRange={dateRange}
          setDateRange={setDateRange}
          onClear={clearFilters}
        />

        {filteredData.length === 0 && !history.loading ? (
          <div className="text-center py-12">
            <History className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No History Found</h3>
            <p className="text-gray-500">
              {currentData.length === 0
                ? 'No activity records yet.'
                : 'No activities match your filters.'}
            </p>
          </div>
        ) : (
          <>
            <HistoryTable
              loading={history.loading}
              records={currentRecords}
              activeTab={activeTab}
              formatDate={formatDate}
            />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalResults={filteredData.length}
              recordsPerPage={50}
              indexOfFirstRecord={indexOfFirstRecord}
              indexOfLastRecord={indexOfLastRecord}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
    </div>
  )
}

export default HistoryView