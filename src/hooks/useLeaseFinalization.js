import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { supabase } from '../lib/supabase'
import { updateLease, createLease, fetchLeases } from '../store/slices/leasesSlice'
import {
    createDocument,
    updateDocument,
    fetchDocuments,
    deleteDocument
} from '../store/slices/documentsSlice'
import { createTenant, deleteTenant } from '../store/slices/tenantsSlice'
import { updateApplicationStatus } from '../store/slices/applicationsSlice'
import {
    setShowForm,
    setEditingItem,
    showSuccessMessage,
    showErrorMessage
} from '../store/slices/uiSlice'
import { generateLeasePdfBytes } from '../utils/pdfGenerator'

export const useLeaseFinalization = (user, ui, documents, fetchLeasesAction, fetchDocumentsAction) => {
    const dispatch = useDispatch()
    const [isFinalizingLease, setIsFinalizingLease] = useState(false)

    const handleFinalizeLease = async (pdfBytes, editedData, pendingLeaseData, setIsReviewingLease) => {
        setIsFinalizingLease(true)
        let createdTenantId = null
        let createdLeaseId = null
        let createdDocumentId = null

        try {
            const leaseData = editedData.lease
            const { signing_status, landlord_signed_at } = editedData
            const isEditMode = ui.editingItem?.id && ui.editingItem?.id !== 'new'
            const existingLeaseId = isEditMode ? ui.editingItem.id : null
            let finalTenantId = leaseData.tenant_id
            const { application_id, pending_tenant_data, landlord, tenant_id: _tid, isRenewal, originalLeaseId, ...cleanLeaseData } = leaseData

            const editingPropertyId = ui.editingItem?.property_id !== 'pending_new_tenant'
                ? ui.editingItem?.property_id
                : null

            const propertyId = cleanLeaseData.property_id ||
                editedData.property?.id ||
                pendingLeaseData?.property_id ||
                editingPropertyId

            if (!propertyId) throw new Error("Property selection is missing.")

            if (leaseData.tenant_id === 'pending_new_tenant') {
                // Strip the temporary "pending_new_tenant" ID from the payload
                const { id: _tempId, ...cleanTenantData } = editedData.tenant

                const newTenant = await dispatch(createTenant({
                    tenantData: cleanTenantData,
                    userId: user.id
                })).unwrap()
                createdTenantId = newTenant.id
                finalTenantId = newTenant.id
            }

            let leaseResult
            if (isEditMode && existingLeaseId) {
                leaseResult = await dispatch(updateLease({
                    id: existingLeaseId,
                    leaseData: {
                        ...cleanLeaseData,
                        custom_lease_data: editedData,
                        property_id: propertyId,
                        tenant_id: finalTenantId,
                        status: 'active',
                        signing_status: signing_status || 'fully_signed',
                        landlord_signed_at
                    }
                })).unwrap()
            } else {
                leaseResult = await dispatch(createLease({
                    leaseData: {
                        ...cleanLeaseData,
                        custom_lease_data: editedData,
                        property_id: propertyId,
                        tenant_id: finalTenantId,
                        status: 'active',
                        signing_status: signing_status || 'fully_signed',
                        landlord_signed_at
                    },
                    userId: user.id
                })).unwrap()
                createdLeaseId = leaseResult.id

                // IF this was a renewal, mark the original lease as expired/archived
                if (isRenewal && originalLeaseId) {
                    try {
                        await dispatch(updateLease({
                            id: originalLeaseId,
                            leaseData: { status: 'expired' },
                            userId: user.id
                        })).unwrap()
                    } catch (expireError) {
                        console.error('Failed to auto-expire original lease during renewal:', expireError)
                    }
                }
            }

            let finalPdfBytes = pdfBytes
            if (signing_status === 'pending_tenant') {
                finalPdfBytes = await generateLeasePdfBytes({
                    ...editedData,
                    landlordSignature: editedData.landlordSignature,
                    signaturePosition: editedData.signaturePosition
                }, editedData.templateUrl, true)
            }
            const pdfFile = new File(
                [finalPdfBytes],
                `${editedData.tenant?.name || 'Tenant'}_${editedData.property?.title || 'Property'}.pdf`,
                { type: 'application/pdf' }
            )
            const existingDoc = documents.items?.find(doc => doc.lease_id === leaseResult.id)

            const documentName = `${editedData.tenant?.name || 'Tenant'}_${editedData.property?.title || 'Property'}`

            if (existingDoc) {
                await dispatch(updateDocument({
                    id: existingDoc.id,
                    documentData: {
                        name: documentName,
                        type: 'lease_agreement',
                        property_id: propertyId,
                        tenant_id: finalTenantId,
                        lease_id: leaseResult.id,
                        file: pdfFile
                    }
                })).unwrap()
            } else {
                const docResult = await dispatch(createDocument({
                    documentData: {
                        name: documentName,
                        type: 'lease_agreement',
                        property_id: propertyId,
                        tenant_id: finalTenantId,
                        lease_id: leaseResult.id,
                        file: pdfFile
                    },
                    userId: user.id
                })).unwrap()
                createdDocumentId = docResult.id
            }

            const appId = application_id || ui.editingItem?.application_id
            if (appId) {
                await dispatch(updateApplicationStatus({
                    id: appId,
                    status: 'approved'
                })).unwrap()
            }

            setIsReviewingLease(false)
            dispatch(setShowForm(false))
            dispatch(setEditingItem(null))

            const leaseLink = `${window.location.origin}/lease/${leaseResult.id}/review`
            dispatch(showSuccessMessage(
                signing_status === 'pending_tenant'
                    ? `Lease Link: ${leaseLink}.`
                    : "Lease finalized!"
            ))

            if (signing_status === 'pending_tenant') {
                try {
                    await supabase.functions.invoke('send-lease-email', {
                        body: {
                            email: editedData.tenant?.email,
                            redirectTo: leaseLink
                        }
                    })
                } catch (e) { }
            }
            dispatch(fetchDocuments(user.id))
            dispatch(fetchLeases(user.id))
        } catch (error) {
            if (createdDocumentId) dispatch(deleteDocument({ id: createdDocumentId, userId: user.id }))
            dispatch(showErrorMessage(`Error: ${error.message}`))
        } finally { setIsFinalizingLease(false) }
    }

    return { isFinalizingLease, handleFinalizeLease }
}
