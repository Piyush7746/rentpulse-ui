import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { format } from 'date-fns'
import { AlertCircle } from 'lucide-react'

import { useDashboardLogic } from '../hooks/useDashboardLogic'
import {
  setActiveTab,
  setShowForm,
  setEditingItem,
  showErrorMessage,
  showConfirmMessage,
  showSuccessMessage,
  hideMessageModal,
  hidePricingModal,
} from '../store/slices/uiSlice'
import { fetchSubscription } from '../store/slices/subscriptionSlice'
import { fetchProperties } from '../store/slices/propertiesSlice'

import DashboardLayout from '../components/Layout/DashboardLayout'
import PropertyForm from '../components/Properties/PropertyForm'
import PropertyTypeChooser from '../components/Properties/PropertyTypeChooser'
import ApartmentSetupWizard from '../components/Properties/ApartmentSetupWizard'
import MultiUnitPropertyView from '../components/Properties/MultiUnitPropertyView'
import { propertiesService } from '../backend/services/properties'
import TenantForm from '../components/Tenants/TenantForm'
import LeaseForm from '../components/Leases/LeaseForm'
import PaymentForm from '../components/Payments/PaymentForm'
import MaintenanceForm from '../components/Maintenance/MaintenanceForm'
import DocumentForm from '../components/Documents/DocumentForm'
import DocumentPreview from '../components/Documents/DocumentPreview'
import SettingsView from '../components/Dashboard/SettingsView'
import TaxView from '../components/Dashboard/TaxView'
import ReportsView from '../components/Reports/ReportsView'
import PdfReviewModal from '../components/Leases/PdfReviewModal'
import RemindersView from '../components/Reminders/RemindersView'
import TenantPortalManagement from '../components/TenantPortal/TenantPortalManagement'
import ModernCalendar from '../components/Calendar/ModernCalendar'
import ApplicationsView from '../components/Applications/ApplicationsView'
import HistoryView from '../components/History/HistoryView'
import AnnouncementsView from '../components/Announcements/AnnouncementsView'
import MessageModal from '../components/Common/MessageModal'
import PricingModal from '../components/Common/PricingModal'
import {
  fetchApplications,
  updateApplicationStatus,
  deleteApplication
} from '../store/slices/applicationsSlice'

import DashboardOverview from '../components/Dashboard/Sections/DashboardOverview'
import PropertiesSection from '../components/Dashboard/Sections/PropertiesSection'
import TenantsSection from '../components/Dashboard/Sections/TenantsSection'
import LeasesSection from '../components/Dashboard/Sections/LeasesSection'
import PaymentsSection from '../components/Dashboard/Sections/PaymentsSection'
import MaintenanceSection from '../components/Dashboard/Sections/MaintenanceSection'
import DocumentsSection from '../components/Dashboard/Sections/DocumentsSection'
import DocumentComplianceCenter from '../components/Documents/DocumentComplianceCenter'
import ExpensesView from '../components/Reports/ExpensesView'
import RentalHistoryView from '../components/RentalHistory/RentalHistoryView'

