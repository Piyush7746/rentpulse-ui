import { useState, useEffect } from 'react'
import { useAppDispatch } from '../state/AppStateProvider'
import { useNavigate } from 'react-router-dom'
import { API_URL } from '../config/api'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import {
    showSuccessMessage,
    showErrorMessage,
    showConfirmMessage,
    hideMessageModal,
    setMessageModalLoading
} from '../state/ui'
import { loadStripe } from '@stripe/stripe-js'

const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
const stripePromise = stripeKey ? loadStripe(stripeKey) : null

export const useTenantPortalLogic = () => {
    const { user, session, signOut } = useAuth()
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const [tenantData, setTenantData] = useState(null)
    const [activeLeases, setActiveLeases] = useState([])
    const [payments, setPayments] = useState([])
    const [maintenanceRequests, setMaintenanceRequests] = useState([])
    const [documents, setDocuments] = useState([])
    const [loading, setLoading] = useState(true)
    const [showMaintenanceForm, setShowMaintenanceForm] = useState(false)
    const [newMaintenanceRequest, setNewMaintenanceRequest] = useState({
        title: '',
        description: '',
        priority: 'medium',
        category: 'general'
    })
    const [processingPayment, setProcessingPayment] = useState(null)
    const [editingRequest, setEditingRequest] = useState(null)
    const [leaseDocuments, setLeaseDocuments] = useState([])
    const [viewingDocument, setViewingDocument] = useState(null)
    const [complianceChecklist, setComplianceChecklist] = useState([])
    const [documentRequests, setDocumentRequests] = useState([])

    useEffect(() => {
        if (user?.id) fetchTenantData()
    }, [user?.id])

    const fetchTenantData = async () => {
        try {
            setLoading(true)
            const token = session?.access_token;

            if (!token) throw new Error('Authentication failed: No valid session token.');

            const response = await fetch(`${API_URL}/tenant/dashboard?userId=${user.id}&email=${encodeURIComponent(user.email)}&bust=1`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                const err = await response.json();

                // Check if it's a token error
                if (response.status === 401 || err.error?.toLowerCase().includes('token') || err.error?.toLowerCase().includes('expired')) {
                    console.log('Token expired or invalid. Redirecting to home...');
                    navigate('/');
                    await signOut();
                    return;
                }

                throw new Error(err.error || 'Failed to fetch dashboard data');
            }

            const data = await response.json();

            if (!data.tenant) {
                setTenantData(null);
                setLoading(false);
                return;
            }

            setTenantData(data.tenant)
            setActiveLeases(data.leases || [])
            setPayments(data.payments || [])
            setMaintenanceRequests(data.maintenanceRequests || [])
            setDocuments(data.documents || [])
            setComplianceChecklist(data.complianceChecklist || [])
            setDocumentRequests(data.documentRequests || [])

            const tenantLeaseIds = (data.leases || []).map(l => l.id)
            setLeaseDocuments((data.documents || []).filter(doc =>
                doc.type === 'lease_agreement' && tenantLeaseIds.includes(doc.lease_id)
            ))

        } catch (error) {
            console.error('Error fetching tenant data:', error)

            // Handle captured error if it pertains to authentication
            if (error.message?.toLowerCase().includes('token') || error.message?.toLowerCase().includes('unauthorized') || error.message?.toLowerCase().includes('authentication failed')) {
                console.log('Authentication error detected. Redirecting to home...');
                navigate('/');
                await signOut();
                return;
            }

            setTenantData(null)
        } finally {
            setLoading(false)
        }
    }

    const refreshMaintenance = async () => {
        try {
            const token = session?.access_token;
            if (!token) return;

            const response = await fetch(`${API_URL}/maintenance`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to refresh maintenance requests');

            const data = await response.json();
            setMaintenanceRequests(data || []);
        } catch (error) {
            console.error('Error refreshing maintenance:', error);
        }
    }

    const handleStripePayment = async (payment) => {
        if (!import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY) {
            dispatch(showErrorMessage('Stripe is not configured.'))
            return
        }

        // If it's adhoc, we don't have an ID yet, so we use a temp status
        setProcessingPayment(payment.isAdhoc ? 'creating' : payment.id)

        try {
            const token = session?.access_token
            if (!token) throw new Error('Authentication required')

            const payload = payment.isAdhoc
                ? {
                    adhoc_data: {
                        amount: payment.amount,
                        type: payment.type,
                        lease_id: payment.lease_id,
                        due_date: payment.due_date
                    }, return_url: window.location.origin
                }
                : { payment_id: payment.id, return_url: window.location.origin }

            // Call backend to create Stripe Checkout session
            const response = await fetch(`${API_URL}/rent-payment/create-session`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload),
            })

            if (!response.ok) {
                const err = await response.json()
                throw new Error(err.error || 'Failed to create payment session')
            }

            const { checkout_url } = await response.json()

            // Redirect to Stripe Checkout
            window.location.href = checkout_url

        } catch (error) {
            console.error('Payment error:', error)
            dispatch(showErrorMessage(error.message || 'Payment failed. Please try again.'))
            setProcessingPayment(null)
        }
    }

    const handleSubmitMaintenanceRequest = async (e) => {
        e.preventDefault()
        if (!tenantData || activeLeases.length === 0) {
            dispatch(showErrorMessage('No active lease found.'))
            return
        }
        try {
            const ownerId = activeLeases[0].owner_id;

            if (editingRequest) {
                const response = await fetch(`${API_URL}/maintenance/${editingRequest.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session?.access_token}`
                    },
                    body: JSON.stringify({
                        requestData: {
                            ...newMaintenanceRequest,
                        },
                        userId: ownerId // Backend uses this as owner_id
                    })
                });

                if (!response.ok) {
                    const err = await response.json();
                    throw new Error(err.error || 'Failed to update request');
                }
                dispatch(showSuccessMessage('Updated successfully!'))
            } else {
                const response = await fetch(`${API_URL}/maintenance`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session?.access_token}`
                    },
                    body: JSON.stringify({
                        requestData: {
                            ...newMaintenanceRequest,
                            property_id: activeLeases[0].property_id,
                            tenant_id: tenantData.id,
                            status: 'new'
                        },
                        userId: ownerId // Backend uses this as owner_id
                    })
                });

                if (!response.ok) {
                    const err = await response.json();
                    throw new Error(err.error || 'Failed to create request');
                }
                dispatch(showSuccessMessage('Submitted successfully!'))
            }
            setNewMaintenanceRequest({ title: '', description: '', priority: 'medium', category: 'general' })
            setEditingRequest(null)
            setShowMaintenanceForm(false)
            await refreshMaintenance()
        } catch (error) {
            console.error(error);
            dispatch(showErrorMessage(error.message || 'Error saving request.'))
        }
    }

    const handleCancelRequest = (request) => {
        dispatch(showConfirmMessage({
            message: `Are you sure you want to cancel "${request.title}"?`,
            onConfirm: async () => {
                try {
                    const response = await fetch(`${API_URL}/maintenance/${request.id}/status`, {
                        method: 'PATCH',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${session?.access_token}`
                        },
                        body: JSON.stringify({ status: 'cancelled' })
                    });

                    if (!response.ok) throw new Error('Failed to cancel request');

                    await refreshMaintenance()
                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage('Cancelled!'))
                } catch (error) {
                    dispatch(hideMessageModal())
                    dispatch(showErrorMessage('Failed to cancel.'))
                }
            }
        }))
    }

    const handleEditRequest = (request) => {
        setEditingRequest(request)
        setNewMaintenanceRequest({
            title: request.title,
            description: request.description,
            priority: request.priority,
            category: request.category
        })
        setShowMaintenanceForm(true)
    }

    const handleDeleteRequest = (request) => {
        dispatch(showConfirmMessage({
            message: `Are you sure you want to delete "${request.title}"?`,
            onConfirm: async () => {
                try {
                    const response = await fetch(`${API_URL}/maintenance/${request.id}`, {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${session?.access_token}`
                        }
                    });

                    if (!response.ok) throw new Error('Failed to delete request');

                    await refreshMaintenance()
                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage('Deleted!'))
                } catch (error) {
                    dispatch(hideMessageModal())
                    dispatch(showErrorMessage('Failed to delete.'))
                }
            }
        }))
    }

    const handleCancelPayment = (paymentId, paymentDesc = 'this payment') => {
        dispatch(showConfirmMessage({
            message: `Are you sure you want to cancel ${paymentDesc}?`,
            onConfirm: async () => {
                try {
                    dispatch(setMessageModalLoading(true))
                    const token = session?.access_token
                    if (!token) throw new Error('Authentication required')

                    const response = await fetch(`${API_URL}/rent-payment/${paymentId}`, {
                        method: 'DELETE',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    })

                    if (!response.ok) {
                        const err = await response.json()
                        throw new Error(err.error || 'Failed to cancel payment')
                    }

                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage('Payment cancelled successfully'))
                    await fetchTenantData() // Refresh everything
                } catch (error) {
                    console.error('Error cancelling payment:', error)
                    dispatch(setMessageModalLoading(false))
                    dispatch(showErrorMessage(error.message))
                }
            }
        }))
    }

    return {
        user, tenantData, activeLeases, payments, maintenanceRequests, documents,
        complianceChecklist, documentRequests,
        loading, showMaintenanceForm, setShowMaintenanceForm, newMaintenanceRequest,
        setNewMaintenanceRequest, processingPayment, editingRequest, setEditingRequest,
        leaseDocuments, viewingDocument, setViewingDocument, fetchTenantData,
        handleStripePayment, handleSubmitMaintenanceRequest, handleCancelRequest,
        handleEditRequest, handleDeleteRequest, handleCancelPayment, dispatch
    }
}
