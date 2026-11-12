import React, { useEffect, useState } from 'react'
import { useAdmin } from '../contexts/AdminContext'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import {
  Users,
  Home,
  FileText,
  DollarSign,
  TrendingUp,
  Activity,
  Settings,
  Shield,
  BarChart3,
  UserCheck,
  Building2,
  AlertCircle,
  CheckCircle,
  Clock
} from 'lucide-react'

const AdminDashboard = () => {
  const { isAdmin, loading: adminLoading, adminUser } = useAdmin()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('overview')
  const [stats, setStats] = useState(null)
  const [landlords, setLandlords] = useState([])
  const [tenants, setTenants] = useState([])
  const [activityLogs, setActivityLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!adminLoading && !isAdmin) {
      navigate('/dashboard')
    }
  }, [isAdmin, adminLoading, navigate])

  useEffect(() => {
    if (isAdmin) {
      fetchData()
    }
  }, [isAdmin, activeTab])

  const fetchData = async () => {
    setLoading(true)
    try {
      if (activeTab === 'overview') {
        await fetchStatistics()
      } else if (activeTab === 'landlords') {
        await fetchLandlords()
      } else if (activeTab === 'tenants') {
        await fetchTenants()
      } else if (activeTab === 'activity') {
        await fetchActivityLogs()
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStatistics = async () => {
    const { data, error } = await supabase.rpc('get_platform_statistics')
    if (!error && data) {
      setStats(data)
    }
  }

  const fetchLandlords = async () => {
    const { data, error } = await supabase
      .from('properties')
      .select('owner_id')

    if (!error && data) {
      const uniqueLandlords = [...new Set(data.map(p => p.owner_id))]

      const landlordDetails = await Promise.all(
        uniqueLandlords.map(async (ownerId) => {
          const { data: properties } = await supabase
            .from('properties')
            .select('*')
            .eq('owner_id', ownerId)

          const { data: tenants } = await supabase
            .from('tenants')
            .select('id')
            .eq('owner_id', ownerId)

          const { data: payments } = await supabase
            .from('payments')
            .select('amount')
            .eq('owner_id', ownerId)
            .eq('status', 'paid')

          const totalRevenue = payments?.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0) || 0

          return {
            id: ownerId,
            propertiesCount: properties?.length || 0,
            tenantsCount: tenants?.length || 0,
            totalRevenue,
            joinedDate: properties?.[0]?.created_at || new Date()
          }
        })
      )

      setLandlords(landlordDetails)
    }
  }

  const fetchTenants = async () => {
    const { data, error } = await supabase
      .from('tenants')
      .select(`
        *,
        leases!inner(
          id,
          property_id,
          status,
          monthly_rent,
          properties(title)
        )
      `)
      .order('created_at', { ascending: false })

    if (!error && data) {
      setTenants(data)
    }
  }

  const fetchActivityLogs = async () => {
    const { data, error } = await supabase
      .from('admin_activity_logs')
      .select(`
        *,
        admin_users(name, email, role)
      `)
      .order('created_at', { ascending: false })
      .limit(50)

    if (!error && data) {
      setActivityLogs(data)
    }
  }

  if (adminLoading || !isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Shield className="h-8 w-8" />
              <div>
                <h1 className="text-2xl font-bold">Admin Portal</h1>
                <p className="text-blue-100 text-sm">Platform Management Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium">{adminUser?.name}</p>
                <p className="text-xs text-blue-200">{adminUser?.role}</p>
              </div>
              <button
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg transition-colors text-sm font-medium"
              >
                Back to App
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8 overflow-x-auto">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'landlords', label: 'Landlords', icon: UserCheck },
              { id: 'tenants', label: 'Tenants', icon: Users },
              { id: 'activity', label: 'Activity Logs', icon: Activity }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3 py-4 border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span className="font-medium">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && <OverviewTab stats={stats} />}
            {activeTab === 'landlords' && <LandlordsTab landlords={landlords} />}
            {activeTab === 'tenants' && <TenantsTab tenants={tenants} />}
            {activeTab === 'activity' && <ActivityTab logs={activityLogs} />}
          </>
        )}
      </div>
    </div>
  )
}

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => (
  <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-600 mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
      <div className={`p-4 rounded-full ${color}`}>
        <Icon className="h-8 w-8 text-white" />
      </div>
    </div>
  </div>
)

