import React, { useState } from 'react'
import { Users, Home, CreditCard, Wrench, Eye, EyeOff, CheckCircle, Clock, AlertCircle, RefreshCw } from 'lucide-react'
import SegmentedToggle from '../Common/SegmentedToggle'

const TenantPortalManagement = ({ tenants = [], leases = [], payments = [], maintenanceRequests = [], onRefresh }) => {
  const [selectedTenant, setSelectedTenant] = useState(null)
  const [showInactive, setShowInactive] = useState(false)

  const tenantOptions = [
    { label: 'Active', value: false, icon: CheckCircle },
    { label: 'All', value: true, icon: Users }
  ]

  const getTenantStats = (tenantId) => {
    const tenantLeases = leases.filter(lease => lease.tenant_id === tenantId)
    const tenantPayments = payments.filter(payment => payment.tenant_id === tenantId)
    const tenantMaintenance = maintenanceRequests.filter(request =>
      request.tenant_id === tenantId
    )

    return {
      activeLeases: tenantLeases.filter(lease => lease.status === 'active').length,
      totalPayments: tenantPayments.length,
      pendingPayments: tenantPayments.filter(payment =>
        payment.status === 'pending' || payment.status === 'overdue'
      ).length,
      maintenanceRequests: tenantMaintenance.length,
      openMaintenance: tenantMaintenance.filter(request =>
        request.status === 'new' || request.status === 'in_progress'
      ).length
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString()
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800'
      case 'overdue':
        return 'bg-red-100 text-red-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'in_progress':
        return 'bg-blue-100 text-blue-800'
      case 'new':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Tenant Portal Management</h1>
          <p className="text-gray-600">Monitor and manage tenant portal activities</p>
        </div>
        <div className="flex items-center justify-between w-full sm:w-auto gap-4">
          <SegmentedToggle
            options={tenantOptions}
            value={showInactive}
            onChange={setShowInactive}
            className="flex-1 sm:flex-none sm:w-48"
          />

          <button
            onClick={onRefresh}
            className="p-2.5 bg-white border border-gray-300 rounded-xl hover:bg-gray-50
              text-gray-700 transition-all active:scale-95 shadow-sm shrink-0"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Tenant Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tenants.filter(tenant => {
          if (showInactive) return true
          const stats = getTenantStats(tenant.id)
          return stats.activeLeases > 0
        }).map((tenant) => {
          const stats = getTenantStats(tenant.id)
          const isActive = stats.activeLeases > 0
          return (
            <div key={tenant.id} className={`bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 ${!isActive ? 'opacity-80 border-dashed border-2 border-gray-200' : ''}`}>
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center flex-1 min-w-0">
                    <div className={`h-12 w-12 rounded-full flex items-center justify-center mr-4 shrink-0 ${isActive ? 'bg-blue-100' : 'bg-gray-100'}`}>
                      <Users className={`h-6 w-6 ${isActive ? 'text-blue-600' : 'text-gray-400'}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-gray-900 truncate">{tenant.name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {isActive ? 'Active' : 'Former'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 truncate">{tenant.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedTenant(
                      selectedTenant?.id === tenant.id ? null : tenant
                    )}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    {selectedTenant?.id === tenant.id ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center">
                    <Home className="h-4 w-4 text-green-600 mr-2" />
                    <span>{stats.activeLeases} Active Lease{stats.activeLeases !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center">
                    <CreditCard className="h-4 w-4 text-orange-600 mr-2" />
                    <span>
                      {stats.pendingPayments} Pending Payment{stats.pendingPayments !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Wrench className="h-4 w-4 text-blue-600 mr-2" />
                    <span>{stats.openMaintenance} Open Request{stats.openMaintenance !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="flex items-center">
                    <CheckCircle className="h-4 w-4 text-gray-600 mr-2" />
                    <span>{stats.totalPayments} Total Payment{stats.totalPayments !== 1 ? 's' : ''}</span>
                  </div>
                </div>

                {tenant.phone && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-sm text-gray-600">📞 {tenant.phone}</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Detailed View */}
      {selectedTenant && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {selectedTenant.name}'s Portal Activity
            </h2>
            <button
              onClick={() => setSelectedTenant(null)}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 
                rounded-lg transition-colors"
            >
              <EyeOff className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Active Leases */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Active Leases</h3>
              {leases.filter(l => l.tenant_id === selectedTenant.id && l.status === 'active').length === 0 ? (
                <p className="text-gray-500">No active leases</p>
              ) : (
                <div className="space-y-3">
                  {leases
                    .filter(l => l.tenant_id === selectedTenant.id && l.status === 'active')
                    .map((lease) => (
                      <div key={lease.id} className="border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900">{lease.property?.title}</h4>
                        <p className="text-sm text-gray-600 mb-2">{lease.property?.address}</p>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500">Rent: ${lease.monthly_rent}/month</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium \n                            ${getStatusColor(lease.status)}`}>
                            {lease.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          {formatDate(lease.start_date)} - {formatDate(lease.end_date)}
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Recent Payments */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Payments</h3>
              {payments.filter(p => p.tenant_id === selectedTenant.id).length === 0 ? (
                <p className="text-gray-500">No payment records</p>
              ) : (
                <div className="space-y-3">
                  {payments
                    .filter(p => p.tenant_id === selectedTenant.id)
                    .slice(0, 5)
                    .map((payment) => (
                      <div key={payment.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <span className="font-medium text-gray-900">${payment.amount}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium \n                            ${getStatusColor(payment.status)}`}>
                            {payment.status}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p>Due: {formatDate(payment.due_date)}</p>
                          {payment.paid_date && (
                            <p>Paid: {formatDate(payment.paid_date)}</p>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>

            {/* Maintenance Requests */}
            <div className="lg:col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Maintenance Requests</h3>
              {maintenanceRequests.filter(r => r.tenant_id === selectedTenant.id).length === 0 ? (
                <p className="text-gray-500">No maintenance requests</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {maintenanceRequests
                    .filter(r => r.tenant_id === selectedTenant.id)
                    .slice(0, 4)
                    .map((request) => (
                      <div key={request.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium text-gray-900">{request.title}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium \n                            ${getStatusColor(request.status)}`}>
                            {request.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{request.description}</p>
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Priority: {request.priority}</span>
                          <span>{formatDate(request.created_at)}</span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Summary Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Portal Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">
              {tenants.filter(t => t.status === 'active' || !t.status).length}
            </div>
            <div className="text-sm text-gray-500">Active Tenants</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {leases.filter(lease => lease.status === 'active').length}
            </div>
            <div className="text-sm text-gray-500">Active Leases</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">
              {payments.filter(payment =>
                payment.status === 'pending' || payment.status === 'overdue'
              ).length}
            </div>
            <div className="text-sm text-gray-500">Pending Payments</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-red-600">
              {maintenanceRequests.filter(request =>
                request.status === 'new' || request.status === 'in_progress'
              ).length}
            </div>
            <div className="text-sm text-gray-500">Open Requests</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TenantPortalManagement