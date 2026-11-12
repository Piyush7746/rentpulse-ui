import React, { useState, useEffect } from 'react'
import { Save, User, MapPin, Phone, Mail, Building, FileText, Shield } from 'lucide-react'
import { CITIES_BY_PROVINCE } from '../../constants/cities'
import { isValidCanadianPostalCode } from '../../utils/validation'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../contexts/AuthContext'
import { useDispatch, useSelector } from 'react-redux'
import { showSuccessMessage, showErrorMessage, showPricingModal, showConfirmMessage, hideMessageModal } from '../../store/slices/uiSlice'
import { cancelSubscription } from '../../store/slices/subscriptionSlice'
import Button from '../Common/Button'

const SettingsView = ({ onUpdateProfile }) => {
    const { user } = useAuth()
    const dispatch = useDispatch()
    const subscription = useSelector(state => state.subscription)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [landlord, setLandlord] = useState({
        name: '',
        phone: '',
        email: '',
        address_line1: '',
        address_line2: '',
        city: '',
        province: 'NL',
        postal_code: ''
    })

    useEffect(() => {
        if (user?.id) {
            fetchLandlordProfile()
        }
    }, [user?.id])

    const fetchLandlordProfile = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('landlords')
                .select('*')
                .eq('id', user.id)
                .maybeSingle()

            if (error) {
                console.log('Settings Debug - Fetch Error:', error)
                throw error
            }

            if (data) {
                console.log('Settings Debug - Profile Data:', data)
                console.log('Settings Debug - User Metadata:', user.user_metadata)

                setLandlord({
                    ...data,
                    // If profile name is empty or just the email prefix, try metadata from signup
                    name: data.name || user.user_metadata?.full_name || user.user_metadata?.name || ''
                })
            } else {
                console.log('Settings Debug - No Profile Found, using metadata fallback')
                // Profile doesn't exist yet, fallback to user metadata
                setLandlord(prev => ({
                    ...prev,
                    email: user.email,
                    name: user.user_metadata?.full_name || user.user_metadata?.name || ''
                }))
            }
        } catch (error) {
            console.error('Error fetching landlord profile:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setLandlord(prev => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Basic validation check
        const requiredFields = ['name', 'phone', 'address_line1', 'city', 'province', 'postal_code']
        const missingFields = requiredFields.filter(field => !landlord[field])

        if (missingFields.length > 0) {
            dispatch(showErrorMessage('Please fill in all mandatory fields.'))
            return
        }

        if (landlord.postal_code && !isValidCanadianPostalCode(landlord.postal_code)) {
            dispatch(showErrorMessage('Invalid postal code format (e.g. A1A 1A1)'))
            return
        }

        setSaving(true)
        try {
            if (!user?.id) throw new Error('User session not found')

            const { error } = await supabase
                .from('landlords')
                .upsert({
                    id: user.id,
                    ...landlord,
                    email: user.email, // Always keep email synced from auth
                    updated_at: new Date().toISOString()
                })

            if (error) {
                if (error.code === '42501') {
                    throw new Error('Permission denied. Please ask the administrator to update Row-Level Security policies.')
                }
                throw error
            }

            // Sync name to Auth Metadata as well (self-healing for any missing data)
            const { error: authUpdateError } = await supabase.auth.updateUser({
                data: {
                    name: landlord.name,
                    full_name: landlord.name
                }
            })
            if (authUpdateError) console.warn('Failed to sync auth metadata:', authUpdateError)

            if (onUpdateProfile) {
                onUpdateProfile(landlord)
            }
            dispatch(showSuccessMessage('Profile updated successfully!'))
        } catch (error) {
            console.error('Error saving profile:', error)
            dispatch(showErrorMessage(
                error.message || 'Failed to save profile. Please try again.'
            ))
        } finally {
            setSaving(false)
        }
    }

    const handleCancelSubscription = () => {
        dispatch(showConfirmMessage({
            message: 'Are you sure you want to cancel your subscription? You will immediately lose access to premium features.',
            onConfirm: async () => {
                try {
                    await dispatch(cancelSubscription()).unwrap()
                    dispatch(showSuccessMessage('Subscription cancelled successfully.'))
                    dispatch(hideMessageModal())
                } catch (error) {
                    dispatch(showErrorMessage(error || 'Failed to cancel subscription.'))
                    dispatch(hideMessageModal())
                }
            }
        }))
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-display font-bold text-slate-900">Landlord Settings</h1>
                <p className="text-slate-500">
                    Manage your profile and official contact information for legal documents.
                </p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <h2 className="text-lg font-semibold text-slate-900 flex items-center">
                        <User className="h-5 w-5 mr-2 text-primary-600" />
                        Profile Information
                    </h2>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Full Name (for Legal Agreements) <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    name="name"
                                    value={landlord.name || ''}
                                    onChange={handleChange}
                                    placeholder="John Doe"
                                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 
                                        rounded-xl focus:ring-2 focus:ring-primary-500/20 
                                        focus:border-primary-500 transition-all text-slate-900"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Phone Number <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="tel"
                                    name="phone"
                                    value={landlord.phone || ''}
                                    onChange={handleChange}
                                    placeholder="+1 (709) 000-0000"
                                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 
                                        rounded-xl focus:ring-2 focus:ring-primary-500/20 
                                        focus:border-primary-500 transition-all text-slate-900"
                                    required
                                />
                            </div>
                        </div>

                        <div className="md:col-span-2 text-slate-900">
                            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 
                                mt-4 mb-4 flex items-center">
                                <MapPin className="h-4 w-4 mr-2" />
                                Official Mailing Address
                            </h3>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Address Line 1 <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="address_line1"
                                value={landlord.address_line1 || ''}
                                onChange={handleChange}
                                placeholder="123 Water Street"
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl 
                                    focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 
                                    transition-all text-slate-900"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Province
                            </label>
                            <select
                                name="province"
                                value={landlord.province || 'NL'}
                                onChange={(e) => {
                                    setLandlord(prev => ({
                                        ...prev,
                                        province: e.target.value,
                                        city: '' // Reset city on province change
                                    }))
                                }}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 
                                    rounded-xl focus:ring-2 focus:ring-primary-500/20 
                                    focus:border-primary-500 transition-all text-slate-900"
                            >
                                {Object.keys(CITIES_BY_PROVINCE).map(prov => (
                                    <option key={prov} value={prov}>{prov}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                City <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="city"
                                value={landlord.city || ''}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl 
                                    focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 
                                    transition-all text-slate-900"
                                required
                                disabled={!landlord.province}
                            >
                                <option value="">Select City</option>
                                {landlord.province && CITIES_BY_PROVINCE[landlord.province]?.map(city => (
                                    <option key={city} value={city}>{city}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                Postal Code <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="postal_code"
                                value={landlord.postal_code || ''}
                                onChange={handleChange}
                                placeholder="A1A 1A1"
                                className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl 
                                    focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 
                                    transition-all text-slate-900"
                                required
                            />
                        </div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <Button type="submit" isLoading={saving} className="min-w-[150px]">
                            <Save className="h-4 w-4 mr-2" />
                            {saving ? 'Saving...' : 'Save Settings'}
                        </Button>
                    </div>
                </form>
            </div>

            {/* Subscription Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-slate-900 flex items-center">
                        <Shield className="h-5 w-5 mr-2 text-primary-600" />
                        Subscription Plan
                    </h2>
                    <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${subscription.plan === 'free'
                        ? 'bg-slate-100 text-slate-600'
                        : 'bg-green-100 text-green-700 border border-green-200'
                        }`}>
                        {subscription.plan} Plan
                    </span>
                    {subscription.cancel_at_period_end && subscription.current_period_end && (
                        <p className="text-xs text-amber-600 mt-1 font-medium italic">
                            Ends on {new Date(subscription.current_period_end).toLocaleDateString()}
                        </p>
                    )}
                </div>
                <div className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <p className="text-sm text-slate-600">
                                Your current plan allows you to manage up to <strong>{subscription.limits[subscription.plan]?.properties || '1'}</strong> properties.
                            </p>
                            {subscription.plan === 'free' && (
                                <p className="text-xs text-slate-500 mt-1">
                                    Upgrade to a paid plan to unlock payments, maintenance, and document management.
                                </p>
                            )}
                        </div>
                        <div className="flex items-center gap-3">
                            {subscription.plan !== 'free' && !subscription.cancel_at_period_end && (
                                <Button
                                    variant="ghost"
                                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                    onClick={handleCancelSubscription}
                                >
                                    Cancel Subscription
                                </Button>
                            )}
                            <Button
                                variant="secondary"
                                onClick={() => dispatch(showPricingModal())}
                            >
                                <Building className="h-4 w-4 mr-2" />
                                {subscription.plan === 'free' ? 'Upgrade Plan' : 'Change Plan'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start">
                <FileText className="h-5 w-5 text-blue-600 mr-3 mt-0.5" />
                <div>
                    <h4 className="text-sm font-semibold text-blue-900">Why do we need this?</h4>
                    <p className="text-sm text-blue-700 mt-1">
                        This information will be used to automatically generate and fill the
                        <strong>Standard Rental Agreement</strong> for your tenants. Ensure the
                        details provided are legally accurate for your location.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default SettingsView