const OverviewTab = ({ stats }) => {
  if (!stats) return null

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Platform Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Landlords"
            value={stats.total_landlords}
            icon={UserCheck}
            color="bg-blue-500"
          />
          <StatCard
            title="Total Tenants"
            value={stats.total_tenants}
            icon={Users}
            color="bg-green-500"
          />
          <StatCard
            title="Total Properties"
            value={stats.total_properties}
            icon={Home}
            color="bg-purple-500"
          />
          <StatCard
            title="Active Leases"
            value={stats.active_leases}
            subtitle={`of ${stats.total_leases} total`}
            icon={FileText}
            color="bg-orange-500"
          />
          <StatCard
            title="Total Revenue"
            value={`$${stats.total_revenue.toLocaleString()}`}
            icon={DollarSign}
            color="bg-emerald-500"
          />
          <StatCard
            title="Pending Payments"
            value={stats.pending_payments}
            subtitle={`of ${stats.total_payments} total`}
            icon={Clock}
            color="bg-yellow-500"
          />
          <StatCard
            title="Maintenance Requests"
            value={stats.maintenance_requests}
            subtitle={`${stats.open_maintenance} open`}
            icon={AlertCircle}
            color="bg-red-500"
          />
          <StatCard
            title="Total Documents"
            value={stats.total_documents}
            icon={FileText}
            color="bg-indigo-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start space-x-3">
            <CheckCircle className="h-5 w-5 text-green-500 mt-1" />
            <div>
              <p className="font-medium text-gray-900">Occupancy Rate</p>
              <p className="text-2xl font-bold text-green-600">
                {stats.total_properties > 0
                  ? ((stats.active_leases / stats.total_properties) * 100).toFixed(1)
                  : 0}%
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <TrendingUp className="h-5 w-5 text-blue-500 mt-1" />
            <div>
              <p className="font-medium text-gray-900">Avg Properties/Landlord</p>
              <p className="text-2xl font-bold text-blue-600">
                {stats.total_landlords > 0
                  ? (stats.total_properties / stats.total_landlords).toFixed(1)
                  : 0}
              </p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <Building2 className="h-5 w-5 text-purple-500 mt-1" />
            <div>
              <p className="font-medium text-gray-900">Avg Revenue/Property</p>
              <p className="text-2xl font-bold text-purple-600">
                ${stats.total_properties > 0
                  ? (stats.total_revenue / stats.total_properties).toFixed(0)
                  : 0}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const LandlordsTab = ({ landlords }) => (
  <div>
    <h2 className="text-2xl font-bold text-gray-900 mb-6">Landlord Management</h2>
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Landlord ID
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Properties
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Tenants
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Total Revenue
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Joined Date
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {landlords.map((landlord) => (
              <tr key={landlord.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                  {landlord.id.slice(0, 8)}...
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {landlord.propertiesCount}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {landlord.tenantsCount}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                  ${landlord.totalRevenue.toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(landlord.joinedDate).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)

const TenantsTab = ({ tenants }) => (
  <div>
    <h2 className="text-2xl font-bold text-gray-900 mb-6">Tenant Overview</h2>
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Email
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Property
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Monthly Rent
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {tenants.map((tenant) => (
              <tr key={tenant.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {tenant.name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {tenant.email}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {tenant.leases?.[0]?.properties?.title || 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  ${tenant.leases?.[0]?.monthly_rent || 0}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    tenant.leases?.[0]?.status === 'active'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {tenant.leases?.[0]?.status || 'no lease'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)

const ActivityTab = ({ logs }) => (
  <div>
    <h2 className="text-2xl font-bold text-gray-900 mb-6">Activity Logs</h2>
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <div className="divide-y divide-gray-200">
        {logs.map((log) => (
          <div key={log.id} className="p-6 hover:bg-gray-50">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3">
                  <Activity className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {log.action_type.replace(/_/g, ' ')}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      by {log.admin_users?.name} ({log.admin_users?.role})
                    </p>
                  </div>
                </div>
                <div className="mt-2 ml-8 text-sm text-gray-600">
                  Resource: <span className="font-medium">{log.resource_type}</span>
                  {log.resource_id && (
                    <span className="ml-2 font-mono text-xs">ID: {log.resource_id.slice(0, 8)}...</span>
                  )}
                </div>
              </div>
              <div className="text-right text-sm text-gray-500">
                {new Date(log.created_at).toLocaleString()}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
)

export default AdminDashboard
