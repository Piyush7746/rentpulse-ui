import React, { useState, useEffect } from 'react'
import { Save, Zap, Droplet, Flame, Wifi, Trash2, Bell, AlertTriangle } from 'lucide-react'
import Modal from '../Common/Modal'
import Input, { Select } from '../Common/Input'
import Button from '../Common/Button'
import { compressImage } from '../../utils/imageUtils'
import { CITIES_BY_PROVINCE } from '../../constants/cities'
import { isValidCanadianPostalCode, isValidLength } from '../../utils/validation'
import { VALIDATION_LIMITS } from '../../constants/validation'

const PropertyForm = ({ property, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        title: '',
        address: '', // Legacy
        street_address: '',
        apartment_number: '',
        province: 'NL',
        city: '',
        postal_code: '',
        type: 'apartment',
        property_structure: 'single-unit',
        rental_strategy: 'whole_unit', // New field
        units_count: 1,
        rent: '',
        bedrooms: '',
        bathrooms: '',
        sq_ft: '',
        year_built: '',
        furnishing_status: 'unfurnished',
        parking_type: 'none',
        utilities: {
            electricity: 'tenant',
            water: 'tenant',
            heat: 'tenant',
            internet: 'tenant',
            garbage: 'tenant'
        },
        safety_features: {
            smoke_alarm: false,
            co_detector: false
        },
        description: '',
        image_url: '', // Keep for backward compatibility/read-only
        images: [], // From DB: [{url, id}]
        imageFiles: [], // New files to upload
        is_public: false,
        is_available: true,
        damage_deposit: '', // Auto-calculated as 70% of rent or overridden
        // Tax Deduction Fields
        annual_mortgage_interest: '',
        annual_property_tax: '',
        annual_insurance_premium: '',
        mortgage_property_address: ''
    })
    const [errors, setErrors] = useState({})
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (property) {
            setFormData(prev => ({
                ...property,
                // Ensure no undefined values
                title: property.title || '',
                province: property.province || 'NL',
                city: property.city || '',
                postal_code: property.postal_code || '',
                rent: property.rent || '',
                bedrooms: property.bedrooms || '',
                bathrooms: property.bathrooms || '',
                description: property.description || '',
                image_url: property.image_url || '',
                is_public: property.is_public || false,
                street_address: property.street_address || property.address || '',
                damage_deposit: property.damage_deposit || '',
                // New fields
                property_structure: property.property_structure || 'single-unit',
                rental_strategy: property.rental_strategy || 'whole_unit',
                units_count: property.units_count || 1,
                sq_ft: property.sq_ft || '',
                year_built: property.year_built || '',
                furnishing_status: property.furnishing_status || 'unfurnished',
                parking_type: property.parking_type || 'none',
                images: property.images || [],
                imageFiles: [],
                utilities: property.utilities || {
                    electricity: 'tenant',
                    water: 'tenant',
                    heat: 'tenant',
                    internet: 'tenant',
                    garbage: 'tenant'
                },
                safety_features: property.safety_features || {
                    smoke_alarm: false,
                    co_detector: false
                },
                // Tax Deduction Fields
                annual_mortgage_interest: property.annual_mortgage_interest || '',
                annual_property_tax: property.annual_property_tax || '',
                annual_insurance_premium: property.annual_insurance_premium || '',
                mortgage_property_address: property.mortgage_property_address || ''
            }))
        }
    }, [property])

    const validate = () => {
        const newErrors = {}

        // Required Fields Validation
        if (!formData.title?.trim()) {
            newErrors.title = 'Property title is required'
        } else if (!isValidLength(formData.title, VALIDATION_LIMITS.PROPERTY_TITLE.min, VALIDATION_LIMITS.PROPERTY_TITLE.max)) {
            newErrors.title = `Title must be ${VALIDATION_LIMITS.PROPERTY_TITLE.min}-${VALIDATION_LIMITS.PROPERTY_TITLE.max} characters`
        }

        if (!formData.street_address?.trim()) {
            newErrors.street_address = 'Street address is required'
        } else if (!isValidLength(formData.street_address, VALIDATION_LIMITS.STREET_ADDRESS.min, VALIDATION_LIMITS.STREET_ADDRESS.max)) {
            newErrors.street_address = `Address must be ${VALIDATION_LIMITS.STREET_ADDRESS.min}-${VALIDATION_LIMITS.STREET_ADDRESS.max} characters`
        }

        if (formData.apartment_number && !isValidLength(formData.apartment_number, 0, VALIDATION_LIMITS.APARTMENT_NUMBER.max)) {
            newErrors.apartment_number = `Apt/Unit must be less than ${VALIDATION_LIMITS.APARTMENT_NUMBER.max} characters`
        }

        if (!formData.city?.trim()) newErrors.city = 'City is required'
        if (!formData.province) newErrors.province = 'Province is required'

        if (!formData.postal_code?.trim()) {
            newErrors.postal_code = 'Postal code is required'
        } else if (!isValidCanadianPostalCode(formData.postal_code)) {
            newErrors.postal_code = 'Invalid format (e.g. A1A 1A1)'
        }

        // Numeric Validations
        if (formData.rent === '' || formData.rent === null || formData.rent === undefined) {
            newErrors.rent = 'Monthly rent is required'
        } else if (isNaN(formData.rent) || Number(formData.rent) <= 0) {
            newErrors.rent = 'Rent must be a positive number'
        }

        if (formData.bedrooms === '' || formData.bedrooms === null || formData.bedrooms === undefined) {
            newErrors.bedrooms = 'Number of bedrooms is required'
        } else if (isNaN(formData.bedrooms) || Number(formData.bedrooms) < 0) {
            newErrors.bedrooms = 'Bedrooms must be non-negative'
        }

        if (formData.bathrooms === '' || formData.bathrooms === null || formData.bathrooms === undefined) {
            newErrors.bathrooms = 'Number of bathrooms is required'
        } else if (isNaN(formData.bathrooms) || Number(formData.bathrooms) < 0) {
            newErrors.bathrooms = 'Bathrooms must be non-negative'
        }

        // Conditional Multi-unit Validation
        if (formData.property_structure === 'multi-unit') {
            if (!formData.units_count || Number(formData.units_count) < 2) {
                newErrors.units_count = 'Multi-unit properties must have at least 2 units'
            }
        }

        // Optional Field Sanity Checks
        if (formData.sq_ft && (isNaN(formData.sq_ft) || Number(formData.sq_ft) <= 0)) {
            newErrors.sq_ft = 'Square footage must be positive'
        }

        if (formData.description && !isValidLength(formData.description, 0, VALIDATION_LIMITS.PROPERTY_DESCRIPTION.max)) {
            newErrors.description = `Description must be less than ${VALIDATION_LIMITS.PROPERTY_DESCRIPTION.max} characters`
        }

        if (formData.year_built) {
            const year = Number(formData.year_built);
            const currentYear = new Date().getFullYear();
            if (isNaN(year) || year < 1800 || year > currentYear + 1) {
                newErrors.year_built = 'Enter a valid 4-digit year'
            }
        }

        // Image Limits
        const totalImages = (formData.images?.length || 0) + (formData.imageFiles?.length || 0)
        if (totalImages > 10) {
            newErrors.images = 'Maximum 10 images allowed'
        }

        setErrors(newErrors)
        return newErrors
    }

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target

        // Handle nested state for utilities and safety features
        if (name.startsWith('util_')) {
            const utilKey = name.replace('util_', '')
            setFormData(prev => ({
                ...prev,
                utilities: { ...prev.utilities, [utilKey]: value }
            }))
            return
        }

        if (name.startsWith('safe_')) {
            const safeKey = name.replace('safe_', '')
            setFormData(prev => ({
                ...prev,
                safety_features: { ...prev.safety_features, [safeKey]: checked }
            }))
            return
        }

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => {
                const newErr = { ...prev }
                delete newErr[name]
                return newErr
            })
        }

        // Reset city if province changes
        if (name === 'province') {
            setFormData(prev => ({ ...prev, province: value, city: '' }))
            return
        }

        if (name === 'rent') {
            const rentVal = parseFloat(value);
            setFormData(prev => ({
                ...prev,
                rent: value,
                damage_deposit: !isNaN(rentVal) ? Math.round(rentVal * 0.7) : ''
            }))
            return
        }

        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }))
    }

    const handleFileChange = async (e) => {
        const files = Array.from(e.target.files)
        const maxFiles = 10 - (formData.images?.length || 0)

        if (files.length > maxFiles) {
            setErrors(prev => ({ ...prev, images: `You can only add ${maxFiles} more image(s).` }))
            return
        }

        const invalidSizeFiles = files.filter(file => file.size > 5 * 1024 * 1024)
        if (invalidSizeFiles.length > 0) {
            setErrors(prev => ({ ...prev, images: 'Each image must be less than 5MB.' }))
            return
        }

        // Only JPEG allowed
        const nonJpegFiles = files.filter(file => !['image/jpeg', 'image/jpg'].includes(file.type) && !file.name.toLowerCase().match(/\.(jpg|jpeg)$/))
        if (nonJpegFiles.length > 0) {
            setErrors(prev => ({ ...prev, images: `Only JPEG/JPG images are supported. Please convert your photos to JPEG first. (${nonJpegFiles.map(f => f.name).join(', ')})` }))
            e.target.value = ''
            return
        }

        setErrors(prev => ({ ...prev, images: 'Optimizing images...' }))

        try {
            const compressionPromises = files.map(file => compressImage(file))
            const compressedFiles = await Promise.all(compressionPromises)

            setErrors(prev => {
                const newErr = { ...prev }
                delete newErr.images
                return newErr
            })

            setFormData(prev => ({
                ...prev,
                imageFiles: [...prev.imageFiles, ...compressedFiles]
            }))
        } catch (error) {
            console.error('Compression error:', error)
            setErrors(prev => ({ ...prev, images: error.message || 'Failed to optimize images. Try again.' }))
        }
    }

    const handleRemoveImage = (index, type = 'new') => {
        if (type === 'new') {
            setFormData(prev => ({
                ...prev,
                imageFiles: prev.imageFiles.filter((_, i) => i !== index)
            }))
        } else {
            setFormData(prev => ({
                ...prev,
                images: prev.images.filter((_, i) => i !== index)
            }))
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const validationErrors = validate()

        // CRITICAL FIX: Check if errors object has any keys
        if (Object.keys(validationErrors).length > 0) {
            // Auto-focus the first invalid field
            const firstErrorField = Object.keys(validationErrors)[0]
            setTimeout(() => {
                const element = document.querySelector(`[name="${firstErrorField}"]`)
                if (element) {
                    element.focus()
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }
            }, 100)
            return // STOP SUBMISSION - DO NOT CALL API
        }

        setIsSubmitting(true)
        try {
            // Sanitize numeric fields to 0 if empty to prevent DB errors
            const sanitizedData = {
                ...formData,
                annual_mortgage_interest: formData.annual_mortgage_interest === '' ? 0 : formData.annual_mortgage_interest,
                annual_property_tax: formData.annual_property_tax === '' ? 0 : formData.annual_property_tax,
                annual_insurance_premium: formData.annual_insurance_premium === '' ? 0 : formData.annual_insurance_premium
            }
            await onSave(sanitizedData)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Modal
            isOpen={true}
            onClose={onCancel}
            title={property ? 'Edit Property' : 'Add New Property'}
            maxWidth="max-w-4xl"
            footer={
                <>
                    <Button variant="ghost" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} isLoading={isSubmitting}>
                        <Save className="h-4 w-4 mr-2" />
                        {isSubmitting ? 'Saving...' : (property ? 'Update Property' : 'Add Property')}
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-8 divide-y divide-gray-100">

                {/* SECTION 1: Basic Info & Address */}
                <div className="space-y-6">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <div className="h-6 w-1 bg-primary-500 rounded-full"></div>
                        Basic Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <Input
                                label="Property Title *"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                error={errors.title}
                                placeholder="e.g., Modern Downtown Apartment"
                                maxLength={VALIDATION_LIMITS.PROPERTY_TITLE.max}
                            />
                        </div>

                        <div>
                            <Select
                                label="Property Type *"
                                name="type"
                                value={formData.type}
                                onChange={handleChange}
                            >
                                <option value="apartment">Apartment</option>
                                <option value="house">House</option>
                                <option value="condo">Condo</option>
                                <option value="townhouse">Townhouse</option>
                                <option value="duplex">Duplex</option>
                                <option value="studio">Studio</option>
                                <option value="apartment_building">Apartment Building</option>
                                <option value="multi_family">Multi-Family</option>
                                <option value="mixed">Mixed Use</option>
                            </Select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <Select
                                label="Structure *"
                                name="property_structure"
                                value={formData.property_structure}
                                onChange={handleChange}
                            >
                                <option value="single-unit">Single Unit</option>
                                <option value="multi-unit">Multi-Unit</option>
                            </Select>
                            <Select
                                label="Rental Strategy *"
                                name="rental_strategy"
                                value={formData.rental_strategy}
                                onChange={handleChange}
                                helperText="Rent out whole unit or by room"
                            >
                                <option value="whole_unit">Whole Unit</option>
                                <option value="room_wise">Room Wise</option>
                            </Select>
                        </div>

                        {formData.property_structure === 'multi-unit' && (
                            <div className="md:col-span-2">
                                <Input
                                    label="No. of Units *"
                                    type="number"
                                    name="units_count"
                                    value={formData.units_count}
                                    onChange={handleChange}
                                    min="2"
                                    error={errors.units_count}
                                />
                            </div>
                        )}

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Address</label>
                            <div className="grid grid-cols-6 gap-4">
                                <div className="col-span-6 md:col-span-4">
                                    <Input
                                        placeholder="Street Address *"
                                        name="street_address"
                                        value={formData.street_address}
                                        onChange={handleChange}
                                        error={errors.street_address}
                                        maxLength={VALIDATION_LIMITS.STREET_ADDRESS.max}
                                    />
                                </div>
                                <div className="col-span-6 md:col-span-2">
                                    <Input
                                        placeholder="Apt/Unit"
                                        name="apartment_number"
                                        value={formData.apartment_number}
                                        onChange={handleChange}
                                        error={errors.apartment_number}
                                        maxLength={VALIDATION_LIMITS.APARTMENT_NUMBER.max}
                                    />
                                </div>
                                <div className="col-span-6 md:col-span-2">
                                    <Select
                                        name="province"
                                        value={formData.province}
                                        onChange={handleChange}
                                    >
                                        <option value="NL">NL</option>
                                        <option value="ON">ON</option>
                                        <option value="BC">BC</option>
                                        <option value="AB">AB</option>
                                        <option value="QC">QC</option>
                                        <option value="NS">NS</option>
                                        <option value="NB">NB</option>
                                        <option value="MB">MB</option>
                                        <option value="SK">SK</option>
                                        <option value="PE">PE</option>
                                    </Select>
                                </div>
                                <div className="col-span-6 md:col-span-2">
                                    <Select
                                        name="city"
                                        value={formData.city}
                                        onChange={handleChange}
                                        error={errors.city}
                                        disabled={!formData.province}
                                    >
                                        <option value="">Select City *</option>
                                        {formData.province && CITIES_BY_PROVINCE[formData.province]?.map(city => (
                                            <option key={city} value={city}>{city}</option>
                                        ))}
                                    </Select>
                                </div>
                                <div className="col-span-6 md:col-span-2">
                                    <Input
                                        placeholder="Postal Code *"
                                        name="postal_code"
                                        value={formData.postal_code}
                                        onChange={handleChange}
                                        error={errors.postal_code}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SECTION 2: Property Details */}
                <div className="pt-8 space-y-6">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <div className="h-6 w-1 bg-primary-500 rounded-full"></div>
                        Property Details
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Input
                            label="Bedrooms *"
                            type="number"
                            name="bedrooms"
                            value={formData.bedrooms}
                            onChange={handleChange}
                            error={errors.bedrooms}
                            step="0.5"
                            placeholder="2"
                        />
                        <Input
                            label="Bathrooms *"
                            type="number"
                            name="bathrooms"
                            value={formData.bathrooms}
                            onChange={handleChange}
                            error={errors.bathrooms}
                            step="0.5"
                            placeholder="1.5"
                        />
                        <Input
                            label="Monthly Rent ($) *"
                            type="number"
                            name="rent"
                            value={formData.rent}
                            onChange={handleChange}
                            error={errors.rent}
                            placeholder="2500"
                        />
                        <Input
                            label="Damage Deposit ($)"
                            type="number"
                            name="damage_deposit"
                            value={formData.damage_deposit}
                            onChange={handleChange}
                            error={errors.damage_deposit}
                            placeholder="1750"
                        />
                        <Input
                            label="Square Footage"
                            type="number"
                            name="sq_ft"
                            value={formData.sq_ft}
                            onChange={handleChange}
                            error={errors.sq_ft}
                            placeholder="e.g. 1200"
                        />
                        <Input
                            label="Year Built"
                            type="number"
                            name="year_built"
                            value={formData.year_built}
                            onChange={handleChange}
                            error={errors.year_built}
                            placeholder="e.g. 2015"
                        />
                        <Select
                            label="Furnishing"
                            name="furnishing_status"
                            value={formData.furnishing_status}
                            onChange={handleChange}
                        >
                            <option value="unfurnished">Unfurnished</option>
                            <option value="semi-furnished">Semi-Furnished</option>
                            <option value="fully-furnished">Fully Furnished</option>
                        </Select>
                        <Select
                            label="Parking Type"
                            name="parking_type"
                            value={formData.parking_type}
                            onChange={handleChange}
                        >
                            <option value="none">None</option>
                            <option value="street">Street Parking</option>
                            <option value="driveway">Driveway</option>
                            <option value="garage">Garage</option>
                            <option value="underground">Underground</option>
                        </Select>
                    </div>
                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={3}
                                maxLength={VALIDATION_LIMITS.PROPERTY_DESCRIPTION.max}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                placeholder="Describe the property highlights..."
                            />
                        </div>

                        <div className="space-y-4">
                            <label className="block text-sm font-medium text-gray-700">Property Photos (Max 10 · JPEG only · up to 5MB each)</label>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                {/* Existing Images */}
                                {formData.images?.map((img, idx) => (
                                    <div key={`old-${idx}`} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveImage(idx, 'existing')}
                                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}

                                {/* New Image Previews */}
                                {formData.imageFiles?.map((file, idx) => (
                                    <div key={`new-${idx}`} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
                                        <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveImage(idx, 'new')}
                                            className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] py-1 px-2">
                                            {(file.size / 1024).toFixed(0)}KB
                                        </div>
                                    </div>
                                ))}

                                {/* Add Button */}
                                {(formData.images?.length || 0) + (formData.imageFiles?.length || 0) < 10 && (
                                    <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-500 hover:bg-primary-50 transition-all cursor-pointer group">
                                        <Zap className="h-8 w-8 text-gray-400 group-hover:text-primary-500 transition-colors" />
                                        <span className="text-xs text-gray-500 mt-2 font-medium">Upload Image</span>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/jpeg,.jpg,.jpeg"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                    </label>
                                )}
                            </div>
                            {errors.images && <p className="text-xs text-red-500">{errors.images}</p>}
                        </div>
                    </div>
                </div>

                {/* SECTION 3: Utilities & Services */}
                <div className="pt-8 space-y-6">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <div className="h-6 w-1 bg-primary-500 rounded-full"></div>
                        Utilities & Services
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {[
                            { id: 'electricity', label: 'Electricity', icon: Zap, color: 'text-yellow-500' },
                            { id: 'water', label: 'Water', icon: Droplet, color: 'text-blue-500' },
                            { id: 'heat', label: 'Heat', icon: Flame, color: 'text-orange-500' },
                            { id: 'internet', label: 'Internet', icon: Wifi, color: 'text-indigo-500' },
                            { id: 'garbage', label: 'Garbage', icon: Trash2, color: 'text-gray-500' }
                        ].map((util) => (
                            <div key={util.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className={`p-2 bg-gray-50 rounded-lg ${util.color}`}>
                                        <util.icon className="h-5 w-5" />
                                    </div>
                                    <span className="font-semibold text-gray-700">{util.label}</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <div className="grid grid-cols-3 gap-1 bg-gray-50 p-1 rounded-lg">
                                        {['Tenant', 'Landlord', 'Included'].map(option => (
                                            <button
                                                key={option}
                                                type="button"
                                                onClick={() => {
                                                    const event = { target: { name: `util_${util.id}`, value: option.toLowerCase() } };
                                                    handleChange(event);
                                                }}
                                                className={`text-[10px] font-medium py-1.5 rounded-md transition-all ${formData.utilities[util.id] === option.toLowerCase()
                                                    ? 'bg-white text-primary-600 shadow-sm ring-1 ring-gray-200'
                                                    : 'text-gray-500 hover:text-gray-700'
                                                    }`}
                                            >
                                                {option}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* SECTION 4: Tax Deductions */}
                <div className="pt-8 space-y-6">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <div className="h-6 w-1 bg-primary-500 rounded-full"></div>
                        Tax Deductions (Annual Amounts)
                    </h3>
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-4">
                        <div className="flex items-start gap-3">
                            <div className="text-blue-600 mt-0.5">ℹ️</div>
                            <div className="text-sm text-blue-800">
                                <p className="font-semibold mb-1">These values are used for tax calculations</p>
                                <p className="text-xs">Enter annual amounts for mortgage interest, property taxes, and insurance. These will automatically appear in your Tax Calculator.</p>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                            label="🏦 Annual Mortgage Interest ($)"
                            type="number"
                            name="annual_mortgage_interest"
                            value={formData.annual_mortgage_interest}
                            onChange={handleChange}
                            error={errors.annual_mortgage_interest}
                            placeholder="0"
                            helperText="From lender statement"
                        />
                        <Input
                            label="🏛 Annual Property Tax ($)"
                            type="number"
                            name="annual_property_tax"
                            value={formData.annual_property_tax}
                            onChange={handleChange}
                            error={errors.annual_property_tax}
                            placeholder="0"
                            helperText="Municipal + school taxes"
                        />
                        <Input
                            label="🛡 Annual Insurance Premium ($)"
                            type="number"
                            name="annual_insurance_premium"
                            value={formData.annual_insurance_premium}
                            onChange={handleChange}
                            error={errors.annual_insurance_premium}
                            placeholder="0"
                            helperText="Total insurance for rental period"
                        />
                        <Input
                            label="Mortgage Property Address"
                            type="text"
                            name="mortgage_property_address"
                            value={formData.mortgage_property_address}
                            onChange={handleChange}
                            placeholder="Optional reference"
                            helperText="Link mortgage to specific property"
                        />
                    </div>
                </div>

                {/* SECTION 5: Legal & Safety */}
                <div className="pt-8 space-y-6">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <div className="h-6 w-1 bg-primary-500 rounded-full"></div>
                        Legal & Safety
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[
                            { id: 'smoke_alarm', label: 'Smoke Alarms', desc: 'Installed & Functional', icon: Bell },
                            { id: 'co_detector', label: 'CO Detectors', desc: 'Installed & Functional', icon: AlertTriangle },
                        ].map(item => (
                            <label
                                key={item.id}
                                className={`flex items-center gap-4 p-4 border rounded-xl cursor-pointer transition-all ${formData.safety_features[item.id]
                                    ? 'bg-green-50/50 border-green-200 shadow-sm'
                                    : 'bg-white border-gray-200 hover:bg-gray-50'
                                    }`}
                            >
                                <div className={`p-3 rounded-full ${formData.safety_features[item.id] ? 'bg-green-100' : 'bg-gray-100'
                                    }`}>
                                    <item.icon className={`h-6 w-6 ${formData.safety_features[item.id] ? 'text-green-600' : 'text-gray-400'
                                        }`} />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center justify-between">
                                        <span className={`font-semibold ${formData.safety_features[item.id] ? 'text-green-900' : 'text-gray-700'
                                            }`}>{item.label}</span>
                                        <input
                                            type="checkbox"
                                            name={`safe_${item.id}`}
                                            checked={formData.safety_features[item.id]}
                                            onChange={handleChange}
                                            className="h-5 w-5 text-green-600 focus:ring-green-500 rounded border-gray-300"
                                        />
                                    </div>
                                    <span className={`text-xs ${formData.safety_features[item.id] ? 'text-green-700' : 'text-gray-500'
                                        }`}>{item.desc}</span>
                                </div>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="pt-6">
                    <label className="flex items-center gap-3 p-4 bg-primary-50 rounded-xl cursor-pointer hover:bg-primary-100 transition-all border border-primary-200">
                        <input
                            type="checkbox"
                            name="is_public"
                            checked={formData.is_public}
                            onChange={(e) => setFormData(prev => ({ ...prev, is_public: e.target.checked }))}
                            className="h-5 w-5 text-primary-600 focus:ring-primary-500 rounded border-primary-300 transition-all"
                        />
                        <div>
                            <span className="block text-sm font-bold text-primary-900">List Property Publicly</span>
                            <span className="block text-xs text-primary-700">Enable this to show your property on the public discovery home page.</span>
                        </div>
                    </label>
                </div>

            </form>
        </Modal>
    )
}

export default PropertyForm
