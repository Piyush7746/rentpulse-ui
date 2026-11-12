import React, { useState, useEffect } from 'react'
import { Save, Upload } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { showErrorMessage } from '../../store/slices/uiSlice'
import { FILE_UPLOAD, DOCUMENT_TYPE, DOCUMENT_TYPE_LABELS, DOCUMENT_CATEGORIES, DOCUMENT_CATEGORY_LABELS } from '../../constants'
import Modal from '../Common/Modal'
import Button from '../Common/Button'

const DocumentForm = ({ document, properties, tenants, leases, maintenanceRequests, dispatch, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: DOCUMENT_TYPE.OTHER,
    category: DOCUMENT_CATEGORIES.OTHER,
    status: 'active',
    property_id: '',
    tenant_id: '',
    lease_id: '',
    maintenance_request_id: '',
    effective_date: '',
    expiration_date: '',
    internal_notes: '',
    file_url: ''
  })
  const [uploadedFile, setUploadedFile] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (document) {
      setFormData(document)
    }
  }, [document])

  const onDrop = (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (file) {
      // Check file size
      if (file.size > FILE_UPLOAD.MAX_SIZE) {
        dispatch(showErrorMessage(`File size exceeds ${FILE_UPLOAD.MAX_SIZE_MB}MB limit. Please select a smaller file. Current file size: ${(file.size / 1024 / 1024).toFixed(2)}MB`))
        return
      }

      setUploadedFile(file)
      setFormData(prev => ({
        ...prev,
        name: prev.name || file.name,
        file_url: URL.createObjectURL(file)
      }))
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    maxSize: FILE_UPLOAD.MAX_SIZE,
    accept: FILE_UPLOAD.ACCEPTED_TYPES,
    onDropRejected: (fileRejections) => {
      const rejection = fileRejections[0]
      if (rejection?.errors[0]?.code === 'file-too-large') {
        dispatch(showErrorMessage(`File size exceeds ${FILE_UPLOAD.MAX_SIZE_MB}MB limit. Please select a smaller file. Current file size: ${(rejection.file.size / 1024 / 1024).toFixed(2)}MB`))
      }
    }
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validate file upload for new documents
    if (!document && !uploadedFile) {
      dispatch(showErrorMessage('Please select a file to upload'))
      return
    }

    setIsSubmitting(true)
    try {
      await onSave({ ...formData, file: uploadedFile })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={true}
      onClose={onCancel}
      title={document ? 'Edit Document' : 'Upload New Document'}
      maxWidth="max-w-2xl"
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} isLoading={isSubmitting}>
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting ? 'Saving...' : (document ? 'Update Document' : 'Upload Document')}
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${isDragActive ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
            }`}
        >
          <input {...getInputProps()} />
          <Upload className="h-10 w-10 mx-auto text-slate-400 mb-4" />
          {isDragActive ? (
            <p className="text-primary-600 font-medium">Drop the file here...</p>
          ) : (
            <div>
              <p className="text-slate-600 mb-1 font-medium">
                {document ? 'Replace Current File' : 'Drag & drop a file here, or click to select'}
              </p>
              <p className="text-xs text-slate-400">PDF, DOC, DOCX, PNG, JPG up to {FILE_UPLOAD.MAX_SIZE_MB}MB</p>
            </div>
          )}
          {uploadedFile && (
            <div className="mt-4 p-3 bg-primary-50 rounded-xl border border-primary-100 animate-fade-in">
              <p className="text-primary-700 font-bold text-sm truncate">{uploadedFile.name}</p>
              <p className="text-primary-500 text-[10px] mt-0.5 font-medium">Ready to replace current file • {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Document Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            placeholder="e.g., Lease Agreement - Unit 101"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              name="category"
              value={formData.category || formData.type}
              onChange={(e) => {
                const val = e.target.value;
                setFormData(prev => ({
                  ...prev,
                  category: val,
                  type: val
                }));
              }}
              required
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            >
              {Object.entries(DOCUMENT_CATEGORIES).map(([key, val]) => (
                <option key={key} value={val}>
                  {DOCUMENT_CATEGORY_LABELS[val] || val}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Expiration Date
            </label>
            <input
              type="date"
              name="expiration_date"
              value={formData.expiration_date || ''}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Property
            </label>
            <select
              name="property_id"
              value={formData.property_id}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            >
              <option value="">Select a property</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title}
                </option>
              ))}
            </select>
          </div>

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
                    {tenant.name}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lease
            </label>
            <select
              name="lease_id"
              value={formData.lease_id}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            >
              <option value="">Select a lease</option>
              {leases.map((lease) => (
                <option key={lease.id} value={lease.id}>
                  {lease.property?.title} - {lease.tenant?.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maintenance Request
            </label>
            <select
              name="maintenance_request_id"
              value={formData.maintenance_request_id}
              onChange={handleChange}
              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            >
              <option value="">Select a maintenance request</option>
              {maintenanceRequests.map((request) => (
                <option key={request.id} value={request.id}>
                  {request.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>
    </Modal>
  )
}

export default DocumentForm