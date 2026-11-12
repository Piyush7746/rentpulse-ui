import React, { useState, useEffect } from 'react'
import { Save } from 'lucide-react'
import Modal from '../Common/Modal'
import Button from '../Common/Button'
import { unitsService } from '../../backend/services/units'

const MaintenanceForm = ({ request, properties = [], tenants = [], vendors = [], onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    property_id: '',
    unit_id: '',
    tenant_id: '',
    title: '',
    description: '',
    priority: 'medium',
    status: 'new',
    category: 'general',
    vendor_id: '',
    estimated_cost: '',
    actual_cost: '',
    scheduled_date: '',
    completed_date: '',
    images: []
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Unit selection state for multi-unit properties
  const [propertyUnits, setPropertyUnits] = useState([])
  const [unitsLoading, setUnitsLoading] = useState(false)

  useEffect(() => {
    if (request) {
      setFormData({
        ...request,
        scheduled_date: request.scheduled_date ? request.scheduled_date.split('T')[0] : '',
        completed_date: request.completed_date ? request.completed_date.split('T')[0] : ''
      })
    }
  }, [request])

  const validate = () => {
    const newErrors = {}
    if (!formData.property_id) newErrors.property_id = 'Property is required'
    if (!formData.title.trim()) newErrors.title = 'Title is required'
    if (!formData.description.trim()) newErrors.description = 'Description is required'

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
      .then(units => setPropertyUnits(units))
      .catch(() => setPropertyUnits([]))
      .finally(() => setUnitsLoading(false))
  }, [formData.property_id])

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
    if (!validate()) return

    setIsSubmitting(true)
    try {
      await onSave(formData)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={true}
      onClose={onCancel}
      title={request ? 'Edit Maintenance Request' : 'Create New Maintenance Request'}
      maxWidth="max-w-3xl"
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={isSubmitting}>
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Saving...' : (request ? 'Update Request' : 'Create Request')}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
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

          {/* Unit selector — optional, for multi-unit properties */}
          {isMultiUnitProperty(formData.property_id) && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Unit <span className="text-gray-400 font-normal text-xs">(Optional)</span>
              </label>
              {unitsLoading ? (
                <div className="w-full px-4 py-2.5 bg-gray-50 border border-slate-200 rounded-xl text-sm text-gray-400 animate-pulse">
                  Loading units...
                </div>
              ) : (
                <select
                  name="unit_id"
                  value={formData.unit_id}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                >
                  <option value="">All units / Common area</option>
                  {propertyUnits.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      Unit {unit.unit_number} ({unit.status || 'vacant'})
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tenant
            </label>
            <select
              name="tenant_id"
              value={formData.tenant_id}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            >
              <option value="">Select a tenant</option>
              {tenants
                .filter((tenant) => tenant.status !== 'past' || tenant.id === formData.tenant_id)
                .map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.name} - {tenant.email}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className={`w-full px-3 py-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all ${errors.title ? 'border-red-300' : 'border-gray-300'}`}
            placeholder="e.g., Leaky faucet in kitchen"
          />
          {errors.title && <p className="mt-1.5 text-xs text-red-600">{errors.title}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className={`w-full px-3 py-2.5 bg-white border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all ${errors.description ? 'border-red-300' : 'border-gray-300'}`}
            placeholder="Detailed description of the issue..."
          />
          {errors.description && <p className="mt-1.5 text-xs text-red-600">{errors.description}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            >
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            >
              <option value="general">General</option>
              <option value="plumbing">Plumbing</option>
              <option value="electrical">Electrical</option>
              <option value="hvac">HVAC</option>
              <option value="appliance">Appliance</option>
              <option value="structural">Structural</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Vendor
          </label>
          <select
            name="vendor_id"
            value={formData.vendor_id}
            onChange={handleChange}
            className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
          >
            <option value="">Select a vendor</option>
            {vendors.map((vendor) => (
              <option key={vendor.id} value={vendor.id}>
                {vendor.name} - {vendor.specialty.join(', ')}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estimated Cost ($)
            </label>
            <input
              type="number"
              name="estimated_cost"
              value={formData.estimated_cost}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              placeholder="150"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Actual Cost ($)
            </label>
            <input
              type="number"
              name="actual_cost"
              value={formData.actual_cost}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
              placeholder="125"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Scheduled Date
            </label>
            <input
              type="date"
              name="scheduled_date"
              value={formData.scheduled_date}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Completed Date
            </label>
            <input
              type="date"
              name="completed_date"
              value={formData.completed_date}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
          </div>
        </div>
      </form>
    </Modal>
  )
}

export default MaintenanceForm