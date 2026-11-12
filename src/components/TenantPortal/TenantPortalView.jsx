import React, { useState } from 'react'
import { User, Calendar, LayoutDashboard, CreditCard, Wrench } from 'lucide-react'
import { useTenantPortalLogic } from '../../hooks/useTenantPortalLogic'
import TenantPortalHeader from './TenantPortalHeader'
import TenantPortalTabs from './TenantPortalTabs'
import MessageModal from '../Common/MessageModal'
import DocumentPreview from '../Documents/DocumentPreview'
import ActiveLeasesSection from './Sections/ActiveLeasesSection'
import PaymentHistorySection from './Sections/PaymentHistorySection'
import MaintenanceRequestsSection from './Sections/MaintenanceRequestsSection'
import PortalDocumentsSection from './Sections/PortalDocumentsSection'
import MaintenanceRequestModal from './Sections/MaintenanceRequestModal'
import PaymentModal from './Sections/PaymentModal'
import PaymentsTab from './Tabs/PaymentsTab'
import MaintenanceTab from './Tabs/MaintenanceTab'
import RentalHistoryTab from './Tabs/RentalHistoryTab'
import { hideMessageModal } from '../../store/slices/uiSlice'
import { useSelector } from 'react-redux'

const TenantPortalView = () => {
  const logic = useTenantPortalLogic()
  const {
    user,
    tenantData,
    activeLeases,
    payments,
    maintenanceRequests,
    documents,
    complianceChecklist,
    documentRequests,
    fetchTenantData,
    loading,
    showMaintenanceForm,
    setShowMaintenanceForm,
    newMaintenanceRequest,
    setNewMaintenanceRequest,
    processingPayment,
    editingRequest,
    leaseDocuments,
    viewingDocument,
    setViewingDocument,
    handleStripePayment,
    handleSubmitMaintenanceRequest,
    handleCancelRequest,
    handleEditRequest,
    handleDeleteRequest,
    handleCancelPayment
  } = logic
  const messageModal = useSelector(state => state.ui.messageModal)
  const dispatch = logic.dispatch
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')

  const formatDate = (ds) => new Date(ds).toLocaleDateString()
  const getStatusColor = (s) =>
    s === 'paid' ? 'bg-green-100 text-green-800 border-green-200' :
      s === 'overdue' ? 'bg-red-100 text-red-800 border-red-200' :
        'bg-gray-100 text-gray-800 border-gray-200'

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!tenantData) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <TenantPortalHeader />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full glass-card rounded-2xl p-8 text-center animate-fade-in">
            <User className="h-16 w-16 mx-auto text-primary-600 mb-4 opacity-50" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Found</h3>
            <p className="text-gray-500 mb-6">
              Your email ({user.email}) is not associated with any tenant profile.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2 bg-primary-gradient text-white rounded-xl font-medium premium-card"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    )
  }

  const pendingPayment = payments.find(p => p.status === 'pending' || p.status === 'overdue')

  const renderContent = () => {
    switch (activeTab) {
      case 'payments':
        return (
          <PaymentsTab
            payments={payments}
            onPayRentClick={() => setShowPaymentModal(true)}
            formatDate={formatDate}
            getStatusColor={getStatusColor}
          />
        )
      case 'maintenance':
        return (
          <MaintenanceTab
            requests={maintenanceRequests}
            onAdd={() => setShowMaintenanceForm(true)}
            onEdit={handleEditRequest}
            onDelete={handleDeleteRequest}
            formatDate={formatDate}
          />
        )
      case 'rental-history':
        return <RentalHistoryTab />
      case 'documents':
        return (
          <PortalDocumentsSection
            documents={documents}
            complianceChecklist={complianceChecklist}
            documentRequests={documentRequests}
            onView={setViewingDocument}
            formatDate={formatDate}
            onRefresh={fetchTenantData}
          />
        )
      default:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <ActiveLeasesSection
                activeLeases={activeLeases}
                leaseDocuments={leaseDocuments}
                onViewDocument={setViewingDocument}
                formatDate={formatDate}
              />
              <PaymentHistorySection
                payments={payments.slice(0, 5)}
                onPayRentClick={() => setShowPaymentModal(true)}
                formatDate={formatDate}
                getStatusColor={getStatusColor}
              />
            </div>
            <div className="space-y-8">
              <div className="glass-card rounded-2xl p-6 premium-card">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-primary-600" />
                  Profile Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Full Name</label>
                    <p className="font-medium text-gray-900">{tenantData.name}</p>
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Email Address</label>
                    <p className="font-medium text-gray-900 truncate">{tenantData.email}</p>
                  </div>
                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-sm">
                    <span className="text-gray-500">Member Status</span>
                    <span className="text-primary-600 font-bold">Active Tenant</span>
                  </div>
                </div>
              </div>
              <MaintenanceRequestsSection
                requests={maintenanceRequests.slice(0, 3)}
                onAdd={() => setShowMaintenanceForm(true)}
                onEdit={handleEditRequest}
                onDelete={handleDeleteRequest}
                formatDate={formatDate}
              />
              <PortalDocumentsSection
                documents={documents}
                complianceChecklist={complianceChecklist}
                documentRequests={documentRequests}
                onView={setViewingDocument}
                formatDate={formatDate}
                onRefresh={fetchTenantData}
              />
            </div>
          </div>
        )
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      <TenantPortalHeader />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-dark-900 text-white pb-32">
        <div className="absolute inset-0 bg-primary-gradient opacity-10 blur-3xl -z-0 transform scale-150"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
            <div className="space-y-4 animate-fade-in">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
                Welcome, <span className="text-primary-400">{tenantData.name}</span>!
              </h2>
              <p className="text-gray-400 text-lg max-w-xl">
                Manage your home, view documents, and handle payments with ease.
              </p>
            </div>

            {pendingPayment && (
              <div className="glass-card bg-white/10 border-white/10 rounded-2xl p-6 flex-shrink-0 md:w-80 animate-slide-in-right shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-primary-300 text-xs font-bold uppercase tracking-wider">Next Payment</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${pendingPayment.status === 'overdue' ? 'bg-red-500' : 'bg-primary-500'}`}>
                    {pendingPayment.status}
                  </span>
                </div>
                <div className="mb-6">
                  <div className="text-3xl font-bold mb-1">${pendingPayment.amount}</div>
                  <div className="text-gray-400 text-xs flex items-center">
                    <Calendar className="h-3 w-3 mr-1" />
                    Due {formatDate(pendingPayment.due_date)}
                  </div>
                </div>
                <button
                  onClick={() => handleStripePayment(pendingPayment)}
                  disabled={processingPayment === pendingPayment.id}
                  className="w-full py-3 bg-white text-dark-900 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-50 transition-colors disabled:opacity-50 premium-card"
                >
                  {processingPayment === pendingPayment.id ? (
                    <div className="animate-spin h-5 w-5 border-2 border-dark-900 border-t-transparent rounded-full" />
                  ) : (
                    <>
                      <span>Pay with Stripe</span>
                      <span className="text-xl">→</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <TenantPortalTabs activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 relative z-20">
        {renderContent()}
      </div>

      <MaintenanceRequestModal
        isOpen={showMaintenanceForm}
        onClose={() => {
          setShowMaintenanceForm(false);
          logic.setEditingRequest(null)
        }}
        onSubmit={handleSubmitMaintenanceRequest}
        editingRequest={editingRequest}
        requestData={newMaintenanceRequest}
        onChange={(e) => setNewMaintenanceRequest(p => ({ ...p, [e.target.name]: e.target.value }))}
      />

      <MessageModal
        isOpen={messageModal.isOpen}
        type={messageModal.type}
        title={messageModal.title}
        message={messageModal.message}
        onClose={() => dispatch(hideMessageModal())}
        onConfirm={messageModal.onConfirm}
      />

      {viewingDocument && (
        <DocumentPreview document={viewingDocument} onClose={() => setViewingDocument(null)} />
      )}

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        payments={payments}
        activeLeases={activeLeases}
        onPay={handleStripePayment}
        onCancelPayment={handleCancelPayment}
        processingPayment={processingPayment}
      />
    </div>
  )
}

export default TenantPortalView