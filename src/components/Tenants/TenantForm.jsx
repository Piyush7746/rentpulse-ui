import React, { useState, useEffect } from 'react'
import {
  Save, ArrowRight, ArrowLeft, Home, User, Mail, Phone,
  Calendar, DollarSign, Building, Check, ChevronDown, ChevronUp, AlertCircle
} from 'lucide-react'
import Modal from '../Common/Modal'
import Input from '../Common/Input'
import Button from '../Common/Button'
import { isValidPhoneNumber, isValidEmail, isValidLength } from '../../utils/validation'
import { VALIDATION_LIMITS } from '../../constants/validation'
import { unitsService } from '../../backend/services/units'

const TenantForm = ({ tenant, properties = [], onSave, onCancel }) => {
  const availableProperties = Array.isArray(properties) ? properties : []

  const isEditMode = Boolean(tenant)

  const getDefaultStartDate = () => new Date().toISOString().split('T')[0]
  const getDefaultEndDate = (startStr) => {
    const d = startStr ? new Date(startStr) : new Date()
    d.setFullYear(d.getFullYear() + 1)
    return d.toISOString().split('T')[0]
  }

  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    emergency_contact: '',
    emergency_phone: '',
    property_id: '',
    unit_id: '',
    monthly_rent: '',
    security_deposit: '',
    start_date: getDefaultStartDate(),
    end_date: getDefaultEndDate()
  })

  const [propertyUnits, setPropertyUnits] = useState([])
  const [unitsLoading, setUnitsLoading] = useState(false)
  const [showEmergency, setShowEmergency] = useState(false)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Initialize or populate from existing tenant
  useEffect(() => {
    if (tenant) {
      setFormData(prev => ({
        ...prev,
        ...tenant,
        name: tenant.name || '',
        email: tenant.email || '',
        phone: tenant.phone || '',
        emergency_contact: tenant.emergency_contact || '',
        emergency_phone: tenant.emergency_phone || '',
        property_id: tenant.property_id || '',
        unit_id: tenant.unit_id || ''
      }))
      if (tenant.emergency_contact || tenant.emergency_phone) {
        setShowEmergency(true)
      }
    }
  }, [tenant])

  // Helper: check if property is multi-unit
  const isMultiUnitProperty = (propertyId) => {
    if (!propertyId) return false
    const prop = availableProperties.find(p => p.id === propertyId)
    return prop && (
      prop.property_structure === 'multi-unit' ||
      prop.type === 'apartment_building' ||
      prop.type === 'multi_family'
    )
  }

  // Fetch units when multi-unit property is selected
  useEffect(() => {
    const propertyId = formData.property_id
    if (!propertyId || !isMultiUnitProperty(propertyId)) {
      setPropertyUnits([])
      return
    }

    let isMounted = true
    setUnitsLoading(true)
    unitsService.getUnitsForProperty(propertyId)
      .then(units => {
        if (isMounted) {
          setPropertyUnits(units || [])
        }
      })
      .catch(err => {
        console.warn('Failed to fetch units for tenant form:', err)
        if (isMounted) setPropertyUnits([])
      })
      .finally(() => {
        if (isMounted) setUnitsLoading(false)
      })

    return () => { isMounted = false }
  }, [formData.property_id])

  const handlePropertyChange = (e) => {
    const propertyId = e.target.value
    const prop = availableProperties.find(p => p.id === propertyId)
    if (errors.property_id) setErrors(prev => ({ ...prev, property_id: '' }))

    setFormData(prev => ({
      ...prev,
      property_id: propertyId,
      unit_id: '',
      monthly_rent: prop?.monthly_rent ? String(prop.monthly_rent) : prev.monthly_rent
    }))
  }

  const handleUnitChange = (e) => {
    const unitId = e.target.value
    const unit = propertyUnits.find(u => u.id === unitId)
    if (errors.unit_id) setErrors(prev => ({ ...prev, unit_id: '' }))

    setFormData(prev => ({
      ...prev,
      unit_id: unitId,
      monthly_rent: unit?.market_rent ? String(unit.market_rent) : prev.monthly_rent
    }))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }

    // Auto-adjust end date when start date changes
    if (name === 'start_date') {
      setFormData(prev => ({
        ...prev,
        start_date: value,
        end_date: getDefaultEndDate(value)
      }))
      return
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const validateStep1 = () => {
    const newErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required'
    } else if (!isValidLength(formData.name, VALIDATION_LIMITS.PERSON_NAME.min, VALIDATION_LIMITS.PERSON_NAME.max)) {
      newErrors.name = `Name must be ${VALIDATION_LIMITS.PERSON_NAME.min}-${VALIDATION_LIMITS.PERSON_NAME.max} characters`
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required'
    } else if (!isValidEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    } else if (formData.email.length > VALIDATION_LIMITS.EMAIL.max) {
      newErrors.email = `Email must be less than ${VALIDATION_LIMITS.EMAIL.max} characters`
    }

    if (formData.phone && !isValidPhoneNumber(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number (e.g., 416-555-1234)'
    }

    if (formData.emergency_contact && !isValidLength(formData.emergency_contact, 0, VALIDATION_LIMITS.PERSON_NAME.max)) {
      newErrors.emergency_contact = `Name must be less than ${VALIDATION_LIMITS.PERSON_NAME.max} characters`
    }

    if (formData.emergency_phone && !isValidPhoneNumber(formData.emergency_phone)) {
      newErrors.emergency_phone = 'Please enter a valid phone number'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const validateStep2 = () => {
    const newErrors = {}

    if (!formData.monthly_rent) {
      newErrors.monthly_rent = 'Monthly rent is required'
    } else if (isNaN(formData.monthly_rent) || Number(formData.monthly_rent) <= 0) {
      newErrors.monthly_rent = 'Monthly rent must be a positive number'
    }

    if (formData.security_deposit && (isNaN(formData.security_deposit) || Number(formData.security_deposit) < 0)) {
      newErrors.security_deposit = 'Security deposit must be a valid amount'
    }

    if (!formData.start_date) {
      newErrors.start_date = 'Start date is required'
    }

    if (!formData.end_date) {
      newErrors.end_date = 'End date is required'
    } else if (formData.start_date && new Date(formData.end_date) <= new Date(formData.start_date)) {
      newErrors.end_date = 'End date must be after start date'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = (e) => {
    e?.preventDefault?.()
    if (!validateStep1()) return

    if (formData.property_id) {
      setStep(2)
    } else {
      // No property selected: save directly as standalone tenant
      submitForm(false)
    }
  }

  const submitForm = (includeLease = true) => {
    setIsSubmitting(true)

    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      emergency_contact: formData.emergency_contact.trim(),
      emergency_phone: formData.emergency_phone.trim(),
      property_id: formData.property_id || null,
      unit_id: formData.unit_id || null
    }

    if (includeLease && formData.property_id) {
      payload.monthly_rent = formData.monthly_rent ? Number(formData.monthly_rent) : undefined
      payload.security_deposit = formData.security_deposit ? Number(formData.security_deposit) : undefined
      payload.start_date = formData.start_date || undefined
      payload.end_date = formData.end_date || undefined
      payload.leaseData = {
        property_id: formData.property_id,
        unit_id: formData.unit_id || null,
        monthly_rent: Number(formData.monthly_rent || 0),
        security_deposit: Number(formData.security_deposit || 0),
        start_date: formData.start_date,
        end_date: formData.end_date,
        status: 'active'
      }
    }

    onSave(
      payload,
      (backendMsg) => {
        setErrors(prev => ({ ...prev, email: backendMsg }))
        setIsSubmitting(false)
      },
      () => setIsSubmitting(false)
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (isEditMode) {
      if (!validateStep1()) return
      submitForm(false)
      return
    }

    if (step === 1) {
      handleNext(e)
    } else {
      if (!validateStep2()) return
      submitForm(true)
    }
  }

  const selectedProperty = availableProperties.find(p => p.id === formData.property_id)
  const selectedUnit = propertyUnits.find(u => u.id === formData.unit_id)

  return (
    <Modal
      isOpen={true}
      onClose={onCancel}
      title={
        isEditMode
          ? 'Edit Tenant'
          : step === 1
            ? 'Add New Tenant'
            : 'Add Lease Details'
      }
      maxWidth="max-w-2xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <div>
            {step === 2 && !isEditMode && (
              <Button
                variant="ghost"
                type="button"
                onClick={() => setStep(1)}
                disabled={isSubmitting}
                className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back</span>
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>

            {isEditMode ? (
              <Button onClick={handleSubmit} isLoading={isSubmitting}>
                <Save className="h-4 w-4 mr-2" />
                Update Tenant
              </Button>
            ) : step === 1 ? (
              formData.property_id ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep1()) submitForm(false)
                    }}
                    disabled={isSubmitting}
                    className="text-xs text-slate-500 hover:text-slate-800 underline px-2 py-1"
                  >
                    Skip lease
                  </button>
                  <Button type="button" onClick={handleNext} isLoading={isSubmitting}>
                    <span>Next: Lease Details</span>
                    <ArrowRight className="h-4 w-4 ml-1.5" />
                  </Button>
                </div>
              ) : (
                <Button type="button" onClick={handleSubmit} isLoading={isSubmitting}>
                  <Save className="h-4 w-4 mr-2" />
                  Add Tenant
                </Button>
              )
            ) : (
              <Button onClick={handleSubmit} isLoading={isSubmitting}>
                <Check className="h-4 w-4 mr-1.5" />
                Create Tenant & Lease
              </Button>
            )}
          </div>
        </div>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Step Progress Pills for Create Flow */}
        {!isEditMode && (
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all ${
                  step === 1
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {step > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
              </div>
              <div>
                <p className={`text-xs font-bold ${step === 1 ? 'text-slate-900' : 'text-slate-500'}`}>
                  Tenant & Property
                </p>
                <p className="text-[10px] text-slate-400">Personal & unit details</p>
              </div>
            </div>

            <div className={`h-0.5 flex-1 mx-3 transition-all ${step > 1 ? 'bg-emerald-400' : 'bg-slate-200'}`} />

            <div className="flex items-center gap-2.5">
              <div
                className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all ${
                  step === 2
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                2
              </div>
              <div>
                <p className={`text-xs font-bold ${step === 2 ? 'text-slate-900' : 'text-slate-400'}`}>
                  Lease Terms
                </p>
                <p className="text-[10px] text-slate-400">Rent & agreement period</p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 1: Tenant Information & Property Selection */}
        {(step === 1 || isEditMode) && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name *"
                name="name"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                placeholder="John Doe"
                maxLength={VALIDATION_LIMITS.PERSON_NAME.max}
              />

              <Input
                label="Email Address *"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                error={errors.email}
                placeholder="john@example.com"
                maxLength={VALIDATION_LIMITS.EMAIL.max}
              />
            </div>

            <Input
              label="Phone Number"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
              placeholder="(555) 123-4567"
              maxLength={VALIDATION_LIMITS.PHONE.max}
            />

            {/* Property Assignment Section */}
            {!isEditMode && (
              <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4 text-primary-600" />
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Assign to Property
                    </span>
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                    Recommended
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="tenant-property-select"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Property
                    </label>
                    <div className="relative">
                      <select
                        id="tenant-property-select"
                        name="property_id"
                        value={formData.property_id}
                        onChange={handlePropertyChange}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all pr-8"
                      >
                        <option value="">-- No Property (Standalone Tenant) --</option>
                        {availableProperties.map(p => (
                          <option key={p.id} value={p.id}>
                            {p.title} {p.address ? `(${p.address})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Multi-unit selector if applicable */}
                  {formData.property_id && isMultiUnitProperty(formData.property_id) && (
                    <div>
                      <label
                        htmlFor="tenant-unit-select"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Unit / Suite
                      </label>
                      <select
                        id="tenant-unit-select"
                        name="unit_id"
                        value={formData.unit_id}
                        onChange={handleUnitChange}
                        disabled={unitsLoading}
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                      >
                        <option value="">-- Select Unit --</option>
                        {propertyUnits.map(u => (
                          <option key={u.id} value={u.id}>
                            Unit {u.unit_number} {u.market_rent ? `($${u.market_rent}/mo)` : ''}
                          </option>
                        ))}
                      </select>
                      {unitsLoading && (
                        <p className="text-[11px] text-slate-400 mt-1">Loading units...</p>
                      )}
                    </div>
                  )}
                </div>

                {formData.property_id && (
                  <p className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary-500" />
                    Next step will configure the lease agreement, rent, and term dates.
                  </p>
                )}
              </div>
            )}

            {/* Emergency Contact Collapsible Section */}
            <div className="border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setShowEmergency(prev => !prev)}
                className="flex items-center justify-between w-full text-left py-1 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
              >
                <span>Emergency Contact Information (Optional)</span>
                {showEmergency ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {showEmergency && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 pt-1">
                  <Input
                    label="Contact Name"
                    name="emergency_contact"
                    value={formData.emergency_contact}
                    onChange={handleChange}
                    error={errors.emergency_contact}
                    placeholder="Jane Doe"
                    maxLength={VALIDATION_LIMITS.PERSON_NAME.max}
                  />

                  <Input
                    label="Contact Phone"
                    type="tel"
                    name="emergency_phone"
                    value={formData.emergency_phone}
                    onChange={handleChange}
                    error={errors.emergency_phone}
                    placeholder="(555) 987-6543"
                    maxLength={VALIDATION_LIMITS.PHONE.max}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: Lease Details (Only shown in Add flow when property is selected) */}
        {!isEditMode && step === 2 && (
          <div className="space-y-4">
            {/* Property Summary Card */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-start gap-3">
              <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-primary-600 flex-shrink-0 shadow-xs">
                <Home className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Lease Property
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs text-primary-600 hover:text-primary-700 font-semibold"
                  >
                    Change Property
                  </button>
                </div>
                <h4 className="text-sm font-bold text-slate-900 truncate mt-0.5">
                  {selectedProperty?.title || 'Selected Property'}
                </h4>
                <p className="text-xs text-slate-500 truncate">
                  {selectedProperty?.address || selectedProperty?.street_address || ''}
                  {selectedUnit ? ` • Unit ${selectedUnit.unit_number}` : ''}
                </p>
              </div>
            </div>

            {/* Financial Terms */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tenant-monthly-rent" className="block text-xs font-semibold text-slate-700 mb-1">
                  Monthly Rent ($) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
                    $
                  </span>
                  <input
                    id="tenant-monthly-rent"
                    type="number"
                    name="monthly_rent"
                    value={formData.monthly_rent}
                    onChange={handleChange}
                    placeholder="2000"
                    min="0"
                    step="0.01"
                    className={`w-full pl-8 pr-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all ${
                      errors.monthly_rent ? 'border-red-400 bg-red-50/20' : 'border-slate-300'
                    }`}
                  />
                </div>
                {errors.monthly_rent && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.monthly_rent}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="tenant-security-deposit" className="block text-xs font-semibold text-slate-700 mb-1">
                  Security Deposit ($)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
                    $
                  </span>
                  <input
                    id="tenant-security-deposit"
                    type="number"
                    name="security_deposit"
                    value={formData.security_deposit}
                    onChange={handleChange}
                    placeholder="1000"
                    min="0"
                    step="0.01"
                    className={`w-full pl-8 pr-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all ${
                      errors.security_deposit ? 'border-red-400 bg-red-50/20' : 'border-slate-300'
                    }`}
                  />
                </div>
                {errors.security_deposit && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.security_deposit}
                  </p>
                )}
              </div>
            </div>

            {/* Term Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="tenant-start-date" className="block text-xs font-semibold text-slate-700 mb-1">
                  Lease Start Date *
                </label>
                <input
                  id="tenant-start-date"
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all ${
                    errors.start_date ? 'border-red-400 bg-red-50/20' : 'border-slate-300'
                  }`}
                />
                {errors.start_date && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.start_date}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="tenant-end-date" className="block text-xs font-semibold text-slate-700 mb-1">
                  Lease End Date *
                </label>
                <input
                  id="tenant-end-date"
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all ${
                    errors.end_date ? 'border-red-400 bg-red-50/20' : 'border-slate-300'
                  }`}
                />
                {errors.end_date && (
                  <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.end_date}
                  </p>
                )}
              </div>
            </div>

            <div className="p-3 bg-blue-50/80 border border-blue-100 rounded-xl text-xs text-blue-700 flex items-start gap-2">
              <span className="text-blue-500 font-bold">ℹ️</span>
              <span>
                Saving will create <strong>{formData.name || 'the tenant'}</strong> and establish an active lease agreement for this property.
              </span>
            </div>
          </div>
        )}
      </form>
    </Modal>
  )
}

export default TenantForm