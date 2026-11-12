import React, { useState, useEffect } from 'react'
import { Save } from 'lucide-react'
import Modal from '../Common/Modal'
import Button from '../Common/Button'

const PaymentForm = ({ payment, leases, tenants, onSave, onCancel }) => {
  const [selectedPropertyId, setSelectedPropertyId] = useState('');
  
  const [formData, setFormData] = useState({
    lease_id: '',
    tenant_id: '',
    amount: '',
    type: 'rent',
    due_date: '',
    paid_date: '',
    status: 'pending',
    payment_method: 'stripe',
    notes: ''
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (payment) {
      setFormData({
        ...payment,
        due_date: payment.due_date ? payment.due_date.split('T')[0] : '',
        paid_date: payment.paid_date ? payment.paid_date.split('T')[0] : '',
        type: payment.type || 'rent'
      })
      
      // If editing, find the property from the lease and set it
      if (payment.lease_id && leases) {
        const lease = leases.find(l => l.id === payment.lease_id)
        if (lease && lease.property?.id) {
          setSelectedPropertyId(lease.property.id)
        }
      }
    }
  }, [payment, leases])

  const validate = () => {
    const newErrors = {}
    if (!formData.lease_id) newErrors.lease_id = 'Lease selection is required'
    if (!formData.tenant_id) newErrors.tenant_id = 'Tenant is required'
    if (!formData.amount) newErrors.amount = 'Amount is required'
    else if (isNaN(formData.amount) || Number(formData.amount) <= 0) newErrors.amount = 'Amount must be positive'
    if (!formData.type) newErrors.type = 'Payment type is required'
    if (!formData.due_date) newErrors.due_date = 'Due date is required'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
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

  // Active leases (properties and tenants)
  const activeLeases = leases.filter(l => l.status === 'active' || (payment && l.id === payment.lease_id))
  const uniqueProperties = Array.from(new Map(activeLeases.map(l => [l.property?.id, l.property])).values()).filter(p => p)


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
      title={payment ? 'Edit Payment' : 'Create New Payment'}
      maxWidth="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={isSubmitting}>
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Saving...' : (payment ? 'Update Payment' : 'Create Payment')}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="property_id" className="block text-sm font-medium text-gray-700 mb-2">
            Property *
          </label>
          <select
            id="property_id"
            name="property_id"
            value={selectedPropertyId}
            onChange={(e) => {
              setSelectedPropertyId(e.target.value)
              // Reset tenant, lease, and amount when property changes
              setFormData(prev => ({ ...prev, tenant_id: '', lease_id: '', amount: '' }))
              if (errors.lease_id || errors.tenant_id || errors.amount) {
                setErrors(prev => ({ ...prev, lease_id: '', tenant_id: '', amount: '' }))
              }
            }}
            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
          >
            <option value="">Select a property</option>
            {uniqueProperties.map((prop) => (
              <option key={prop.id} value={prop.id}>
                {prop.title || prop.address}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="tenant_id" className="block text-sm font-medium text-gray-700 mb-2">
            Tenant *
          </label>
          <select
            id="tenant_id"
            name="tenant_id"
            value={formData.tenant_id}
            onChange={(e) => {
              const tenantId = e.target.value
              const lease = activeLeases.find(l => l.property?.id === selectedPropertyId && l.tenant_id === tenantId)
              setFormData(prev => ({
                ...prev,
                tenant_id: tenantId,
                lease_id: lease ? lease.id : '',
                amount: lease ? lease.monthly_rent : ''
              }))
              if (errors.tenant_id || errors.amount || errors.lease_id) {
                setErrors(prev => ({ ...prev, tenant_id: '', amount: '', lease_id: '' }))
              }
            }}
            disabled={!selectedPropertyId}
            className={`w-full px-4 py-2.5 bg-white border rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${errors.tenant_id || errors.lease_id ? 'border-red-300' : 'border-slate-200'} ${!selectedPropertyId ? 'bg-slate-50 cursor-not-allowed text-gray-400' : ''}`}
          >
            <option value="">{selectedPropertyId ? 'Select a tenant' : 'Select a property first'}</option>
            {activeLeases
              .filter(l => l.property?.id === selectedPropertyId)
              .map((lease) => {
                const tenant = lease.tenant || tenants.find(t => t.id === lease.tenant_id)
                return (
                  <option key={lease.tenant_id} value={lease.tenant_id}>
                    {tenant ? `${tenant.name} - ${tenant.email}` : lease.tenant_id}
                  </option>
                )
              })}
          </select>
          {errors.tenant_id && <p className="mt-1.5 text-xs text-red-600">{errors.tenant_id}</p>}
          {errors.lease_id && !errors.tenant_id && <p className="mt-1.5 text-xs text-red-600">{errors.lease_id}</p>}
        </div>

        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
            Category *
          </label>
          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            className={`w-full px-4 py-2.5 bg-white border rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${errors.type ? 'border-red-300' : 'border-slate-200'}`}
          >
            <option value="rent">Rent</option>
            <option value="electricity">Electricity Bill</option>
            <option value="water">Water Bill</option>
            <option value="internet">Internet Bill</option>
            <option value="maintenance">Maintenance Fee</option>
            <option value="other">Other</option>
          </select>
          {errors.type && <p className="mt-1.5 text-xs text-red-600">{errors.type}</p>}
        </div>

        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
            Amount ($) *
          </label>
          <input
            id="amount"
            type="number"
            name="amount"
            value={formData.amount}
            onChange={handleChange}
            className={`w-full px-4 py-2.5 bg-white border rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${errors.amount ? 'border-red-300' : 'border-slate-200'}`}
            placeholder="2500"
          />
          {errors.amount && <p className="mt-1.5 text-xs text-red-600">{errors.amount}</p>}
        </div>

        <div>
          <label htmlFor="due_date" className="block text-sm font-medium text-gray-700 mb-2">
            Due Date *
          </label>
          <input
            id="due_date"
            type="date"
            name="due_date"
            value={formData.due_date}
            onChange={handleChange}
            className={`w-full px-4 py-2.5 bg-white border rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all ${errors.due_date ? 'border-red-300' : 'border-slate-200'}`}
          />
          {errors.due_date && <p className="mt-1.5 text-xs text-red-600">{errors.due_date}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Paid Date
          </label>
          <input
            type="date"
            name="paid_date"
            value={formData.paid_date}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
          />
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
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="partial">Partial</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Method
          </label>
          <select
            name="payment_method"
            value={formData.payment_method}
            onChange={handleChange}
            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
          >
            <option value="stripe">Stripe</option>
            <option value="cash">Cash</option>
            <option value="check">Check</option>
            <option value="bank_transfer">Bank Transfer</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
            placeholder="Payment notes..."
          />
        </div>
      </form>
    </Modal>
  )
}

export default PaymentForm