const Dashboard = () => {
  const dispatch = useDispatch()
  const logic = useDashboardLogic()
  const [searchParams, setSearchParams] = useSearchParams()

  // Multi-unit property creation flow state
  const [showTypeChooser, setShowTypeChooser] = useState(false)
  const [showWizard, setShowWizard] = useState(false)

  // Multi-unit property detail view state
  const [viewingMultiUnitProperty, setViewingMultiUnitProperty] = useState(null)

  const {
    user, properties, tenants, leases, payments, maintenance, documents, expenses,
    applications, ui, selectedItems, isReviewingLease, setIsReviewingLease, isFinalizingLease,
    pendingLeaseData, landlordProfile, previewDocument, setPreviewDocument,
    currentTemplateUrl,
    pricingModal,
    subscription, checkLimit, getLimitStatus, isFeatureLocked, checkReadOnly,
    handleSelectItem, handleBulkDelete,
    handleSaveProperty, handleDeleteProperty, handleEditProperty,
    handleSaveTenant, handleDeleteTenant, handleEditTenant,
    handleSaveLease, handleFinalizeLease, handleDeleteLease, handleEditLease,
    handleSavePayment, handleDeletePayment, handleEditPayment, handleMarkPaid,
    handleSaveMaintenance, handleDeleteMaintenance, handleEditMaintenance, handleUpdateMaintenanceStatus,
    handleSaveDocument, handleDeleteDocument, handleEditDocument, handlePreviewDocument,
    handlePaymentPageChange, handlePaymentSort, handlePaymentFilterChange, paymentFilters
  } = logic

  // Reset multi-unit view when tab changes
  useEffect(() => {
    setViewingMultiUnitProperty(null);
  }, [ui?.activeTab]);

  const computedStats = {
    totalProperties: properties.items.length,
    activeTenants: tenants.items.filter(t => t.status === 'active' || !t.status).length,
    totalRevenue: payments.items
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + Number(p.amount), 0),
    monthlyRent: leases.items
      .filter(l => l.status === 'active' && l.signing_status === 'fully_signed')
      .reduce((sum, l) => sum + Number(l.monthly_rent || 0), 0),
    pendingPayments: payments.items.filter(p => p.status === 'pending').length,
    openMaintenance: maintenance.items.filter(m => m.status !== 'completed' && m.status !== 'cancelled').length,
    occupancyRate: properties.items.length > 0
      ? Math.round((leases.items.filter(l => l.status === 'active' && l.signing_status === 'fully_signed').length /
        properties.items.length) * 100)
      : 0,
    expiringLeases: leases.items.filter(l => {
      if (l.status !== 'active' || !l.end_date) return false
      const endDate = new Date(l.end_date)
      const thirtyDaysFromNow = new Date()
      thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30)
      return endDate <= thirtyDaysFromNow && endDate >= new Date()
    }).length
  }

  const isReadOnly = subscription?.isReadOnly || false

  const renderTabContent = () => {
    switch (ui.activeTab) {
      case 'dashboard':
        return (
          <DashboardOverview
            stats={computedStats}
            loading={logic.isLoading}
            properties={properties.items}
            isReadOnly={isReadOnly}
            onEdit={handleEditProperty}
            onDelete={handleDeleteProperty}
            onAdd={() => {
              if (checkReadOnly()) return
              if (checkLimit('properties', properties.items.length) === 'ok') {
                dispatch(setEditingItem(null))
                dispatch(setShowForm(true))
              }
            }}
            onViewAll={() => dispatch(setActiveTab('properties'))}
            onRefresh={() => { }}
            user={user}
            landlordProfile={landlordProfile}
          />
        )
      case 'properties':
        return (
          <PropertiesSection
            properties={properties.items.filter(p =>
              p.title.toLowerCase().includes(ui.searchTerm.toLowerCase()) ||
              p.address.toLowerCase().includes(ui.searchTerm.toLowerCase())
            )}
            loading={properties.loading}
            selectedItems={selectedItems.properties}
            onSelectItem={(id) => handleSelectItem('properties', id)}
            onSelectAll={(ids) => logic.setSelectedItems(prev => ({ ...prev, properties: ids }))}
            onBulkDelete={() => handleBulkDelete('properties')}
            onEdit={handleEditProperty}
            onDelete={handleDeleteProperty}
            isReadOnly={isReadOnly}
            onAdd={() => {
              if (checkReadOnly()) return
              if (checkLimit('properties', properties.items.length) === 'ok') {
                dispatch(setEditingItem(null))
                setShowTypeChooser(true)
              }
            }}
            onViewMultiUnit={(property) => setViewingMultiUnitProperty(property)}
            userId={user.id}
            dispatch={dispatch}
          />
        )
      case 'tenants':
        return (
          <TenantsSection
            tenants={tenants.items.filter(t =>
              t.name.toLowerCase().includes(ui.searchTerm.toLowerCase()) ||
              t.email.toLowerCase().includes(ui.searchTerm.toLowerCase())
            )}
            loading={tenants.loading}
            selectedItems={selectedItems.tenants}
            onSelectItem={(id) => handleSelectItem('tenants', id)}
            onSelectAll={(ids) => logic.setSelectedItems(prev => ({ ...prev, tenants: ids }))}
            onBulkDelete={() => handleBulkDelete('tenants')}
            onEdit={handleEditTenant}
            onDelete={handleDeleteTenant}
            isReadOnly={isReadOnly}
            onAdd={() => {
              if (checkReadOnly()) return
              if (checkLimit('tenants', tenants.items.length) === 'ok') {
                dispatch(setEditingItem(null))
                dispatch(setShowForm(true))
              }
            }}
            userId={user.id}
            dispatch={dispatch}
          />
        )
      case 'leases':
        return (
          <LeasesSection
            leases={leases.items.filter(l =>
              (l.property?.address || '').toLowerCase().includes(ui.searchTerm.toLowerCase()) ||
              (l.tenant?.name || '').toLowerCase().includes(ui.searchTerm.toLowerCase())
            )}
            loading={leases.loading}
            selectedItems={selectedItems.leases}
            onSelectItem={(id) => handleSelectItem('leases', id)}
            onSelectAll={(ids) => logic.setSelectedItems(prev => ({ ...prev, leases: ids }))}
            onBulkDelete={() => handleBulkDelete('leases')}
            onEdit={handleEditLease}
            onDelete={handleDeleteLease}
            onViewDocument={handlePreviewDocument}
            documents={documents}
            isReadOnly={isReadOnly}
            onAdd={() => {
              if (checkReadOnly()) return
              if (checkLimit('leases', leases.items.length) === 'ok') {
                dispatch(setEditingItem(null))
                dispatch(setShowForm(true))
              }
            }}
            overduePayments={(payments.items || []).filter(p =>
              p.status === 'pending' && new Date(p.due_date) < new Date()
            )}
            expiredLeases={(leases.items || []).filter(l =>
              l.status === 'active' && new Date(l.end_date) < new Date()
            )}
            userId={user.id}
            dispatch={dispatch}
          />
        )
      case 'payments':
        return (
          <PaymentsSection
            payments={(payments.items || []).filter(p => {
              const term = (ui.searchTerm || '').toLowerCase();
              const matchesSearch = !term ||
                (p.tenant?.name || '').toLowerCase().includes(term) ||
                (p.lease?.property?.title || '').toLowerCase().includes(term) ||
                (p.lease?.property?.address || '').toLowerCase().includes(term) ||
                (p.lease?.property?.street_address || '').toLowerCase().includes(term) ||
                (p.status || '').toLowerCase().includes(term);

              if (!matchesSearch) return false;

              if (paymentFilters.month) {
                const dueDate = p.due_date ? String(p.due_date).substring(0, 7) : '';
                return dueDate === paymentFilters.month;
              }
              return true;
            })}
            loading={payments.loading}
            selectedItems={selectedItems.payments}
            onSelectItem={(id) => handleSelectItem('payments', id)}
            onSelectAll={(ids) => logic.setSelectedItems(prev => ({ ...prev, payments: ids }))}
            onBulkDelete={() => handleBulkDelete('payments')}
            onEdit={handleEditPayment}
            onDelete={handleDeletePayment}
            onMarkPaid={handleMarkPaid}
            isReadOnly={isReadOnly}
            userId={user.id}
            dispatch={dispatch}
            pagination={{
              currentPage: payments.currentPage,
              totalPages: Math.ceil(payments.totalCount / 20),
              totalItems: payments.totalCount,
              totalPaidAmount: payments.totalPaidAmount,
              propertyBreakdown: payments.propertyBreakdown, // Pass breakdown
              itemsPerPage: 20
            }}
            onPageChange={handlePaymentPageChange}
            onSort={handlePaymentSort}
            tenants={tenants.items}
            properties={properties.items}
            leases={leases.items}
            filters={paymentFilters}
            onFilterChange={handlePaymentFilterChange}
          />
        )
      case 'maintenance':
        return (
          <MaintenanceSection
            maintenanceRequests={maintenance.items.filter(m =>
              m.title.toLowerCase().includes(ui.searchTerm.toLowerCase()) ||
              m.property?.address.toLowerCase().includes(ui.searchTerm.toLowerCase())
            )}
            loading={maintenance.loading}
            selectedItems={selectedItems.maintenance}
            onSelectItem={(id) => handleSelectItem('maintenance', id)}
            onSelectAll={(ids) => logic.setSelectedItems(prev => ({ ...prev, maintenance: ids }))}
            onBulkDelete={() => handleBulkDelete('maintenance')}
            onEdit={handleEditMaintenance}
            onDelete={handleDeleteMaintenance}
            onUpdateStatus={handleUpdateMaintenanceStatus}
            isReadOnly={isReadOnly}
            userId={user.id}
            dispatch={dispatch}
          />
        )
      case 'rental-history':
        return <RentalHistoryView />
      case 'documents':
        return (
          <DocumentComplianceCenter
            isReadOnly={isReadOnly}
            userId={user?.id}
            properties={properties.items}
            tenants={tenants.items}
            leases={leases.items}
            maintenanceRequests={maintenance.items}
          />
        )
      case 'reports':
        return (
          <ReportsView
            properties={properties.items}
            leases={leases.items}
            payments={payments.items}
            expenses={expenses?.items || []}
            maintenanceRequests={maintenance.items}
            isReadOnly={isReadOnly}
            onRefresh={() => { }}
          />
        )
      case 'expenses':
        return <ExpensesView />
      case 'history':
        return <HistoryView />
      case 'reminders':
        return (
          <RemindersView
            properties={properties.items}
            leases={leases.items}
            tenants={tenants.items}
            isReadOnly={isReadOnly}
            user={user}
            dispatch={dispatch}
          />
        )
      case 'calendar':
        return (
          <ModernCalendar
            leases={leases.items}
            payments={payments.items}
            maintenanceRequests={maintenance.items}
            isReadOnly={isReadOnly}
            onAddLease={(d) => {
              if (checkReadOnly()) return
              if (checkLimit('leases', leases.items.length) === 'ok') {
                dispatch(setActiveTab('leases'))
                dispatch(setEditingItem({
                  start_date: format(d, 'yyyy-MM-dd'),
                  end_date: format(new Date(d.setFullYear(d.getFullYear() + 1)), 'yyyy-MM-dd'),
                  status: 'active'
                }))
                dispatch(setShowForm(true))
              }
            }}
            onAddPayment={(d) => {
              if (checkReadOnly()) return
              dispatch(setActiveTab('payments'))
              dispatch(setEditingItem({
                due_date: format(d, 'yyyy-MM-dd'),
                status: 'pending',
                payment_method: 'stripe'
              }))
              dispatch(setShowForm(true))
            }}
            onAddMaintenance={(d) => {
              if (checkReadOnly()) return
              dispatch(setActiveTab('maintenance'))
              dispatch(setEditingItem({
                scheduled_date: format(d, 'yyyy-MM-dd'),
                priority: 'medium',
                status: 'new',
                category: 'general'
              }))
              dispatch(setShowForm(true))
            }}
          />
        )
      case 'applications':
        return (
          <ApplicationsView
            user={user}
            applications={applications.items}
            loading={applications.loading}
            isReadOnly={isReadOnly}
            onUpdateStatus={async (id, status) => {
              if (checkReadOnly()) return
              if (status === 'approved') {
                // Legacy small-landlord flow
                dispatch(showConfirmMessage({
                  type: 'confirm',
                  title: 'Approve Application?',
                  message: 'Approving this application will automatically create this applicant as a tenant and generate a draft lease agreement. You can then review and send the lease from the Leases section.',
                  confirmText: 'Approve',
                  cancelText: 'Cancel',
                  onConfirm: async () => {
                    dispatch(hideMessageModal())
                    try {
                      await dispatch(updateApplicationStatus({ id, status: 'approved' })).unwrap()
                      dispatch(showConfirmMessage({
                        type: 'success',
                        title: 'Application Approved!',
                        message: 'Applicant has been added as a tenant and a draft lease has been generated.',
                        confirmText: 'Go to Leases',
                        cancelText: 'Stay Here',
                        onConfirm: () => {
                          dispatch(hideMessageModal())
                          dispatch(setActiveTab('leases'))
                        }
                      }))
                    } catch (e) {
                      dispatch(showErrorMessage(`Failed to approve application: ${e.message || e}`))
                    }
                  }
                }))
              } else if (status === 'Approve') {
                try {
                  const { applicationsService } = await import('../backend/services/applications');
                  await applicationsService.approveApplication(id);
                  dispatch(showSuccessMessage('Application Approved. Tenant and Draft Lease created automatically.'));
                  // We should ideally reload applications here. The parent component usually handles reload.
                  // For now, updating the status directly might require a reload action, but we rely on the next refresh.
                } catch (e) {
                  dispatch(showErrorMessage(`Failed to approve application: ${e.message || e}`));
                }
              } else if (status === 'Reject') {
                try {
                  const { applicationsService } = await import('../backend/services/applications');
                  await applicationsService.rejectApplication(id, 'Rejected by manager');
                  dispatch(showSuccessMessage('Application Rejected'));
                } catch (e) {
                  dispatch(showErrorMessage(`Failed to reject application: ${e.message || e}`));
                }
              } else if (status === 'Request Info') {
                try {
                  const { applicationsService } = await import('../backend/services/applications');
                  await applicationsService.requestInfoApplication(id, 'Please provide additional information to process your application.');
                  dispatch(showSuccessMessage('Information request sent'));
                } catch (e) {
                  dispatch(showErrorMessage(`Failed to request info: ${e.message || e}`));
                }
              } else if (status === 'View Lease') {
                dispatch(setActiveTab('leases'));
                dispatch(showSuccessMessage('Navigating to Leases.'));
              } else {
                try {
                  await dispatch(updateApplicationStatus({ id, status })).unwrap()
                  dispatch(showSuccessMessage(`Application ${status} successfully`))
                } catch (e) {
                  dispatch(showErrorMessage(`Failed to ${status} application: ${e.message || e}`))
                }
              }
            }}
            onDelete={(id) => {
              if (checkReadOnly()) return
              dispatch(showConfirmMessage({
                message: 'Delete this application?',
                onConfirm: async () => {
                  await dispatch(deleteApplication(id)).unwrap()
                  dispatch(hideMessageModal())
                  dispatch(showSuccessMessage('Application deleted'))
                }
              }))
            }}
            onRefresh={() => dispatch(fetchApplications(user.id))}
          />
        )
      case 'tenant-portal':
        return (
          <TenantPortalManagement
            tenants={tenants.items}
            leases={leases.items}
            payments={payments.items}
            maintenanceRequests={maintenance.items}
            isReadOnly={isReadOnly}
            onRefresh={() => { }}
          />
        )
      case 'settings':
        return <SettingsView onUpdateProfile={landlordProfile => logic.setLandlordProfile(landlordProfile)} />
      case 'tax':
        return <TaxView />
      case 'announcements':
        return <AnnouncementsView isReadOnly={isReadOnly} />
      default:
        return null
    }
  }

  return (
    <DashboardLayout>
      {renderTabContent()}
      {/* Property Type Chooser — shown before creating a new property */}
      <PropertyTypeChooser
        isOpen={showTypeChooser && !ui.editingItem}
        onCancel={() => setShowTypeChooser(false)}
        onChooseSimple={() => {
          setShowTypeChooser(false)
          dispatch(setShowForm(true))
        }}
        onChooseMultiUnit={() => {
          setShowTypeChooser(false)
          setShowWizard(true)
        }}
      />

      {/* Apartment Setup Wizard — multi-unit creation flow */}
      {showWizard && (
        <ApartmentSetupWizard
          userId={user?.id}
          onComplete={async (propertyPayload) => {
            try {
              const created = await propertiesService.createProperty({
                propertyData: propertyPayload,
                userId: user?.id
              })
              setShowWizard(false)
              dispatch(showSuccessMessage('Apartment complex created successfully!'))
              dispatch(fetchProperties({ userId: user?.id }))
              return created
            } catch (err) {
              dispatch(showErrorMessage(`Failed to create complex: ${err.message || err}`))
              throw err
            }
          }}
          onCancel={() => setShowWizard(false)}
        />
      )}

      {/* Standard Property Form — for simple properties and editing */}
      {ui.showForm && ui.activeTab === 'properties' && (
        <PropertyForm
          property={ui.editingItem}
          isReadOnly={isReadOnly}
          onSave={async (data) => {
            try {
              await handleSaveProperty(data)
            } catch (e) {
              console.log('PropertyForm error:', e)
            }
          }}
          onCancel={() => {
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
          }}
        />
      )}

      {/* Multi-Unit Property Explorer — shown when clicking on an apartment-type property */}
      {viewingMultiUnitProperty && (
        <div className="fixed inset-0 z-40 bg-white overflow-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <MultiUnitPropertyView
              property={viewingMultiUnitProperty}
              onBack={() => setViewingMultiUnitProperty(null)}
              onEditProperty={(property) => {
                setViewingMultiUnitProperty(null)
                handleEditProperty(property)
              }}
            />
          </div>
        </div>
      )}
      {ui.showForm && ui.activeTab === 'tenants' && (
        <TenantForm
          tenant={ui.editingItem}
          isReadOnly={isReadOnly}
          properties={properties.items}
          onSave={async (data, onError, onComplete) => {
            try {
              await handleSaveTenant(data, onError, onComplete)
            } catch (e) {
              console.log('TenantForm error:', e)
              onError?.(e.message)
            } finally {
              onComplete?.()
            }
          }}
          onCancel={() => {
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
          }}
        />
      )}
      {ui.showForm && ui.activeTab === 'leases' && (
        <LeaseForm
          lease={ui.editingItem}
          isReadOnly={isReadOnly}
          properties={properties.items}
          tenants={ui.editingItem?.pending_tenant_data
            ? [{ id: 'pending_new_tenant', ...ui.editingItem.pending_tenant_data }, ...tenants.items]
            : tenants.items}
          onSave={handleSaveLease}
          onCancel={() => {
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
          }}
        />
      )}
      {isReviewingLease && pendingLeaseData && (
        <PdfReviewModal
          isOpen={isReviewingLease}
          onClose={() => setIsReviewingLease(false)}
          templateUrl={currentTemplateUrl}
          leaseData={pendingLeaseData}
          property={properties.items.find(p => p.id === pendingLeaseData.property_id)}
          tenant={pendingLeaseData.tenant_id === 'pending_new_tenant'
            ? { id: 'pending_new_tenant', ...pendingLeaseData.pending_tenant_data }
            : tenants.items.find(t => t.id === pendingLeaseData.tenant_id)}
          landlord={landlordProfile || {
            name: user?.user_metadata?.name || 'Landlord',
            email: user?.email
          }}
          onFinalize={handleFinalizeLease}
          onSaveDraft={logic.handleSaveDraft}
          isFinalizing={isFinalizingLease}
          isReadOnly={isReadOnly}
        />
      )}
      {previewDocument && (
        <DocumentPreview
          document={previewDocument}
          onClose={() => logic.setPreviewDocument(null)}
        />
      )}
      {ui.showForm && ui.activeTab === 'payments' && (
        <PaymentForm
          payment={ui.editingItem}
          isReadOnly={isReadOnly}
          leases={leases.items}
          tenants={tenants.items}
          onSave={handleSavePayment}
          onCancel={() => {
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
          }}
        />
      )}
      {ui.showForm && ui.activeTab === 'maintenance' && (
        <MaintenanceForm
          request={ui.editingItem}
          isReadOnly={isReadOnly}
          properties={properties.items}
          tenants={tenants.items}
          onSave={handleSaveMaintenance}
          onCancel={() => {
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
          }}
        />
      )}
      {ui.showForm && ui.activeTab === 'documents' && (
        <DocumentForm
          document={ui.editingItem}
          isReadOnly={isReadOnly}
          properties={properties.items}
          tenants={tenants.items}
          leases={leases.items}
          maintenanceRequests={maintenance.items}
          onSave={handleSaveDocument}
          onCancel={() => {
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
          }}
        />
      )}
      <MessageModal
        isOpen={ui.messageModal.isOpen}
        type={ui.messageModal.type}
        title={ui.messageModal.title}
        message={ui.messageModal.message}
        confirmText={ui.messageModal.confirmText}
        cancelText={ui.messageModal.cancelText}
        isLoading={ui.messageModal.isLoading || false}
        onClose={() => dispatch(hideMessageModal())}
        onConfirm={ui.messageModal.onConfirm || (() => dispatch(hideMessageModal()))}
      />
      <PricingModal
        isOpen={pricingModal.isOpen}
        onClose={() => dispatch(hidePricingModal())}
        message={pricingModal.message}
      />
    </DashboardLayout>
  )
}

export default Dashboard