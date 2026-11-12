import React, { useState, useEffect, useRef, useCallback } from 'react'
import { FileText, X, Edit2, Check, RefreshCw, Save, Eye, Edit, ZoomIn, ZoomOut } from 'lucide-react'
import { Document, Page } from 'react-pdf'
import Modal from '../Common/Modal'
import Button from '../Common/Button'
import SignaturePad from '../Common/SignaturePad'
import { generateLeasePdfBytes, getBcFieldMapping } from '../../utils/pdfGenerator'
import '../../utils/pdfWorker'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

// ─────────────────────────────────────────────────────────────────────────────
// Maps structured editableData → PDF AcroForm field names
// Field names must exactly match the PDF template's form field names
// ─────────────────────────────────────────────────────────────────────────────
const buildFieldMap = (data) => {
    if (!data) return {}
    const province = data.property?.province?.toUpperCase() || 'NL'

    if (province === 'BC') {
        const { textFields, checkBoxes } = getBcFieldMapping(data)
        return { ...textFields, ...checkBoxes }
    }

    // NL / Standard
    return {
        'Landlord company name and owner name':    data.landlord?.name || '',
        'Street Number and Name for service':      data.landlord?.address_line1 || '',
        'Apartment Number':                         data.landlord?.address_line2 || '',
        'City or Town':                            data.landlord?.city || '',
        'Province':                                data.landlord?.province || '',
        'Postal Code':                             data.landlord?.postal_code || '',
        'Email':                                   data.landlord?.email || '',
        'Telephone':                               data.landlord?.phone || '',
        'Tenant 1 Name':                           data.tenant?.name || '',
        'Email_2':                                 data.tenant?.email || '',
        'TelephoneCellular':                       data.tenant?.phone || '',
        'Agent Name company name and owner name':  'N/A',
        'Street Number and Name':                  'N/A',
        'City or Town_2':                          'N/A',
        'Text3':                                   data.property?.street_address || data.property?.address || '',
        'Text4':                                   data.property?.apartment_number || '',
        'City or Town_3':                          data.property?.city || '',
        'Postal Code_3':                           data.property?.postal_code || '',
        'The tenant will pay rent in the amount of': data.lease?.monthly_rent ? `$${data.lease.monthly_rent}` : '',
        'day of each month':                       '1st',
        'undefined_2':                             data.lease?.security_deposit ? `$${data.lease.security_deposit}` : '',
        'on':                                      new Date().toLocaleDateString('en-US'),
    }
}

