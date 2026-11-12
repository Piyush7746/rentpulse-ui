import { useState, useEffect, useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { format } from 'date-fns'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { API_URL } from '../config/api'
import { fetchWithAuth } from '../backend/apiUtils'
import { useAuth } from '../contexts/AuthContext'
import {
    useProperties,
    useTenants,
    useLeases,
    usePayments,
    useMaintenance,
    useDocuments,
    useExpenses,
    useApplications,
    useUI
} from './useRedux'
import {
    fetchProperties,
    createProperty,
    updateProperty,
    deleteProperty,
} from '../store/slices/propertiesSlice'
import {
    fetchTenants,
    createTenant,
    updateTenant,
    deleteTenant,
} from '../store/slices/tenantsSlice'
import {
    fetchLeases,
    createLease,
    updateLease,
    deleteLease,
} from '../store/slices/leasesSlice'
import {
    fetchPayments,
    createPayment,
    updatePayment,
    deletePayment,
    markPaymentAsPaid,
    setSorting
} from '../store/slices/paymentsSlice'
import {
    fetchMaintenanceRequests,
    createMaintenanceRequest,
    updateMaintenanceRequest,
    deleteMaintenanceRequest,
    updateMaintenanceStatus,
} from '../store/slices/maintenanceSlice'
import {
    fetchDocuments,
    createDocument,
    updateDocument,
    deleteDocument,
} from '../store/slices/documentsSlice'
import { fetchExpenses } from '../store/slices/expensesSlice'
import {
    fetchApplications,
    updateApplicationStatus,
    deleteApplication
} from '../store/slices/applicationsSlice'
import {
    setActiveTab,
    setShowForm,
    setEditingItem,
    showSuccessMessage,
    showErrorMessage,
    showConfirmMessage,
    hideMessageModal,
    setMessageModalLoading,
    showPricingModal,
    hidePricingModal
} from '../store/slices/uiSlice'
import { fetchSubscription } from '../store/slices/subscriptionSlice'
import { useLeaseFinalization } from './useLeaseFinalization'
import { getLeaseTemplateByProvince } from '../utils/templateMatcher'
import { generateLeasePdfBytes } from '../utils/pdfGenerator'

export const useDashboardLogic = () => {
    const { user } = useAuth()
    const dispatch = useDispatch()

    const properties = useProperties()
    const tenants = useTenants()
    const leases = useLeases()
    const payments = usePayments()
    const maintenance = useMaintenance()
    const documents = useDocuments()
    const expenses = useExpenses()
    const applications = useApplications()
    const ui = useUI()

    const [selectedItems, setSelectedItems] = useState({
        properties: [],
        tenants: [],
        leases: [],
        payments: [],
        maintenance: [],
        documents: [],
        applications: []
    })

    const [isReviewingLease, setIsReviewingLease] = useState(false)
    const [pendingLeaseData, setPendingLeaseData] = useState(null)
    const [landlordProfile, setLandlordProfile] = useState(null)
    const [previewDocument, setPreviewDocument] = useState(null)
    const [currentTemplateUrl, setCurrentTemplateUrl] = useState('/standard-lease.pdf')

    // Pricing Modal State (Redux)
    const pricingModal = useSelector(state => state.ui.pricingModal)

    const [searchParams, setSearchParams] = useSearchParams()
    const subscription = useSelector(state => state.subscription)

    const getLimitStatus = useCallback((type, currentCount, isEditing = false) => {
        const limits = subscription.limits[subscription.plan] || subscription.limits.free
        const limit = limits[type]

        // 1. Exceeded limit (Frozen state) - Blocks ADD and EDIT
        if (currentCount > limit) return 'frozen'

        // 2. Reached limit (Limit state) - Blocks ADD, allows EDIT
        if (!isEditing && currentCount >= limit) return 'limit'

        return 'ok'
    }, [subscription.plan, subscription.limits])

    const checkLimit = useCallback((type, currentCount, isEditing = false) => {
        const status = getLimitStatus(type, currentCount, isEditing)
        const limits = subscription.limits[subscription.plan] || subscription.limits.free
        const limit = limits[type]

        if (status === 'frozen') {
            dispatch(showPricingModal(`Your ${type} data is frozen because you have ${currentCount} ${type}, which exceeds the limit of ${limit} for your ${subscription.plan} plan. Please upgrade or delete excess data.`))
            return 'frozen'
        }

        if (status === 'limit') {
            dispatch(showPricingModal(`You have reached the limit of ${limit} ${type} for your ${subscription.plan} plan. Please upgrade to add more.`))
            return 'limit'
        }

        return 'ok'
    }, [dispatch, getLimitStatus, subscription.plan, subscription.limits])

    const isFeatureLocked = useCallback((feature) => {
        return subscription.plan === 'free' && ['payments', 'maintenance', 'documents', 'reports', 'expenses', 'reminders'].includes(feature)
    }, [subscription.plan])

    const checkReadOnly = useCallback(() => {
        if (subscription.isReadOnly) {
            dispatch(showPricingModal("Your subscription has ended and you have exceeded your plan limit. Your account is now in READ-ONLY mode. Please upgrade to continue managing properties."))
            return true
        }
        return false
    }, [subscription.isReadOnly, dispatch])

    const {
        isFinalizingLease,
        handleFinalizeLease: finalizeAction
    } = useLeaseFinalization(user, ui, documents, fetchLeases, fetchDocuments)

    const handleFinalizeLease = (pdf, data) => {
        if (checkReadOnly()) return
        finalizeAction(pdf, data, pendingLeaseData, setIsReviewingLease)
    }

    const handleSaveDraft = async (editedData) => {
        if (checkReadOnly()) return;
        
        try {
            const isEditMode = ui.editingItem?.id && ui.editingItem?.id !== 'new';
            const leaseId = isEditMode ? ui.editingItem.id : pendingLeaseData?.id;
            
            if (leaseId && leaseId !== 'new') {
                await dispatch(updateLease({
                    id: leaseId,
                    leaseData: {
                        custom_lease_data: editedData
                    }
                })).unwrap();
                dispatch(showSuccessMessage('Draft saved successfully'));
            } else {
                dispatch(showErrorMessage('Cannot save draft for unsaved lease. Please save the lease form first.'));
            }
        } catch (error) {
            console.error('Save Draft Error:', error); dispatch(showErrorMessage('Failed to save draft'));
        }
    };

    useEffect(() => {
        const fetchLandlordProfile = async () => {
            if (!user?.id) return
            try {
                const { data, error } = await supabase
                    .from('landlords')
                    .select('*')
                    .eq('id', user.id)
                    .maybeSingle()

                if (!error && data) {
                    setLandlordProfile({
                        ...data,
                        name: data.name || user.user_metadata?.full_name || user.user_metadata?.name || ''
                    })
                } else if (!data) {
                    // Fallback to metadata if profile doesn't exist yet (race condition)
                    setLandlordProfile({
                        name: user.user_metadata?.full_name || user.user_metadata?.name || '',
                        email: user.email
                    })
                }
            } catch (err) { console.error('Failed to fetch landlord profile:', err) }
        }
        fetchLandlordProfile()
    }, [user?.id])


    useEffect(() => {
        if (!user?.id) return

        const { activeTab } = ui
        const isLeasesOrDocs = activeTab === 'leases' || activeTab === 'documents'
        const isReportsOrExpenses = activeTab === 'reports' || activeTab === 'expenses'

        if (isLeasesOrDocs && !documents.loaded && !documents.loading && !documents.error) {
            dispatch(fetchDocuments(user.id))
        }
        if (isReportsOrExpenses && !expenses.loaded && !expenses.loading && !expenses.error) {
            dispatch(fetchExpenses(user.id))
        }
        if (activeTab === 'applications' && !applications.loaded && !applications.loading && !applications.error) {
            dispatch(fetchApplications(user.id))
        }
    }, [
        ui.activeTab,
        user?.id,
        documents.loaded,
        documents.loading,
        expenses.loaded,
        expenses.loading,
        applications.loaded,
        applications.loading,
        dispatch
    ])

    // Unified Subscription and Session Sync
    useEffect(() => {
        if (!user?.id) return;

        // One-time fetch on mount
        dispatch(fetchSubscription())

        // Handle Stripe success redirect
        const sessionId = searchParams.get('session_id')
        if (sessionId) {
            dispatch(showSuccessMessage('Subscription upgraded successfully!'))
            dispatch(fetchSubscription({ sessionId }))
            // Clear URL params
            searchParams.delete('session_id')
            setSearchParams(searchParams)
        }
    }, [user?.id, dispatch])

    useEffect(() => {
        if (ui.activeTab && isFeatureLocked(ui.activeTab)) {
            dispatch(showPricingModal(`${ui.activeTab.charAt(0).toUpperCase() + ui.activeTab.slice(1)} are locked for Free plan.`))
            dispatch(setActiveTab('dashboard'))
        }
    }, [ui.activeTab, subscription.plan, isFeatureLocked, dispatch])

    // Unified Data Fetching based on subscription state
    useEffect(() => {
        if (!user?.id || subscription.loading || subscription.error || !subscription.plan) return

        if (!properties.loaded && !properties.loading) dispatch(fetchProperties({ userId: user.id }))
        if (!tenants.loaded && !tenants.loading) dispatch(fetchTenants({ userId: user.id }))
        if (!leases.loaded && !leases.loading) dispatch(fetchLeases(user.id))

        // Only fetch features locked for the free plan if subscribed
        if (subscription.plan !== 'free') {
            if (!payments.loaded && !payments.loading) dispatch(fetchPayments({ userId: user.id }))
            if (!maintenance.loaded && !maintenance.loading) dispatch(fetchMaintenanceRequests(user.id))
        }
    }, [
        user?.id,
        subscription.plan,
        subscription.loading,
        properties.loaded,
        tenants.loaded,
        leases.loaded,
        payments.loaded,
        maintenance.loaded,
        dispatch
    ])

    const handleSelectItem = (tab, itemId) =>
        setSelectedItems(prev => ({
            ...prev,
            [tab]: prev[tab].includes(itemId)
                ? prev[tab].filter(id => id !== itemId)
                : [...prev[tab], itemId]
        }))

    const handleSelectAll = (tab, items) => {
        const allIds = items.map(item => item.id)
        const allSelected = selectedItems[tab].length === allIds.length && allIds.length > 0
        setSelectedItems(prev => ({ ...prev, [tab]: allSelected ? [] : allIds }))
    }
    const clearSelection = (tab) => setSelectedItems(prev => ({ ...prev, [tab]: [] }))


    const handleBulkDelete = (tab) => {
        if (checkReadOnly()) return
        const count = selectedItems[tab].length
        if (count === 0) return

        const tabNames = {
            properties: 'property',
            tenants: 'tenant',
            leases: 'lease',
            payments: 'payment',
            maintenance: 'maintenance request',
            documents: 'document'
        }

        dispatch(showConfirmMessage({
            message: `Delete ${count} ${tabNames[tab]}${count > 1 ? 's' : ''}?`,
            onConfirm: async () => {
                try {
                    dispatch(setMessageModalLoading(true))
                    const deletePromises = selectedItems[tab].map(id => {
                        switch (tab) {
                            case 'properties':
                                return dispatch(deleteProperty({ id, userId: user.id })).unwrap()
                            case 'tenants':
                                return dispatch(deleteTenant({ id, userId: user.id })).unwrap()
                            case 'leases':
                                return dispatch(deleteLease({ id, userId: user.id })).unwrap()
                            case 'payments':
                                return dispatch(deletePayment({ id, userId: user.id })).unwrap()
                            case 'maintenance':
                                return dispatch(deleteMaintenanceRequest({ id, userId: user.id })).unwrap()
                            case 'documents':
                                return dispatch(deleteDocument(id)).unwrap()
                            default:
                                return Promise.resolve()
                        }
                    })
                    await Promise.all(deletePromises)
                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage(`${count} items deleted!`))
                    clearSelection(tab)
                } catch (error) {
                    dispatch(hideMessageModal())
                    dispatch(showErrorMessage(`Failed to delete: ${error.message}`))
                }
            }
        }))
    }

    const handleSaveProperty = async (data) => {
        if (checkReadOnly()) return
        const isEditing = !!ui.editingItem
        const limitStatus = checkLimit('properties', properties.items.length, isEditing)

        if (!isEditing && limitStatus !== 'ok') return
        if (isEditing && limitStatus === 'frozen') return

        try {
            // Sanitize data before sending to backend/DB
            // Strip out computed references
            const { property, tenant, ...cleanData } = data

            if (isEditing) {
                await dispatch(updateProperty({ id: ui.editingItem.id, propertyData: cleanData, userId: user.id })).unwrap()
                dispatch(showSuccessMessage('Updated!'))
            } else {
                await dispatch(createProperty({ propertyData: cleanData, userId: user.id })).unwrap()
                dispatch(showSuccessMessage('Added!'))
            }
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
        } catch (e) {
            // Check if this is a limit error and re-throw it for Dashboard to handle
            if (e.code === 'LIMIT_REACHED' || (typeof e === 'string' && e.includes('LIMIT_REACHED'))) {
                throw e
            }
            dispatch(showErrorMessage('Error saving property.'))
        }
    }

    const handleDeleteProperty = (id) => {
        if (checkReadOnly()) return
        dispatch(showConfirmMessage({
            message: 'Delete property?',
            onConfirm: async () => {
                try {
                    await dispatch(deleteProperty({ id, userId: user.id })).unwrap()
                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage('Deleted!'))
                } catch (e) {
                    dispatch(hideMessageModal())
                    dispatch(showErrorMessage('Error deleting.'))
                }
            }
        }))
    }

    const handleEditProperty = (p) => {
        if (checkReadOnly()) return
        const limitStatus = checkLimit('properties', properties.items.length, true)
        if (limitStatus === 'frozen') return

        dispatch(setEditingItem(p))
        dispatch(setShowForm(true))
        dispatch(setActiveTab('properties'))
    }

    const handleSaveTenant = async (data, onError, onComplete) => {
        if (checkReadOnly()) {
            onComplete?.()
            return
        }
        const isEditing = !!ui.editingItem
        const limitStatus = checkLimit('tenants', tenants.items.length, isEditing)

        if (!isEditing && limitStatus !== 'ok') {
            onComplete?.()
            return
        }
        if (isEditing && limitStatus === 'frozen') {
            onComplete?.()
            return
        }

        try {
            if (isEditing) {
                await dispatch(updateTenant({ id: ui.editingItem.id, tenantData: data, userId: user.id })).unwrap()
                dispatch(showSuccessMessage('Tenant updated!'))
            } else {
                const { leaseData, property_id, unit_id, monthly_rent, security_deposit, start_date, end_date, ...cleanTenantData } = data

                if (unit_id) {
                    cleanTenantData.unit_id = unit_id
                }

                // 1. Create the tenant
                const newTenant = await dispatch(createTenant({ tenantData: cleanTenantData, userId: user.id })).unwrap()

                // 2. If property/lease info was specified, create the accompanying lease
                const finalPropertyId = property_id || leaseData?.property_id
                if (finalPropertyId && newTenant?.id) {
                    try {
                        const finalLeaseData = {
                            property_id: finalPropertyId,
                            unit_id: unit_id || leaseData?.unit_id || null,
                            tenant_id: newTenant.id,
                            monthly_rent: Number(monthly_rent || leaseData?.monthly_rent || 0),
                            security_deposit: Number(security_deposit || leaseData?.security_deposit || 0),
                            start_date: start_date || leaseData?.start_date || new Date().toISOString().split('T')[0],
                            end_date: end_date || leaseData?.end_date || new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
                            status: 'active',
                            signing_status: 'fully_signed'
                        }

                        // Pre-generate the official lease PDF agreement file with intelligent defaults
                        const selectedProp = properties.items.find(p => String(p.id) === String(finalPropertyId))
                        let leaseAgreementFile = null
                        try {
                            const templateUrl = await getLeaseTemplateByProvince(selectedProp?.province)
                            const pdfBytes = await generateLeasePdfBytes({
                                landlord: landlordProfile || {
                                    name: user.user_metadata?.full_name || user.user_metadata?.name || 'Landlord',
                                    email: user.email,
                                    phone: user.phone || ''
                                },
                                tenant: newTenant,
                                property: selectedProp,
                                lease: finalLeaseData
                            }, templateUrl, false)

                            if (pdfBytes) {
                                leaseAgreementFile = new File(
                                    [pdfBytes],
                                    `${newTenant.name || 'Tenant'}_${selectedProp?.title || 'Lease'}.pdf`,
                                    { type: 'application/pdf' }
                                )
                            }
                        } catch (pdfErr) {
                            console.warn('Could not auto-generate lease PDF during tenant creation:', pdfErr)
                        }

                        await dispatch(createLease({
                            leaseData: { ...finalLeaseData, leaseAgreementFile },
                            userId: user.id
                        })).unwrap()
                        dispatch(fetchLeases(user.id))
                        dispatch(fetchDocuments(user.id))
                        dispatch(showSuccessMessage('Tenant and Lease created successfully!'))
                    } catch (leaseError) {
                        console.error('Failed to auto-create lease for new tenant:', leaseError)
                        dispatch(showSuccessMessage('Tenant added! (Lease creation note: ' + (leaseError.message || leaseError) + ')'))
                    }
                } else {
                    dispatch(showSuccessMessage('Tenant added successfully!'))
                }
            }
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
        } catch (e) {
            // Check if this is a limit error and re-throw it for Dashboard to handle
            if (e.code === 'LIMIT_REACHED' || (typeof e === 'string' && e.includes('LIMIT_REACHED'))) {
                throw e
            }
            onError?.(e.message || 'Error saving tenant.')
            dispatch(showErrorMessage(e.message || 'Error saving tenant.'))
        } finally {
            onComplete?.()
        }
    }

    const handleEditTenant = (t) => {
        if (checkReadOnly()) return
        const limitStatus = checkLimit('tenants', tenants.items.length, true)
        if (limitStatus === 'frozen') return

        dispatch(setEditingItem(t))
        dispatch(setShowForm(true))
        dispatch(setActiveTab('tenants'))
    }

    const handleDeleteTenant = (id) => {
        if (checkReadOnly()) return
        dispatch(showConfirmMessage({
            message: 'Delete tenant?',
            onConfirm: async () => {
                try {
                    await dispatch(deleteTenant({ id, userId: user.id })).unwrap()
                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage('Deleted!'))
                } catch (e) {
                    dispatch(hideMessageModal())
                    dispatch(showErrorMessage('Error deleting.'))
                }
            }
        }))
    }

    const handleSaveLease = async (data) => {
        if (checkReadOnly()) return;

        // Reset to standard immediately to prevent stale state from previous lease review
        setCurrentTemplateUrl('/standard-lease.pdf');

        const isPendingNew = ui.editingItem?.property_id === 'pending_new_tenant';
        if (!data.property_id && (!ui.editingItem || isPendingNew)) {
            dispatch(showErrorMessage("Select a property."));
            return;
        }

        // Fetch the correct template URL before opening the modal
        if (data?.property_id) {
            // Use string comparison to be safe with IDs from different sources
            const prop = properties.items.find(p => String(p.id) === String(data.property_id));

            if (prop?.province) {
                try {
                    const url = await getLeaseTemplateByProvince(prop.province);
                    setCurrentTemplateUrl(url);
                } catch (err) {
                    setCurrentTemplateUrl('/standard-lease.pdf');
                }
            } else {
                setCurrentTemplateUrl('/standard-lease.pdf');
            }
        }

        // Merge in the latest custom_lease_data from the Redux store so saved PDF edits are preserved.
        // The Redux store is updated after updateLease completes; ui.editingItem may be stale.
        const freshLease = data.id ? leases.items.find(l => l.id === data.id) : null;
        const mergedData = freshLease
            ? { ...data, custom_lease_data: freshLease.custom_lease_data }
            : data;
        setPendingLeaseData(mergedData);
        setIsReviewingLease(true);
    };

    const handleDeleteLease = (id) => {
        if (checkReadOnly()) return
        dispatch(showConfirmMessage({
            message: 'Delete lease?',
            onConfirm: async () => {
                try {
                    await dispatch(deleteLease({ id, userId: user.id })).unwrap()
                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage('Deleted!'))
                } catch (e) {
                    dispatch(hideMessageModal())
                    dispatch(showErrorMessage('Error deleting.'))
                }
            }
        }))
    }

    const handleEditLease = (l) => {
        if (checkReadOnly()) return
        dispatch(setEditingItem(l))
        dispatch(setShowForm(true))
    }

    const [paymentFilters, setPaymentFilters] = useState({ tenantId: '', propertyId: '', month: '' })

    const handlePaymentPageChange = (page) => {
        if (!user?.id) return
        dispatch(fetchPayments({
            userId: user.id,
            page,
            searchTerm: ui.searchTerm,
            sortBy: payments.sortBy,
            sortOrder: payments.sortOrder,
            tenantId: paymentFilters.tenantId,
            propertyId: paymentFilters.propertyId,
            month: paymentFilters.month
        }))
    }

    const handlePaymentSort = (sortBy) => {
        if (!user?.id) return
        const isAsc = payments.sortBy === sortBy && payments.sortOrder === 'asc'
        const newOrder = isAsc ? 'desc' : 'asc'

        dispatch(setSorting({ sortBy, sortOrder: newOrder }))
        dispatch(fetchPayments({
            userId: user.id,
            page: 1,
            searchTerm: ui.searchTerm,
            sortBy,
            sortOrder: newOrder,
            tenantId: paymentFilters.tenantId,
            propertyId: paymentFilters.propertyId,
            month: paymentFilters.month
        }))
    }

    const handlePaymentFilterChange = (filters) => {
        if (!user?.id) return
        const updatedFilters = { ...paymentFilters, ...filters }
        setPaymentFilters(updatedFilters)
        dispatch(fetchPayments({
            userId: user.id,
            page: 1,
            searchTerm: ui.searchTerm,
            sortBy: payments.sortBy,
            sortOrder: payments.sortOrder,
            tenantId: updatedFilters.tenantId,
            propertyId: updatedFilters.propertyId,
            month: updatedFilters.month
        }))
    }

    const handleSavePayment = async (data) => {
        if (checkReadOnly()) return
        try {
            if (ui.editingItem) {
                await dispatch(updatePayment({ id: ui.editingItem.id, paymentData: data, userId: user.id })).unwrap()
                dispatch(showSuccessMessage('Updated!'))
            } else {
                await dispatch(createPayment({ paymentData: data, userId: user.id })).unwrap()
                dispatch(showSuccessMessage('Added!'))
            }
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
        } catch (e) { dispatch(showErrorMessage('Error saving payment.')) }
    }

    const handleDeletePayment = (id) => {
        if (checkReadOnly()) return
        dispatch(showConfirmMessage({
            message: 'Delete payment?',
            onConfirm: async () => {
                try {
                    await dispatch(deletePayment({ id, userId: user.id })).unwrap()
                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage('Deleted!'))
                } catch (e) {
                    dispatch(hideMessageModal())
                    dispatch(showErrorMessage('Error deleting.'))
                }
            }
        }))
    }

    const handleEditPayment = (p) => {
        if (checkReadOnly()) return
        dispatch(setEditingItem(p))
        dispatch(setShowForm(true))
    }

    const handleMarkPaid = async (p) => {
        if (checkReadOnly()) return
        try {
            await dispatch(markPaymentAsPaid(p.id)).unwrap()
            dispatch(showSuccessMessage('Paid!'))
        } catch (e) { dispatch(showErrorMessage('Error.')) }
    }

    const handleSaveMaintenance = async (data) => {
        if (checkReadOnly()) return
        try {
            const { property, tenant, properties, tenants, ...clean } = data
            if (ui.editingItem) {
                await dispatch(updateMaintenanceRequest({ id: ui.editingItem.id, requestData: clean, userId: user.id })).unwrap()
                dispatch(showSuccessMessage('Updated!'))
            } else {
                await dispatch(createMaintenanceRequest({ requestData: clean, userId: user.id })).unwrap()
                dispatch(showSuccessMessage('Added!'))
            }
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
        } catch (e) { dispatch(showErrorMessage('Error saving.')) }
    }

    const handleDeleteMaintenance = (id) => {
        if (checkReadOnly()) return
        dispatch(showConfirmMessage({
            message: 'Delete request?',
            onConfirm: async () => {
                try {
                    dispatch(setMessageModalLoading(true))
                    await dispatch(deleteMaintenanceRequest({ id, userId: user.id })).unwrap()
                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage('Deleted!'))
                } catch (e) {
                    dispatch(hideMessageModal())
                    dispatch(showErrorMessage('Error deleting.'))
                }
            }
        }))
    }

    const handleEditMaintenance = (m) => {
        if (checkReadOnly()) return
        dispatch(setEditingItem(m))
        dispatch(setShowForm(true))
    }

    const handleUpdateMaintenanceStatus = async (m, s) => {
        if (checkReadOnly()) return
        try {
            await dispatch(updateMaintenanceStatus({ id: m.id, status: s, userId: user.id })).unwrap()
            dispatch(showSuccessMessage('Updated!'))
        } catch (e) { dispatch(showErrorMessage('Error.')) }
    }

    const handleSaveDocument = async (data) => {
        if (checkReadOnly()) return
        try {
            if (ui.editingItem) {
                await dispatch(updateDocument({ id: ui.editingItem.id, documentData: data })).unwrap()
                dispatch(showSuccessMessage('Updated!'))
            } else {
                await dispatch(createDocument({ documentData: data, userId: user.id })).unwrap()
                dispatch(showSuccessMessage('Uploaded!'))
            }
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))
        } catch (e) { dispatch(showErrorMessage('Error saving.')) }
    }

    const handleDeleteDocument = (id) => {
        if (checkReadOnly()) return
        dispatch(showConfirmMessage({
            message: 'Delete document?',
            onConfirm: async () => {
                try {
                    await dispatch(deleteDocument({ id, userId: user.id })).unwrap()
                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage('Deleted!'))
                } catch (e) {
                    dispatch(hideMessageModal())
                    dispatch(showErrorMessage('Error deleting.'))
                }
            }
        }))
    }

    const handleEditDocument = (d) => {
        if (checkReadOnly()) return
        dispatch(setEditingItem(d))
        dispatch(setShowForm(true))
    }

    const handleDownloadDocument = async (d) => {
        if (d?.id) {
            try {
                const res = await fetchWithAuth(`${API_URL}/documents/${d.id}/download`)
                if (res.ok) {
                    const blob = await res.blob()
                    const url = URL.createObjectURL(blob)
                    const a = window.document.createElement('a')
                    a.href = url
                    a.download = d.name || 'document.pdf'
                    window.document.body.appendChild(a)
                    a.click()
                    window.document.body.removeChild(a)
                    URL.revokeObjectURL(url)
                    return
                }
            } catch (err) {
                console.warn('Direct secure download failed, falling back:', err)
            }
        }
        if (d?.file_url) {
            window.open(d.file_url, '_blank')
        }
    }
    const handlePreviewDocument = (d) => { setPreviewDocument(d) }

    const isLoading = properties.loading || tenants.loading || leases.loading || payments.loading || maintenance.loading;

    return {
        user, dispatch, properties, tenants, leases, payments, maintenance, documents,
        expenses, applications, ui, selectedItems, setSelectedItems, isReviewingLease,
        setIsReviewingLease, isFinalizingLease, pendingLeaseData, setPendingLeaseData,
        landlordProfile, setLandlordProfile, previewDocument, setPreviewDocument,
        currentTemplateUrl,
        pricingModal,
        checkLimit, getLimitStatus, isFeatureLocked, checkReadOnly,
        handleSelectItem, handleSelectAll, clearSelection, handleBulkDelete,
        handleSaveProperty, handleDeleteProperty, handleEditProperty,
        handleSaveTenant, handleDeleteTenant, handleEditTenant,
        handleSaveLease, handleFinalizeLease, handleSaveDraft, handleDeleteLease, handleEditLease,
        handleSavePayment, handleDeletePayment, handleEditPayment, handleMarkPaid,
        handleSaveMaintenance, handleDeleteMaintenance, handleEditMaintenance,
        handleUpdateMaintenanceStatus, handleSaveDocument, handleDeleteDocument,
        handleEditDocument, handleDownloadDocument, handlePreviewDocument,
        handlePaymentPageChange, handlePaymentSort, handlePaymentFilterChange, paymentFilters,
        isLoading
    }
}
