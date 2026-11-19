import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../state/AppStateProvider'
import { FileText, Check, AlertCircle, Loader2, X, Edit2 } from 'lucide-react'
import { fetchPublicLeaseById, finalizePublicTenantSigning } from '../state/leases'
import { generateLeasePdfBytes } from '../utils/pdfGenerator'
import SignaturePad from '../components/Common/SignaturePad'
import Button from '../components/Common/Button'
import { getProvinceName } from '../utils/templateMatcher'

const PublicLeaseReview = () => {
    const { leaseId } = useParams()
    const dispatch = useAppDispatch()
    const navigate = useNavigate()

    const [lease, setLease] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [pdfUrl, setPdfUrl] = useState(null)
    const [pdfBytes, setPdfBytes] = useState(null)
    const [tenantSignature, setTenantSignature] = useState(null)
    const [isSigning, setIsSigning] = useState(false)
    const [isFinalizing, setIsFinalizing] = useState(false)
    const [emergencyContact, setEmergencyContact] = useState({
        name: '',
        address: '',
        apartment: '',
        city: '',
        province: '',
        postalCode: '',
        email: '',
        phone: '',
        cellular: ''
    })
    const [declarationChecked, setDeclarationChecked] = useState(false)

    useEffect(() => {
        const loadLease = async () => {
            try {
                // 1. Fetch Lease Data (Publicly)
                const result = await dispatch(fetchPublicLeaseById(leaseId)).unwrap()
                if (!result) {
                    throw new Error('Lease agreement not found or access denied. Please contact your landlord.')
                }
                setLease(result)

                // 2. Use the document from the enriched lease object
                const leaseDoc = result.document;

                if (leaseDoc && leaseDoc.file_url) {
                    const response = await fetch(leaseDoc.file_url)
                    if (!response.ok) {
                        throw new Error('Failed to download lease file. It might have been moved or deleted.')
                    }
                    const bytes = await response.arrayBuffer()
                    setPdfBytes(new Uint8Array(bytes))

                    const blob = new Blob([bytes], { type: 'application/pdf' })
                    setPdfUrl(URL.createObjectURL(blob))
                } else {
                    console.error('Lease document missing from result:', result)
                    throw new Error('Lease agreement document is missing. Please contact your landlord.')
                }
            } catch (err) {
                console.error('PublicLeaseReview Load Error:', err)
                setError(err.message || 'Failed to load lease. Please verify the link.')
            } finally {
                setLoading(false)
            }
        }
        loadLease()
    }, [leaseId, dispatch])

    const handleSign = async (signatureData) => {
        setTenantSignature(signatureData)
        setIsSigning(false)

        // Update local preview with signature
        try {
            // We use the same generator logic but passing the existing bytes as template
            // Actually, generateLeasePdfBytes expects data. We need a way to just overlay signature.
            // For now, let's keep it simple: we'll re-generate the full PDF with both signatures
            // if we have all the data. Wait, tenant doesn't have all the landlord data in the same format.

            // Better: We'll update the generator to accept "existingPdfBytes" as an option.
            // But let's just do it in the finalize step for now to avoid complexity in preview.
        } catch (err) {
            console.error('Preview update failed:', err)
        }
    }

    const handleFinalize = async () => {
        if (!declarationChecked) {
            setError('Please acknowledge the tenant declaration before signing.')
            return
        }

        setIsFinalizing(true)
        try {
            // Embed tenant signature into existing PDF bytes
            // We'll reuse the logic from pdfGenerator but in a more direct way
            const { PDFDocument } = await import('pdf-lib')
            const pdfDoc = await PDFDocument.load(pdfBytes)
            const form = pdfDoc.getForm()
            const pages = pdfDoc.getPages()
            const lastPage = pages[pages.length - 1]

            // 1. Inject Emergency Contact Info (Part 17)
            try {
                const safeSet = (name, val) => {
                    try { form.getTextField(name).setText(val || '') } catch (e) { console.warn('Field missing:', name) }
                }

                safeSet('In the event of an emergency I authorize the landlord to contact the following Name', emergencyContact.name)
                safeSet('Street Number and Name_3', emergencyContact.address)
                safeSet('Apartment Number_4', emergencyContact.apartment)
                safeSet('City or Town_5', emergencyContact.city)
                safeSet('Province_4', emergencyContact.province)
                safeSet('Postal Code_5', emergencyContact.postalCode)
                safeSet('Email_6', emergencyContact.email)
                safeSet('Telephone_4', emergencyContact.phone)
                safeSet('Cellular_4', emergencyContact.cellular)
            } catch (e) {
                console.error('Error filling emergency contact:', e)
            }

            // 2. Inject Date (Part 20)
            try {
                const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                // Tenant Date is likely Text20 (Signature16 is Tenant)
                // Landlord Date is likely Text19
                const dateField = form.getTextField('Text20')
                dateField.setText(today)
                // Also fill Text19 (Landlord Date) if empty and we have it
                if (lease.landlord_signed_at) {
                    const landlordDate = new Date(lease.landlord_signed_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                    try { form.getTextField('Text19').setText(landlordDate) } catch (e) { }
                }
            } catch (e) {
                console.error('Error filling date:', e)
            }

            const rawData = tenantSignature.replace(/^data:image\/\w+;base64,/, '')
            const imageBytes = Uint8Array.from(atob(rawData), c => c.charCodeAt(0))
            const image = await pdfDoc.embedPng(imageBytes)

            // Tenant Signature coordinates (Signature16)
            const rect = { x: 34.7, y: 474.1, width: 319.6, height: 21.6 }
            const { width, height } = image.scaleToFit(rect.width, rect.height)
            lastPage.drawImage(image, {
                x: rect.x,
                y: rect.y,
                width,
                height,
            })

            const finalPdfBytes = await pdfDoc.save()

            await dispatch(finalizePublicTenantSigning({
                leaseId,
                pdfBytes: finalPdfBytes,
                tenantSignedAt: new Date().toISOString()
            })).unwrap()

            setLease(prev => ({ ...prev, signing_status: 'fully_signed' }))
        } catch (err) {
            setError('Failed to finalize signing: ' + err.message)
        } finally {
            setIsFinalizing(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-center">
                    <Loader2 className="h-10 w-10 text-primary-600 animate-spin mx-auto mb-4" />
                    <p className="text-slate-600 font-medium">Loading lease agreement...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center">
                    <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Error</h2>
                    <p className="text-slate-600 mb-6">{error}</p>
                    <Button onClick={() => window.location.reload()} className="w-full">Try Again</Button>
                </div>
            </div>
        )
    }

    if (lease?.signing_status === 'fully_signed') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl text-center">
                    <div className="h-20 w-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                        <Check className="h-10 w-10" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">Signatures Complete!</h2>
                    <p className="text-slate-600 mb-8 leading-relaxed">
                        The lease agreement for <strong>{lease.property?.title}</strong> has been fully signed by both parties. You can now access your apartment as per the agreement.
                    </p>
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 mb-8 inline-block text-left w-full">
                        <div className="flex items-center text-sm text-slate-600 mb-2">
                            <Check className="h-4 w-4 text-green-500 mr-2" />
                            Landlord Signed: {new Date(lease.landlord_signed_at).toLocaleDateString()}
                        </div>
                        <div className="flex items-center text-sm text-slate-600">
                            <Check className="h-4 w-4 text-green-500 mr-2" />
                            Tenant Signed: {new Date(lease.tenant_signed_at).toLocaleDateString()}
                        </div>
                    </div>
                    <Button variant="primary" className="w-full" onClick={() => navigate('/')}>
                        Back to Home
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-100 p-4 lg:p-8">
            <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
                {/* PDF Viewer */}
                <div className="flex-1 bg-white rounded-2xl shadow-xl overflow-hidden flex flex-col">
                    <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
                        <div className="flex items-center">
                            <div className="p-2 bg-primary-100 text-primary-600 rounded-lg mr-3">
                                <FileText className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-lg font-bold text-slate-900">Lease Agreement</h1>
                                <p className="text-xs text-slate-500">{lease.property?.title}</p>
                            </div>
                        </div>
                        <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-bold rounded-full border border-amber-200 uppercase tracking-wider">
                            Pending Your Signature
                        </span>
                    </div>
                    <div className="flex-1 h-[70vh]">
                        {pdfUrl ? (
                            <iframe
                                src={`${pdfUrl}#toolbar=0&navpanes=0`}
                                className="w-full h-full border-none"
                                title="Lease Preview"
                            />
                        ) : (
                            <div className="flex items-center justify-center h-full text-slate-400 italic">
                                Loading preview...
                            </div>
                        )}
                    </div>
                </div>

                {/* Signing Sidebar */}
                <div className="w-full lg:w-96 space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-xl border border-slate-100">
                        <h2 className="text-xl font-bold text-slate-900 mb-4 tracking-tight">Lease Review</h2>
                        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                            Hello <strong>{lease.tenant?.name}</strong>, please review the lease details for your new home at <strong>{lease.property?.title}</strong>.
                            <br /><br />
                            <span className="font-bold text-amber-600">Note:</span> Please enter your "Emergency Contact" information in the form below. <span className="underline">Typing directly in the PDF preview will NOT be saved.</span>
                        </p>

                        <div className="space-y-4 mb-8">
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Monthly Rent</div>
                                <div className="text-2xl font-black text-slate-900">${lease.monthly_rent?.toLocaleString()}</div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Start Date</div>
                                    <div className="text-sm font-bold text-slate-700">{new Date(lease.start_date).toLocaleDateString()}</div>
                                </div>
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Security Deposit</div>
                                    <div className="text-sm font-bold text-slate-700">${lease.security_deposit?.toLocaleString() || '0'}</div>
                                </div>
                            </div>
                        </div>

                        <div className="mb-8 pt-6 border-t border-slate-100">
                            <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-tighter">Emergency Contact</h3>
                            <div className="space-y-3">
                                <label className="block text-xs font-medium text-slate-700">Full Name</label>
                                <input
                                    type="text"
                                    placeholder="Contact Person Name"
                                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20"
                                    value={emergencyContact.name}
                                    onChange={e => setEmergencyContact(prev => ({ ...prev, name: e.target.value }))}
                                />

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700">Phone</label>
                                        <input
                                            type="tel"
                                            placeholder="Telephone"
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20"
                                            value={emergencyContact.phone}
                                            onChange={e => setEmergencyContact(prev => ({ ...prev, phone: e.target.value }))}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-slate-700">Cellular</label>
                                        <input
                                            type="tel"
                                            placeholder="Cellular"
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20"
                                            value={emergencyContact.cellular}
                                            onChange={e => setEmergencyContact(prev => ({ ...prev, cellular: e.target.value }))}
                                        />
                                    </div>
                                </div>

                                <label className="block text-xs font-medium text-slate-700">Email</label>
                                <input
                                    type="email"
                                    placeholder="Email Address"
                                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20"
                                    value={emergencyContact.email}
                                    onChange={e => setEmergencyContact(prev => ({ ...prev, email: e.target.value }))}
                                />

                                <div className="space-y-2 pt-2">
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Address</label>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="col-span-2">
                                            <input
                                                type="text"
                                                placeholder="Street No. & Name"
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20"
                                                value={emergencyContact.address}
                                                onChange={e => setEmergencyContact(prev => ({ ...prev, address: e.target.value }))}
                                            />
                                        </div>
                                        <div>
                                            <input
                                                type="text"
                                                placeholder="Apt #"
                                                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20"
                                                value={emergencyContact.apartment}
                                                onChange={e => setEmergencyContact(prev => ({ ...prev, apartment: e.target.value }))}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            placeholder="City/Town"
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20"
                                            value={emergencyContact.city}
                                            onChange={e => setEmergencyContact(prev => ({ ...prev, city: e.target.value }))}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Province"
                                            className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20"
                                            value={emergencyContact.province}
                                            onChange={e => setEmergencyContact(prev => ({ ...prev, province: e.target.value }))}
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Postal Code"
                                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500/20"
                                        value={emergencyContact.postalCode}
                                        onChange={e => setEmergencyContact(prev => ({ ...prev, postalCode: e.target.value }))}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100">
                            <h3 className="text-sm font-bold text-slate-900 mb-4 uppercase tracking-tighter">Agreement & Signature</h3>

                            <label className="flex items-start mb-4 cursor-pointer gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                                <div className="relative flex items-center">
                                    <input
                                        type="checkbox"
                                        className="w-5 h-5 border-2 border-slate-300 rounded text-primary-600 focus:ring-2 focus:ring-primary-500/20"
                                        checked={declarationChecked}
                                        onChange={e => setDeclarationChecked(e.target.checked)}
                                    />
                                </div>
                                <span className="text-sm text-slate-600 leading-snug pt-0.5">
                                    I acknowledge receipt of this agreement and agree to the terms.
                                </span>
                            </label>

                            {tenantSignature ? (
                                <div className="relative bg-slate-50 border border-slate-200 rounded-xl p-4 group">
                                    <img src={tenantSignature} alt="Tenant Signature" className="max-h-24 mx-auto" />
                                    <button
                                        onClick={() => setTenantSignature(null)}
                                        className="absolute top-2 right-2 p-1.5 bg-red-100 text-red-600 rounded-lg opacity-0 group-hover:opacity-100 transition-all hover:bg-red-200"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {!isSigning ? (
                                        <button
                                            onClick={() => setIsSigning(true)}
                                            className="w-full flex items-center justify-center p-8 border-2 border-dashed border-primary-200 rounded-2xl text-primary-600 hover:border-primary-400 hover:bg-primary-50 transition-all group"
                                        >
                                            <div className="text-center">
                                                <Edit2 className="h-8 w-8 mx-auto mb-2 opacity-50 group-hover:opacity-100" />
                                                <span className="font-bold">Provide Signature</span>
                                            </div>
                                        </button>
                                    ) : (
                                        <SignaturePad
                                            title="Sign with mouse or touch"
                                            onSave={handleSign}
                                            onCancel={() => setIsSigning(false)}
                                        />
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="mt-8">
                            <Button
                                className="w-full h-14 text-lg shadow-lg shadow-primary-200"
                                disabled={!tenantSignature || isFinalizing || !declarationChecked}
                                isLoading={isFinalizing}
                                onClick={handleFinalize}
                            >
                                <Check className="h-6 w-6 mr-2" />
                                Review & Confirm Agreement
                            </Button>
                        </div>
                    </div>

                    <div className="text-center">
                        <p className="text-xs text-slate-400 max-w-[200px] mx-auto leading-relaxed italic">
                            By signing this document, you agree to the terms and conditions outlined in the {getProvinceName(lease?.property?.province)} Standard Rental Agreement.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PublicLeaseReview