const PdfReviewModal = ({ isOpen, onClose, leaseData, landlord, property, tenant, onFinalize, onSaveDraft, templateUrl, isFinalizing = false }) => {
    const [numPages, setNumPages] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isFinalizing2, setIsFinalizing2] = useState(false)
    const [isSavingDraft, setIsSavingDraft] = useState(false)
    const [error, setError] = useState(null)
    const [scale, setScale] = useState(1.2)
    const [activeTab, setActiveTab] = useState('pdf')

    // pdfFormValues is the SINGLE SOURCE OF TRUTH for all PDF field values.
    // Keys = PDF AcroForm field names, Values = string | boolean
    const [pdfFormValues, setPdfFormValues] = useState({})
    const pdfFormValuesRef = useRef({})

    // Sidebar state
    const [editableData, setEditableData] = useState({
        landlord: { ...landlord },
        tenant: { ...tenant },
        property: { ...property },
        lease: { ...leaseData },
    })
    const [landlordSignature, setLandlordSignature] = useState(null)
    const [showSignaturePad, setShowSignaturePad] = useState(false)

    const pdfViewerRef = useRef(null)
    const observerRef = useRef(null)
    const sigCanvas = useRef(null)

    // ─────────────────────────────────────────────────────────────────────────
    // DOM helpers — set a value on a PDF annotation input without firing events
    // ─────────────────────────────────────────────────────────────────────────
    const applyValueToInput = (input, value) => {
        if (input.type === 'checkbox' || input.type === 'radio') {
            const newChecked = !!value
            if (input.checked !== newChecked) input.checked = newChecked
        } else {
            const strVal = String(value)
            if (input.value !== strVal) input.value = strVal
        }
    }

    // Push all pdfFormValues to DOM inputs that exist right now
    const restoreAllToDom = useCallback(() => {
        if (!pdfViewerRef.current) return
        const saved = pdfFormValuesRef.current
        if (!saved || Object.keys(saved).length === 0) return
        const inputs = pdfViewerRef.current.querySelectorAll(
            '.annotationLayer input, .annotationLayer select, .annotationLayer textarea'
        )
        inputs.forEach(input => {
            const name = input.name || input.getAttribute('data-element-id') || input.id
            if (!name || !(name in saved)) return
            applyValueToInput(input, saved[name])
        })
    }, [])

    // ─────────────────────────────────────────────────────────────────────────
    // Attach change listeners to a single input
    // ─────────────────────────────────────────────────────────────────────────
    const attachListener = useCallback((input) => {
        const name = input.name || input.getAttribute('data-element-id') || input.id
        if (!name || input._pvAttached) return
        input._pvAttached = true

        const capture = (e) => {
            const val = (e.target.type === 'checkbox' || e.target.type === 'radio')
                ? e.target.checked : e.target.value
            console.log(`[PDF Form] "${name}" = `, val)
            pdfFormValuesRef.current = { ...pdfFormValuesRef.current, [name]: val }
            setPdfFormValues(prev => ({ ...prev, [name]: val }))
        }
        input.addEventListener('change', capture)
        if (input.type !== 'checkbox' && input.type !== 'radio') {
            input.addEventListener('input', capture)
        }

        // Immediately apply saved/initial value
        const saved = pdfFormValuesRef.current[name]
        if (saved !== undefined) applyValueToInput(input, saved)
    }, [])

    // ─────────────────────────────────────────────────────────────────────────
    // MutationObserver — watches for annotation inputs added to the DOM
    // ─────────────────────────────────────────────────────────────────────────
    const setupObserver = useCallback(() => {
        if (!pdfViewerRef.current) return
        observerRef.current?.disconnect()

        observerRef.current = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                mutation.addedNodes.forEach(node => {
                    if (node.nodeType !== 1) return
                    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(node.tagName)) {
                        attachListener(node)
                    }
                    node.querySelectorAll?.('input, select, textarea').forEach(attachListener)
                })
            })
        })
        observerRef.current.observe(pdfViewerRef.current, { childList: true, subtree: true })
    }, [attachListener])

    // Setup observer whenever the viewer ref is set (on first render)
    const setViewerRef = useCallback((el) => {
        pdfViewerRef.current = el
        if (el) setupObserver()
    }, [setupObserver])

    // Cleanup observer on unmount
    useEffect(() => () => observerRef.current?.disconnect(), [])

    // ─────────────────────────────────────────────────────────────────────────
    // When sidebar data changes → merge into pdfFormValues
    // ─────────────────────────────────────────────────────────────────────────
    useEffect(() => {
        if (!isOpen) return
        const fieldMap = buildFieldMap(editableData)
        const merged = { ...pdfFormValuesRef.current, ...fieldMap }
        pdfFormValuesRef.current = merged
        setPdfFormValues(merged)
    }, [editableData, isOpen])

    // When pdfFormValues state changes → push to DOM
    useEffect(() => {
        restoreAllToDom()
    }, [pdfFormValues, restoreAllToDom])

    // ─────────────────────────────────────────────────────────────────────────
    // Open/close: restore state from custom_lease_data
    // ─────────────────────────────────────────────────────────────────────────
    useEffect(() => {
        if (!isOpen) return

        setError(null)
        setIsLoading(true)
        setNumPages(null)
        setActiveTab('pdf')

        let newData = {
            landlord: { ...landlord },
            tenant: { ...tenant },
            property: { ...property },
            lease: { ...leaseData },
        }
        let savedFormValues = {}

        if (leaseData?.custom_lease_data) {
            let customData = leaseData.custom_lease_data
            if (typeof customData === 'string') {
                try { customData = JSON.parse(customData) } catch (e) { console.error('parse error', e) }
            }
            // Restore sidebar data
            newData = {
                landlord: customData.landlord || newData.landlord,
                tenant: customData.tenant || newData.tenant,
                property: customData.property || newData.property,
                lease: customData.lease || newData.lease,
            }
            if (customData.landlordSignature) setLandlordSignature(customData.landlordSignature)
            if (customData.pdfFormValues && Object.keys(customData.pdfFormValues).length > 0) {
                savedFormValues = customData.pdfFormValues
            }
        }

        setEditableData(newData)

        // If we have saved form values, use them. Otherwise, build from editableData.
        const initialValues = Object.keys(savedFormValues).length > 0
            ? savedFormValues
            : buildFieldMap(newData)

        pdfFormValuesRef.current = initialValues
        setPdfFormValues(initialValues)
    }, [isOpen])

    // Restore signature canvas when switching to edit tab
    useEffect(() => {
        if (activeTab === 'edit' && sigCanvas.current && landlordSignature) {
            if (sigCanvas.current.isEmpty()) sigCanvas.current.fromDataURL(landlordSignature)
        }
    }, [activeTab, landlordSignature])

    // ─────────────────────────────────────────────────────────────────────────
    // Event handlers
    // ─────────────────────────────────────────────────────────────────────────
    const handleFieldChange = (section, field, value) => {
        setEditableData(prev => ({
            ...prev,
            [section]: { ...prev[section], [field]: value }
        }))
    }

    const handleSaveDraftClick = async () => {
        if (!onSaveDraft) return
        setIsSavingDraft(true)
        try {
            await onSaveDraft({
                ...editableData,
                pdfFormValues,
                landlordSignature,
                templateUrl
            })
        } finally {
            setIsSavingDraft(false)
        }
    }

    const handleFinalize = async (isSendingToTenant = false) => {
        setIsFinalizing2(true)
        try {
            // Generate the locked PDF with pdf-lib for archiving/sending
            const bytes = await generateLeasePdfBytes({
                ...editableData,
                pdfFormValues,
                landlordSignature,
                signaturePosition: editableData.signaturePosition || { x: 0, y: 0, width: 320, height: 22 },
            }, templateUrl, true) // true = lock fields

            onFinalize(bytes, {
                ...editableData,
                pdfFormValues,
                landlordSignature,
                templateUrl,
                signing_status: isSendingToTenant ? 'pending_tenant' : 'fully_signed',
                landlord_signed_at: new Date().toISOString()
            })
        } catch (err) {
            console.error('Finalize error:', err)
        } finally {
            setIsFinalizing2(false)
        }
    }

    const docSource = templateUrl || '/standard-lease.pdf'

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={
                <div className="flex items-center justify-between w-full">
                    <span className="text-base sm:text-lg">Review Lease Agreement</span>
                    <div className="flex items-center gap-3">
                        {isLoading && (
                            <span className="flex items-center text-xs text-primary-600">
                                <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                                <span className="hidden sm:inline">Loading...</span>
                            </span>
                        )}
                        {/* Zoom */}
                        <div className="hidden sm:flex items-center gap-1 border border-slate-200 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setScale(s => Math.max(0.6, +(s - 0.2).toFixed(1)))}
                                className="p-1.5 hover:bg-slate-100 transition-colors"
                            >
                                <ZoomOut className="h-4 w-4 text-slate-600" />
                            </button>
                            <span className="px-2 text-xs text-slate-600 min-w-[38px] text-center">{Math.round(scale * 100)}%</span>
                            <button
                                onClick={() => setScale(s => Math.min(2.5, +(s + 0.2).toFixed(1)))}
                                className="p-1.5 hover:bg-slate-100 transition-colors"
                            >
                                <ZoomIn className="h-4 w-4 text-slate-600" />
                            </button>
                        </div>
                    </div>
                </div>
            }
            maxWidth="max-w-6xl"
            fullScreenOnMobile={true}
            footer={
                <div className="flex flex-col gap-2 w-full">
                    <div className="flex flex-col sm:hidden gap-2">
                        <Button onClick={() => handleFinalize(true)} isLoading={isFinalizing || isFinalizing2}
                            disabled={!landlordSignature || isFinalizing || isFinalizing2} className="w-full">
                            <Save className="h-4 w-4 mr-2" /> Send to Tenant
                        </Button>
                        <div className="grid grid-cols-2 gap-2">
                            <Button variant="ghost" onClick={handleSaveDraftClick} isLoading={isSavingDraft} className="w-full">
                                <Save className="h-4 w-4 mr-2" /> Save Draft
                            </Button>
                            <Button onClick={() => handleFinalize(false)} isLoading={isFinalizing || isFinalizing2}
                                disabled={isFinalizing || isFinalizing2} variant="primary" className="w-full">
                                <Check className="h-4 w-4 mr-2" /> Finalize
                            </Button>
                        </div>
                    </div>
                    <div className="hidden sm:flex justify-between w-full">
                        <Button variant="ghost" onClick={onClose}>Close</Button>
                        <div className="flex gap-3">
                            <Button variant="outline" onClick={handleSaveDraftClick} isLoading={isSavingDraft}>
                                <Save className="h-4 w-4 mr-2" /> Save Draft
                            </Button>
                            <Button onClick={() => handleFinalize(true)} isLoading={isFinalizing || isFinalizing2}
                                disabled={!landlordSignature || isFinalizing || isFinalizing2}>
                                <Save className="h-4 w-4 mr-2" /> Send to Tenant
                            </Button>
                            <Button onClick={() => handleFinalize(false)} isLoading={isFinalizing || isFinalizing2}
                                disabled={isFinalizing || isFinalizing2} variant="primary">
                                <Check className="h-4 w-4 mr-2" /> Finalize & Archive
                            </Button>
                        </div>
                    </div>
                </div>
            }
        >
            {/* Mobile Tab Nav */}
            <div className="lg:hidden mb-4">
                <div className="flex border-b border-gray-200">
                    <button onClick={() => setActiveTab('pdf')}
                        className={`flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'pdf' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500'}`}>
                        <Eye className="h-4 w-4 inline mr-2" /> View & Edit PDF
                    </button>
                    <button onClick={() => setActiveTab('edit')}
                        className={`flex-1 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'edit' ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500'}`}>
                        <Edit className="h-4 w-4 inline mr-2" /> Edit Details
                    </button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row h-auto lg:h-[70vh] gap-0 lg:gap-6">
                {/* PDF Viewer */}
                <div className={`flex-1 bg-slate-200 rounded-lg overflow-hidden border border-slate-300 relative ${activeTab === 'pdf' || window.innerWidth >= 1024 ? 'block' : 'hidden'} h-[calc(100vh-280px)] sm:h-[60vh] lg:h-auto flex flex-col`}>

                    {/* Hint banner */}
                    {!isLoading && !error && (
                        <div className="flex-shrink-0 px-3 py-2 bg-blue-50 border-b border-blue-100 flex items-center gap-2">
                            <span className="text-[11px] text-blue-700 font-medium">
                                ✏️ Click any field in the PDF to edit it directly. Use <strong>Save Draft</strong> to save your changes.
                            </span>
                        </div>
                    )}

                    {error && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white z-20 p-6 text-center">
                            <div className="p-3 bg-red-100 text-red-600 rounded-full mb-4"><X className="h-8 w-8" /></div>
                            <h3 className="text-lg font-bold text-slate-800 mb-2">PDF Load Error</h3>
                            <p className="text-sm text-slate-500 mb-4 max-w-sm">{error}</p>
                        </div>
                    )}

                    {!error && (
                        <div ref={setViewerRef} className="flex-1 overflow-auto" style={{ WebkitOverflowScrolling: 'touch' }}>
                            <Document
                                file={docSource}
                                onLoadSuccess={({ numPages }) => {
                                    setNumPages(numPages)
                                    setIsLoading(false)
                                    // Push values to DOM after document loads
                                    setTimeout(restoreAllToDom, 300)
                                }}
                                onLoadError={(err) => {
                                    console.error('PDF load error:', err)
                                    setError(`Failed to load PDF: ${err.message}`)
                                    setIsLoading(false)
                                }}
                                loading={
                                    <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                                        <RefreshCw className="h-10 w-10 text-primary-600 animate-spin mb-3" />
                                        <p className="text-sm font-medium text-slate-600">Loading PDF...</p>
                                    </div>
                                }
                                className="flex flex-col items-center py-4 gap-4"
                            >
                                {Array.from(new Array(numPages), (_, index) => (
                                    <Page
                                        key={`page_${index + 1}`}
                                        pageNumber={index + 1}
                                        scale={scale}
                                        renderTextLayer={false}
                                        renderAnnotationLayer={true}
                                        renderForms={true}
                                        className="shadow-lg"
                                        onRenderSuccess={() => {
                                            // Slight delay so annotation layer DOM is ready
                                            setTimeout(restoreAllToDom, 100)
                                        }}
                                    />
                                ))}
                            </Document>
                        </div>
                    )}
                </div>

                {/* Edit Sidebar */}
                <div className={`w-full lg:w-96 ${activeTab === 'edit' || window.innerWidth >= 1024 ? 'block' : 'hidden'} max-h-[calc(100vh-280px)] sm:max-h-[60vh] lg:max-h-none overflow-y-auto`}>
                    <div className="bg-slate-50 p-4 lg:p-5 rounded-lg border border-slate-200 space-y-5">

                        {/* Landlord */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center">
                                <div className="h-6 w-1 bg-primary-600 mr-2 rounded"></div>
                                Landlord Information
                            </h3>
                            <div className="space-y-3">
                                {[
                                    { label: 'Full Name', field: 'name', type: 'text', placeholder: 'John Doe' },
                                    { label: 'Phone', field: 'phone', type: 'tel', placeholder: '(555) 123-4567' },
                                    { label: 'Address', field: 'address_line1', type: 'text', placeholder: '123 Main St' },
                                    { label: 'City', field: 'city', type: 'text', placeholder: 'Toronto' },
                                    { label: 'Province', field: 'province', type: 'text', placeholder: 'NL' },
                                    { label: 'Postal Code', field: 'postal_code', type: 'text', placeholder: 'A1B2C3' },
                                ].map(({ label, field, type, placeholder }) => (
                                    <div key={field}>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</label>
                                        <input type={type} value={editableData.landlord?.[field] || ''} placeholder={placeholder}
                                            onChange={(e) => handleFieldChange('landlord', field, e.target.value)}
                                            className="w-full px-4 py-2.5 text-sm border-2 border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Tenant */}
                        <div className="space-y-3 pt-4 border-t-2 border-slate-200">
                            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center">
                                <div className="h-6 w-1 bg-primary-600 mr-2 rounded"></div>
                                Tenant Information
                            </h3>
                            <div className="space-y-3">
                                {[
                                    { label: 'Full Name', field: 'name', type: 'text', placeholder: 'Jane Smith' },
                                    { label: 'Phone', field: 'phone', type: 'tel', placeholder: '(555) 987-6543' },
                                    { label: 'Email', field: 'email', type: 'email', placeholder: 'tenant@email.com' },
                                ].map(({ label, field, type, placeholder }) => (
                                    <div key={field}>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</label>
                                        <input type={type} value={editableData.tenant?.[field] || ''} placeholder={placeholder}
                                            onChange={(e) => handleFieldChange('tenant', field, e.target.value)}
                                            className="w-full px-4 py-2.5 text-sm border-2 border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all" />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Lease */}
                        <div className="space-y-3 pt-4 border-t-2 border-slate-200">
                            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center">
                                <div className="h-6 w-1 bg-primary-600 mr-2 rounded"></div>
                                Lease Details
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Monthly Rent</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                                        <input type="number" value={editableData.lease?.monthly_rent || ''}
                                            onChange={(e) => handleFieldChange('lease', 'monthly_rent', e.target.value)}
                                            className="w-full pl-8 pr-4 py-2.5 text-sm border-2 border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                                            placeholder="2000" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1.5">Deposit</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                                        <input type="number" value={editableData.lease?.security_deposit || ''}
                                            onChange={(e) => handleFieldChange('lease', 'security_deposit', e.target.value)}
                                            className="w-full pl-8 pr-4 py-2.5 text-sm border-2 border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                                            placeholder="1000" />
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-600 mb-1.5">Start Date</label>
                                <input type="date" value={editableData.lease?.start_date || ''}
                                    onChange={(e) => handleFieldChange('lease', 'start_date', e.target.value)}
                                    className="w-full px-4 py-2.5 text-sm border-2 border-slate-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all" />
                            </div>
                        </div>

                        {/* Signature */}
                        <div className="space-y-3 pt-4 border-t-2 border-slate-200">
                            <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wide flex items-center">
                                <div className="h-6 w-1 bg-primary-600 mr-2 rounded"></div>
                                Landlord Signature
                            </h3>
                            {landlordSignature ? (
                                <div className="relative bg-white border-2 border-slate-200 rounded-lg p-4 group">
                                    <img src={landlordSignature} alt="Signature" className="max-h-24 mx-auto" />
                                    <button onClick={() => setLandlordSignature(null)}
                                        className="absolute top-2 right-2 p-2 bg-red-100 text-red-600 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-200">
                                        <X className="h-4 w-4" />
                                    </button>
                                    <p className="text-[10px] text-slate-400 text-center mt-1">Signature will be embedded on Finalize</p>
                                </div>
                            ) : (
                                <div>
                                    {!showSignaturePad ? (
                                        <Button variant="outline" onClick={() => setShowSignaturePad(true)} className="w-full py-3">
                                            <Edit2 className="h-4 w-4 mr-2" /> Draw Signature
                                        </Button>
                                    ) : (
                                        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/80 p-4 sm:p-6 backdrop-blur-sm">
                                            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col overflow-hidden">
                                                <div className="p-4 sm:p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                                                    <h3 className="text-xl font-bold text-slate-800">Draw Landlord Signature</h3>
                                                    <button onClick={() => setShowSignaturePad(false)} className="p-2 bg-white rounded-full text-slate-500 hover:text-slate-800 shadow-sm border border-slate-200">
                                                        <X className="h-5 w-5" />
                                                    </button>
                                                </div>
                                                <div className="p-6 bg-slate-50 flex-1 min-h-[400px]">
                                                    <SignaturePad
                                                        ref={sigCanvas}
                                                        onSave={(sig) => { setLandlordSignature(sig); setShowSignaturePad(false) }}
                                                        onCancel={() => setShowSignaturePad(false)}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    )
}

export default PdfReviewModal
