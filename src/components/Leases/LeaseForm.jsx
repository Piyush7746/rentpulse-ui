import React, { useState, useEffect } from 'react'
import { Save, FileText } from 'lucide-react'
import { useAppDispatch } from '../../state/AppStateProvider'
import { showNotification } from '../../state/notifications'
import Modal from '../Common/Modal'
import Button from '../Common/Button'
import { getProvinceName } from '../../utils/templateMatcher'
import { unitsService } from '../../backend/services/units'

const LeaseForm = ({ lease, properties, tenants, onSave, onCancel }) => {
  const dispatch = useAppDispatch()
  // Preserve custom_lease_data (saved PDF edits) separately — it is not a form field
  // but must survive the form submission
  const [savedCustomLeaseData, setSavedCustomLeaseData] = useState(null)
  const [formData, setFormData] = useState({
    property_id: '',
    unit_id: '',
    tenant_id: '',
    start_date: '',
    end_date: '',
    monthly_rent: '',
    security_deposit: '',
    status: 'active'
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Unit selection state for multi-unit properties
  const [propertyUnits, setPropertyUnits] = useState([])
  const [unitsLoading, setUnitsLoading] = useState(false)

  useEffect(() => {
    if (lease) {
      // Preserve custom_lease_data separately so it is not lost on submit
      if (lease.custom_lease_data) {
        setSavedCustomLeaseData(lease.custom_lease_data)
      }
      setFormData({
        ...lease,
        start_date: lease.start_date ? lease.start_date.split('T')[0] : '',
        end_date: lease.end_date ? lease.end_date.split('T')[0] : ''
      })
    }
  }, [lease])

  const validate = () => {
    const newErrors = {}
    if (!formData.property_id) newErrors.property_id = 'Property is required'
    if (!formData.tenant_id) newErrors.tenant_id = 'Tenant is required'
    if (!formData.start_date) newErrors.start_date = 'Start date is required'
    if (!formData.end_date) newErrors.end_date = 'End date is required'
    if (!formData.monthly_rent) newErrors.monthly_rent = 'Monthly rent is required'
    else if (isNaN(formData.monthly_rent) || Number(formData.monthly_rent) <= 0) newErrors.monthly_rent = 'Rent must be a positive number'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Helper to check if a property is multi-unit
  const isMultiUnitProperty = (propertyId) => {
    if (!propertyId) return false
    const prop = properties.find(p => p.id === propertyId)
    return prop && (
      prop.property_structure === 'multi-unit' ||
      prop.type === 'apartment_building' ||
      prop.type === 'multi_family'
    )
  }

  // Fetch units when a multi-unit property is selected
  useEffect(() => {
    const propertyId = formData.property_id
    if (!propertyId || !isMultiUnitProperty(propertyId)) {
      setPropertyUnits([])
      return
    }
    setUnitsLoading(true)
    unitsService.getUnitsForProperty(propertyId)
      .then(units => {
        // Only show non-occupied units (+ current unit if editing)
        setPropertyUnits(units)
      })
      .catch(err => {
        console.error('Failed to fetch units for lease form:', err)
        setPropertyUnits([])
      })
      .finally(() => setUnitsLoading(false))
  }, [formData.property_id])

  // Pre-fill rent from selected unit
  const handleUnitChange = (e) => {
    const unitId = e.target.value
    const unit = propertyUnits.find(u => u.id === unitId)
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
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) {
      dispatch(showNotification({ message: 'Please fill in all mandatory fields correctly.', type: 'error' }))
      return
    }
    setIsSubmitting(true)
    try {
      // Re-attach custom_lease_data so saved PDF edits are not lost on review
      const dataToSave = savedCustomLeaseData
        ? { ...formData, custom_lease_data: savedCustomLeaseData }
        : formData
      await onSave(dataToSave)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={true}
      onClose={onCancel}
      title={lease && lease.id ? 'Edit Lease' : 'Create New Lease'}
      maxWidth="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={isSubmitting}>
            <FileText className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Processing...' : 'Review Agreement'}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Property *
            </label>
            <select
              name="property_id"
              value={formData.property_id}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-white border rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${errors.property_id ? 'border-red-300' : 'border-slate-200'}`}
            >
              <option value="">Select a property</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title} - {property.address}
                </option>
              ))}
            </select>
            {errors.property_id && <p className="mt-1.5 text-xs text-red-600">{errors.property_id}</p>}
          </div>

          {/* Unit selector — shown only for multi-unit properties */}
          {isMultiUnitProperty(formData.property_id) && (
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Unit *
              </label>
              {unitsLoading ? (
                <div className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl text-sm text-gray-400 animate-pulse">
                  Loading units...
                </div>
              ) : (
                <select
                  name="unit_id"
                  value={formData.unit_id}
                  onChange={handleUnitChange}
                  className={`w-full px-4 py-2.5 bg-white border rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${errors.unit_id ? 'border-red-300' : 'border-slate-200'}`}
                >
                  <option value="">Select a unit</option>
                  {propertyUnits.map((unit) => (
                    <option key={unit.id} value={unit.id} disabled={unit.status === 'occupied' && unit.id !== formData.unit_id}>
                      Unit {unit.unit_number}
                      {unit.market_rent ? ` — $${Number(unit.market_rent).toLocaleString()}/mo` : ''}
                      {` (${unit.bedrooms || '?'} Bed/${unit.bathrooms || '?'} Bath)`}
                      {unit.status === 'occupied' ? ' — Occupied' : unit.status === 'vacant' ? ' — Vacant' : ` — ${unit.status}`}
                    </option>
                  ))}
                </select>
              )}
              {errors.unit_id && <p className="mt-1.5 text-xs text-red-600">{errors.unit_id}</p>}
            </div>
          )}

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tenant *
            </label>
            <select
              name="tenant_id"
              value={formData.tenant_id}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-white border rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${errors.tenant_id ? 'border-red-300' : 'border-slate-200'}`}
            >
              <option value="">Select a tenant</option>
              {tenants
                .filter((tenant) => tenant.status !== 'past' || tenant.id === formData.tenant_id || tenant.id === 'pending_new_tenant')
                .map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.name} - {tenant.email}
                  </option>
                ))}
            </select>
            {errors.tenant_id && <p className="mt-1.5 text-xs text-red-600">{errors.tenant_id}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date *
            </label>
            <input
              type="date"
              name="start_date"
              value={formData.start_date}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-white border rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${errors.start_date ? 'border-red-300' : 'border-slate-200'}`}
            />
            {errors.start_date && <p className="mt-1.5 text-xs text-red-600">{errors.start_date}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date *
            </label>
            <input
              type="date"
              name="end_date"
              value={formData.end_date}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-white border rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${errors.end_date ? 'border-red-300' : 'border-slate-200'}`}
            />
            {errors.end_date && <p className="mt-1.5 text-xs text-red-600">{errors.end_date}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Monthly Rent ($) *
            </label>
            <input
              type="number"
              name="monthly_rent"
              value={formData.monthly_rent}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 bg-white border rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${errors.monthly_rent ? 'border-red-300' : 'border-slate-200'}`}
              placeholder="2500"
            />
            {errors.monthly_rent && <p className="mt-1.5 text-xs text-red-600">{errors.monthly_rent}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Security Deposit ($)
            </label>
            <input
              type="number"
              name="security_deposit"
              value={formData.security_deposit}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              placeholder="2500"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            >
              <option value="active">Active</option>
              <option value="expired">Expired</option>
              <option value="terminated">Terminated</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <div className="bg-primary-50 border border-primary-100 rounded-xl p-4 flex items-start">
              <FileText className="h-5 w-5 text-primary-600 mr-3 mt-0.5" />
              <div>
                <h4 className="text-sm font-semibold text-primary-900">Professional Lease Generation</h4>
                <p className="text-sm text-primary-700 mt-1">
                  We'll use your details to pre-fill the official <strong>{getProvinceName(properties.find(p => p.id === formData.property_id)?.province)} Rental Agreement</strong>. You'll be able to review and edit the document in the next step.
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </Modal>
  )
}

export default LeaseForm