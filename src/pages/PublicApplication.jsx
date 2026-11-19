import React, { useState, useEffect } from 'react'
import { useAppDispatch } from '../state/AppStateProvider'
import { submitPublicApplication } from '../state/applications'
import {
    CheckCircle, AlertCircle, Home, Loader2, Send,
    Bed, Bath, DollarSign, User, Phone, Mail,
    Briefcase, Calendar, Users, PawPrint, Building2, Shield, Upload, FileText, X, HeartPulse
} from 'lucide-react'
import { useSearchParams, Link } from 'react-router-dom'
import { API_URL } from '../config/api'

const Field = ({ label, required, children }) => (
    <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {children}
    </div>
)

const inputCls = "w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none text-sm"
const selectCls = `${inputCls} appearance-none`

const SectionHeader = ({ icon: Icon, title, subtitle }) => (
    <div className="flex items-center gap-3 mb-5 pb-3 border-b border-gray-100">
        <div className="p-2 bg-primary-50 text-primary-600 rounded-xl">
            <Icon className="h-5 w-5" />
        </div>
        <div>
            <h3 className="font-bold text-gray-900 text-base">{title}</h3>
            {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
    </div>
)

const PublicApplication = () => {
    const dispatch = useAppDispatch()
    const [searchParams] = useSearchParams()
    const landlordId = searchParams.get('ref')
    const propertyId = searchParams.get('property')
    const listingId = searchParams.get('listing')
    const unitId = searchParams.get('unit')
    const emailParam = searchParams.get('email')

    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState(null)
    const [propertyDetails, setPropertyDetails] = useState(null)
    const [unitDetails, setUnitDetails] = useState(null)
    const [activeImage, setActiveImage] = useState(0)
    const [existingStatus, setExistingStatus] = useState(null)
    const [loadingStatus, setLoadingStatus] = useState(!!(emailParam && landlordId))
    const [incomeFiles, setIncomeFiles] = useState([])
    const [referenceFiles, setReferenceFiles] = useState([])

    const [formData, setFormData] = useState({
        // Personal
        first_name: '',
        last_name: '',
        email: emailParam || '',
        phone: '',
        // Emergency Contact
        emergency_contact: '',
        emergency_phone: '',
        // Occupancy
        num_adults: '1',
        num_children: '0',
        has_pets: 'no',
        pet_details: '',
        smokes_inside: 'no',
        // Dates
        desired_move_in: '',
        // Employment
        employer: '',
        job_title: '',
        income: '', // monthly household income
        // Current landlord
        current_landlord_name: '',
        current_landlord_phone: '',
        // Agreement
        authorize_reference_check: 'yes',
        // Additional
        additional_info: ''
    })

    useEffect(() => {
        if (propertyId) {
            fetch(`${API_URL}/properties/public/${propertyId}`)
                .then(res => res.ok ? res.json() : null)
                .then(data => data && setPropertyDetails(data))
                .catch(() => {})
        }
    }, [propertyId])

    useEffect(() => {
        if (unitId) {
            fetch(`${API_URL}/properties/public/units/${unitId}`)
                .then(res => res.ok ? res.json() : null)
                .then(data => data && setUnitDetails(data))
                .catch(() => {})
        }
    }, [unitId])

    useEffect(() => {
        if (emailParam && landlordId) {
            fetch(`${API_URL}/applications/public/status?ref=${landlordId}&property=${propertyId || ''}&email=${encodeURIComponent(emailParam)}`)
                .then(res => res.ok ? res.json() : null)
                .then(data => {
                    if (data && data.status && data.status !== 'invited') {
                        setExistingStatus(data)
                    }
                })
                .catch(() => {})
                .finally(() => setLoadingStatus(false))
        }
    }, [emailParam, landlordId, propertyId])

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const ALLOWED_DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png',
        'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']

    const handleDocFiles = (e, setFiles, maxCount = 5) => {
        const files = Array.from(e.target.files)
        const invalid = files.filter(f => !ALLOWED_DOC_TYPES.includes(f.type))
        if (invalid.length > 0) {
            setError(`Only PDF, JPEG, PNG or Word documents are allowed.`)
            e.target.value = ''
            return
        }
        setFiles(prev => {
            const combined = [...prev, ...files].slice(0, maxCount)
            return combined
        })
        e.target.value = ''
    }

    const removeFile = (setFiles, index) => {
        setFiles(prev => prev.filter((_, i) => i !== index))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            if (!landlordId) {
                throw new Error("Application link is invalid (missing landlord reference). Please request a new link.")
            }

            await dispatch(submitPublicApplication({
                ...formData,
                has_pets: formData.has_pets === 'yes',
                smokes_inside: formData.smokes_inside === 'yes',
                authorize_reference_check: formData.authorize_reference_check === 'yes',
                num_adults: parseInt(formData.num_adults) || 1,
                num_children: parseInt(formData.num_children) || 0,
                income: formData.income ? parseFloat(formData.income) : null,
                landlord_id: landlordId,
                property_id: propertyId || null,
                unit_id: unitId || null,
                listing_id: listingId || null,
                status: 'pending',
                created_at: new Date().toISOString(),
                incomeFiles,
                referenceFiles
            })).unwrap()

            setSuccess(true)
            window.scrollTo({ top: 0, behavior: 'smooth' })
        } catch (err) {
            setError(err.message || 'Failed to submit application. Please try again.')
            window.scrollTo({ top: 0, behavior: 'smooth' })
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white flex flex-col items-center justify-center p-4">
                <div className="bg-white p-10 rounded-3xl shadow-xl max-w-md w-full text-center border border-gray-100">
                    <div className="h-20 w-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                        <CheckCircle className="h-10 w-10" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Application Received!</h1>
                    <p className="text-gray-500 mb-8 leading-relaxed">
                        Thank you for applying. Your details have been submitted and the landlord will be in touch shortly.
                    </p>
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center px-6 py-3 text-base font-bold rounded-2xl text-white hover:opacity-90 transition-all w-full shadow-lg shadow-primary-200"
                        style={{ background: 'linear-gradient(135deg, #0C3F25, #1D6B3A)' }}
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        )
    }

    if (loadingStatus) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white flex items-center justify-center p-4">
                <Loader2 className="animate-spin h-8 w-8 text-primary-600" />
            </div>
        )
    }

    if (existingStatus) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-primary-50 to-white flex flex-col items-center justify-center p-4">
                <div className="bg-white p-10 rounded-3xl shadow-xl max-w-md w-full text-center border border-gray-100">
                    <div className={`h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner ${
                        existingStatus.status === 'approved' ? 'bg-emerald-100 text-emerald-600' :
                        existingStatus.status === 'rejected' ? 'bg-red-100 text-red-600' :
                        'bg-amber-100 text-amber-600'
                    }`}>
                        {existingStatus.status === 'approved' && <CheckCircle className="h-10 w-10" />}
                        {existingStatus.status === 'rejected' && <AlertCircle className="h-10 w-10" />}
                        {existingStatus.status === 'pending' && <Loader2 className="h-10 w-10 animate-spin" />}
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2 capitalize">
                        Application {existingStatus.status}
                    </h1>
                    <p className="text-gray-500 mb-8 leading-relaxed">
                        {existingStatus.status === 'approved' && "Congratulations! Your application has been approved."}
                        {existingStatus.status === 'rejected' && "Unfortunately, your application was not approved at this time."}
                        {existingStatus.status === 'pending' && "Your application is currently under review by the landlord. You will be notified once a decision is made."}
                    </p>
                    <div className="bg-gray-50 rounded-xl p-4 text-left mb-8">
                        <div className="text-sm font-semibold text-gray-700 mb-1">Application Details</div>
                        <div className="text-xs text-gray-500">Email: {emailParam}</div>
                        {existingStatus.property_title && (
                            <div className="text-xs text-gray-500 mt-1">Property: {existingStatus.property_title}</div>
                        )}
                        <div className="text-xs text-gray-500 mt-1">Submitted: {new Date(existingStatus.created_at).toLocaleDateString()}</div>
                    </div>
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center px-6 py-3 text-base font-bold rounded-2xl text-primary-700 bg-primary-50 hover:bg-primary-100 transition-all w-full"
                    >
                        Back to Home
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-primary-50/30">
            {/* Header */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 items-center gap-3">
                        <div 
                            className="h-8 w-8 rounded-xl flex items-center justify-center shadow-md text-white"
                            style={{ background: 'linear-gradient(135deg, #0C3F25, #1D6B3A)' }}
                        >
                            <Home className="h-5 w-5" />
                        </div>
                        <span className="text-xl font-bold text-gray-900">RentPulse</span>
                        <span className="ml-auto text-xs text-gray-400 font-medium">Rental Application</span>
                    </div>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
                {/* Page title */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-900 sm:text-4xl mb-3 tracking-tight">
                        Rental Application
                    </h1>
                    <p className="text-gray-500 max-w-lg mx-auto">
                        Takes about 2–3 minutes. All information is kept confidential and used solely for screening purposes.
                    </p>
                </div>

                {/* Property Gallery + Info Card */}
                {propertyDetails && (() => {
                    let parsedImages = [];
                    try {
                        parsedImages = typeof propertyDetails.images === 'string' 
                            ? JSON.parse(propertyDetails.images) 
                            : (propertyDetails.images || []);
                    } catch (e) {
                        parsedImages = [];
                    }

                    const allImages = [
                        ...(parsedImages.map(i => i.url) || []),
                        ...(propertyDetails.image_url && !parsedImages.length ? [propertyDetails.image_url] : [])
                    ].filter(Boolean)

                    return (
                        <div className="bg-white border border-primary-100 rounded-2xl mb-6 shadow-sm overflow-hidden">
                            {/* Image Gallery */}
                            {allImages.length > 0 && (
                                <div className="relative">
                                    <img
                                        src={allImages[activeImage]}
                                        alt={`Property photo ${activeImage + 1}`}
                                        className="w-full h-64 sm:h-80 object-cover"
                                    />
                                    {allImages.length > 1 && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => setActiveImage(i => (i - 1 + allImages.length) % allImages.length)}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 transition-all"
                                            >
                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setActiveImage(i => (i + 1) % allImages.length)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-2 transition-all"
                                            >
                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                                            </button>
                                            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                                                {allImages.map((_, i) => (
                                                    <button
                                                        key={i}
                                                        type="button"
                                                        onClick={() => setActiveImage(i)}
                                                        className={`h-1.5 rounded-full transition-all ${i === activeImage ? 'w-5 bg-white' : 'w-1.5 bg-white/50'}`}
                                                    />
                                                ))}
                                            </div>
                                            <div className="absolute top-3 right-3 bg-black/40 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                                                {activeImage + 1} / {allImages.length}
                                            </div>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* Thumbnail Strip */}
                            {allImages.length > 1 && (
                                <div className="flex gap-2 overflow-x-auto p-3 bg-gray-50 border-t border-gray-100">
                                    {allImages.map((url, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => setActiveImage(i)}
                                            className={`flex-shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                                                i === activeImage ? 'border-primary-500 opacity-100' : 'border-transparent opacity-60 hover:opacity-90'
                                            }`}
                                        >
                                            <img src={url} alt="" className="w-full h-full object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Property Details */}
                            <div className="p-5">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-100 text-primary-700">
                                        Applying For
                                    </span>
                                    {unitDetails?.unit_number && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                            <Building2 className="h-3 w-3 text-emerald-600" />
                                            Unit {unitDetails.unit_number}
                                        </span>
                                    )}
                                </div>
                                <h3 className="font-bold text-gray-900 text-lg mb-1">{propertyDetails.title}</h3>
                                <p className="text-sm text-gray-400 mb-3">{propertyDetails.address}{propertyDetails.city ? `, ${propertyDetails.city}` : ''}{propertyDetails.province ? `, ${propertyDetails.province}` : ''}</p>
                                <div className="flex flex-wrap gap-4 text-sm font-semibold text-gray-700">
                                    <span className="flex items-center gap-1 text-primary-600 font-bold">
                                        <DollarSign className="h-4 w-4" />
                                        ${(unitDetails?.rent_amount != null ? unitDetails.rent_amount : propertyDetails.rent)?.toLocaleString()}/mo
                                    </span>
                                    {propertyDetails.damage_deposit != null && (
                                        <span className="flex items-center gap-1 text-gray-500">
                                            <Shield className="h-4 w-4 text-gray-400" />${propertyDetails.damage_deposit.toLocaleString()} deposit
                                        </span>
                                    )}
                                    {propertyDetails.bedrooms != null && (
                                        <span className="flex items-center gap-1"><Bed className="h-4 w-4 text-gray-400" />{propertyDetails.bedrooms} Bed</span>
                                    )}
                                    {propertyDetails.bathrooms != null && (
                                        <span className="flex items-center gap-1"><Bath className="h-4 w-4 text-gray-400" />{propertyDetails.bathrooms} Bath</span>
                                    )}
                                    {propertyDetails.type && (
                                        <span className="flex items-center gap-1"><Building2 className="h-4 w-4 text-gray-400" />{propertyDetails.type}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    )
                })()}

                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start text-red-700">
                        <AlertCircle className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0" />
                        <p className="text-sm">{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* ── Section 1: Personal Info ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <SectionHeader icon={User} title="Personal Information" />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field label="First Name" required>
                                <input type="text" name="first_name" required value={formData.first_name}
                                    onChange={handleChange} className={inputCls} placeholder="John" />
                            </Field>
                            <Field label="Last Name" required>
                                <input type="text" name="last_name" required value={formData.last_name}
                                    onChange={handleChange} className={inputCls} placeholder="Doe" />
                            </Field>
                            <Field label="Email Address" required>
                                <input type="email" name="email" required readOnly={!!emailParam}
                                    value={formData.email} onChange={handleChange}
                                    className={`${inputCls} ${emailParam ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`}
                                    placeholder="john@example.com" />
                            </Field>
                            <Field label="Phone Number" required>
                                <input type="tel" name="phone" required value={formData.phone}
                                    onChange={handleChange} className={inputCls} placeholder="(555) 123-4567" />
                            </Field>
                        </div>
                    </div>

                    {/* ── Section 1b: Emergency Contact ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <SectionHeader icon={HeartPulse} title="Emergency Contact" subtitle="Someone we can reach if we cannot contact you" />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field label="Emergency Contact Full Name" required>
                                <input
                                    type="text"
                                    name="emergency_contact"
                                    required
                                    value={formData.emergency_contact}
                                    onChange={handleChange}
                                    className={inputCls}
                                    placeholder="e.g. Jane Doe"
                                />
                            </Field>
                            <Field label="Emergency Contact Phone" required>
                                <input
                                    type="tel"
                                    name="emergency_phone"
                                    required
                                    value={formData.emergency_phone}
                                    onChange={handleChange}
                                    className={inputCls}
                                    placeholder="(555) 987-6543"
                                />
                            </Field>
                        </div>
                    </div>

                    {/* ── Section 2: Occupancy ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <SectionHeader icon={Users} title="Occupancy Details" />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field label="Number of Adults" required>
                                <select name="num_adults" value={formData.num_adults} onChange={handleChange} className={selectCls}>
                                    {[1,2,3,4,5,6].map(n => <option key={n} value={n}>{n}</option>)}
                                </select>
                            </Field>
                            <Field label="Number of Children">
                                <select name="num_children" value={formData.num_children} onChange={handleChange} className={selectCls}>
                                    {[0,1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                                </select>
                            </Field>
                            <Field label="Do you have pets?" required>
                                <select name="has_pets" value={formData.has_pets} onChange={handleChange} className={selectCls}>
                                    <option value="no">No</option>
                                    <option value="yes">Yes</option>
                                </select>
                            </Field>
                            {formData.has_pets === 'yes' && (
                                <Field label="What kind of pets?">
                                    <input type="text" name="pet_details" value={formData.pet_details}
                                        onChange={handleChange} className={inputCls} placeholder="e.g. 1 small dog, 2 cats" />
                                </Field>
                            )}
                            <Field label="Do you smoke or vape inside?" required>
                                <select name="smokes_inside" value={formData.smokes_inside} onChange={handleChange} className={selectCls}>
                                    <option value="no">No</option>
                                    <option value="yes">Yes</option>
                                </select>
                            </Field>
                        </div>
                    </div>

                    {/* ── Section 3: Move-In ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <SectionHeader icon={Calendar} title="Move-In" />
                        <Field label="Desired Move-In Date" required>
                            <input type="date" name="desired_move_in" required value={formData.desired_move_in}
                                onChange={handleChange} className={inputCls}
                                min={new Date().toISOString().split('T')[0]} />
                        </Field>
                    </div>

                    {/* ── Section 4: Employment & Income ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <SectionHeader icon={Briefcase} title="Employment & Income" />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field label="Current Employer" required>
                                <input type="text" name="employer" required value={formData.employer}
                                    onChange={handleChange} className={inputCls} placeholder="Company name" />
                            </Field>
                            <Field label="Job Title" required>
                                <input type="text" name="job_title" required value={formData.job_title}
                                    onChange={handleChange} className={inputCls} placeholder="e.g. Software Engineer" />
                            </Field>
                            <Field label="Monthly Household Income ($)" required>
                                <input type="number" name="income" required min="0" value={formData.income}
                                    onChange={handleChange} className={inputCls} placeholder="e.g. 5000" />
                            </Field>
                        </div>
                    </div>

                    {/* ── Section 5: Current Landlord ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <SectionHeader icon={Building2} title="Current / Previous Landlord" subtitle="For reference verification purposes" />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Field label="Landlord's Full Name">
                                <input type="text" name="current_landlord_name" value={formData.current_landlord_name}
                                    onChange={handleChange} className={inputCls} placeholder="Jane Smith" />
                            </Field>
                            <Field label="Landlord's Phone Number">
                                <input type="tel" name="current_landlord_phone" value={formData.current_landlord_phone}
                                    onChange={handleChange} className={inputCls} placeholder="(555) 987-6543" />
                            </Field>
                        </div>
                    </div>

                    {/* ── Section 7: Supporting Documents ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <SectionHeader
                            icon={Upload}
                            title="Supporting Documents"
                            subtitle="Optional but recommended — helps strengthen your application"
                        />
                        <div className="space-y-6">
                            {/* Income Proof */}
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                    <FileText className="h-4 w-4 text-primary-500" />
                                    Proof of Income
                                    <span className="text-xs font-normal text-gray-400 ml-1">— offer letter, pay stubs, bank statements (PDF/JPEG/PNG, max 5)</span>
                                </p>
                                <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-primary-200 rounded-xl cursor-pointer bg-primary-50/40 hover:bg-primary-50 transition-colors">
                                    <Upload className="h-6 w-6 text-primary-400 mb-1" />
                                    <span className="text-sm text-primary-600 font-medium">Click to upload income docs</span>
                                    <span className="text-xs text-gray-400 mt-0.5">PDF, JPEG, PNG, DOC — up to 5 files</span>
                                    <input
                                        type="file"
                                        className="hidden"
                                        multiple
                                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                        onChange={(e) => handleDocFiles(e, setIncomeFiles, 5)}
                                    />
                                </label>
                                {incomeFiles.length > 0 && (
                                    <ul className="mt-3 space-y-1.5">
                                        {incomeFiles.map((f, i) => (
                                            <li key={i} className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg text-sm text-gray-700">
                                                <span className="flex items-center gap-2 truncate"><FileText className="h-4 w-4 text-primary-400 flex-shrink-0" />{f.name}</span>
                                                <button type="button" onClick={() => removeFile(setIncomeFiles, i)} className="ml-2 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0">
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {/* Reference / Landlord Letters */}
                            <div>
                                <p className="text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                                    <FileText className="h-4 w-4 text-primary-500" />
                                    Reference or Landlord Letters
                                    <span className="text-xs font-normal text-gray-400 ml-1">— character ref, landlord recommendation (PDF/JPEG/PNG, max 5)</span>
                                </p>
                                <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-primary-200 rounded-xl cursor-pointer bg-primary-50/40 hover:bg-primary-50 transition-colors">
                                    <Upload className="h-6 w-6 text-primary-400 mb-1" />
                                    <span className="text-sm text-primary-600 font-medium">Click to upload reference docs</span>
                                    <span className="text-xs text-gray-400 mt-0.5">PDF, JPEG, PNG, DOC — up to 5 files</span>
                                    <input
                                        type="file"
                                        className="hidden"
                                        multiple
                                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                        onChange={(e) => handleDocFiles(e, setReferenceFiles, 5)}
                                    />
                                </label>
                                {referenceFiles.length > 0 && (
                                    <ul className="mt-3 space-y-1.5">
                                        {referenceFiles.map((f, i) => (
                                            <li key={i} className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg text-sm text-gray-700">
                                                <span className="flex items-center gap-2 truncate"><FileText className="h-4 w-4 text-primary-400 flex-shrink-0" />{f.name}</span>
                                                <button type="button" onClick={() => removeFile(setReferenceFiles, i)} className="ml-2 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0">
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ── Section 8: Reference Check ── */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <SectionHeader icon={Phone} title="Authorization" />
                        <div className="space-y-4">
                            <Field label="Will you authorize a reference check if selected?" required>
                                <select name="authorize_reference_check" value={formData.authorize_reference_check} onChange={handleChange} className={selectCls}>
                                    <option value="yes">Yes, I authorize a reference check</option>
                                    <option value="no">No, I do not authorize a reference check</option>
                                </select>
                            </Field>
                            <Field label="Any additional information you'd like to share?">
                                <textarea name="additional_info" rows={4} value={formData.additional_info}
                                    onChange={handleChange} className={`${inputCls} resize-none`}
                                    placeholder="Tell us anything else that may help your application..." />
                            </Field>
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="pb-10">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center px-6 py-4 text-lg font-bold rounded-2xl text-white hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 shadow-xl shadow-primary-200 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
                            style={{ background: 'linear-gradient(135deg, #0C3F25, #1D6B3A)' }}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                                    Submitting...
                                </>
                            ) : (
                                <>
                                    Submit Application
                                    <Send className="ml-2 h-5 w-5" />
                                </>
                            )}
                        </button>
                        <p className="text-center text-xs text-gray-400 mt-4">
                            By submitting, you confirm all information provided is accurate. Your IP address is recorded for security purposes.
                        </p>
                    </div>
                </form>
            </main>
        </div>
    )
}

export default PublicApplication
