import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { rentalHistoryService } from '../backend/services/rentalHistory';
import { CheckCircle, AlertCircle, ShieldAlert } from 'lucide-react';

// ── Reusable multi-choice radio component ────────────────────────────────────
const ChoiceGroup = ({ label, name, options, value, onChange, required = true }) => (
    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
        <label className="block text-sm font-semibold text-gray-900 mb-3">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {options.map(opt => (
                <label
                    key={opt.value}
                    className={`flex items-center gap-2 py-2.5 px-4 rounded-lg border cursor-pointer transition-all text-sm font-medium
                        ${value === opt.value
                            ? 'bg-primary-50 border-primary-500 text-primary-700 shadow-sm'
                            : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-700'
                        }`}
                >
                    <input
                        type="radio"
                        name={name}
                        value={opt.value}
                        checked={value === opt.value}
                        onChange={onChange}
                        className="hidden"
                    />
                    <span className={`w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 transition-colors ${value === opt.value ? 'border-primary-500 bg-primary-500' : 'border-gray-400 bg-white'}`} />
                    {opt.label}
                </label>
            ))}
        </div>
    </div>
);

// ── Main Page ─────────────────────────────────────────────────────────────────
const LandlordSubmitPage = () => {
    const { token } = useParams();
    const [record, setRecord] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        previous_landlord_name: '',
        property_address: '',
        tenancy_start_date: '',
        tenancy_end_date: '',
        // New structured fields
        tenancy_length: '',            // Q1
        rent_payment_pattern: '',      // Q2
        outstanding_rent: '',          // Q3: 'none' | 'yes'
        outstanding_rent_amount: '',   // Q3 sub-field
        property_condition: '',        // Q4
        lease_compliance: '',          // Q5
        formal_complaints: '',         // Q6: 'none' | 'yes'
        formal_complaints_reason: '',  // Q6 sub-field
        formal_eviction: '',           // Q7: 'no' | 'yes'
        communication_rating: '',      // Q8
        would_rent_again: '',          // Q9: 'yes' | 'no'
        attested: false,
    });

    useEffect(() => {
        const fetchRecord = async () => {
            try {
                const data = await rentalHistoryService.fetchSubmitRecord(token);
                setRecord(data);
                if (data.previous_landlord_name) {
                    setFormData(prev => ({ ...prev, previous_landlord_name: data.previous_landlord_name }));
                }
            } catch (err) {
                setError(err.message || 'Failed to load form. The link may be invalid or expired.');
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchRecord();
    }, [token]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (type === 'checkbox') {
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const requiredFields = [
            'tenancy_length', 'rent_payment_pattern', 'outstanding_rent',
            'property_condition', 'lease_compliance', 'formal_complaints',
            'formal_eviction', 'communication_rating', 'would_rent_again'
        ];
        const missing = requiredFields.filter(f => !formData[f]);
        if (missing.length > 0) {
            setError('Please answer all required questions before submitting.');
            return;
        }
        if (formData.outstanding_rent === 'yes' && !formData.outstanding_rent_amount) {
            setError('Please enter the outstanding rent amount.');
            return;
        }
        if (formData.formal_complaints === 'yes' && !formData.formal_complaints_reason.trim()) {
            setError('Please briefly describe the formal complaints or warnings.');
            return;
        }
        if (!formData.attested) {
            setError('You must attest that the information is accurate.');
            return;
        }

        setSubmitting(true);
        setError(null);
        try {
            await rentalHistoryService.submitRecord(token, formData);
            setSuccess(true);
        } catch (err) {
            setError(err.message || 'Failed to submit reference. Please try again.');
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (error && !record) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-gray-100">
                    <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Unavailable</h2>
                    <p className="text-gray-600">{error}</p>
                </div>
            </div>
        );
    }

    if (record?.already_submitted || success) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-gray-100">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Submission Successful</h2>
                    <p className="text-gray-600 mb-6">
                        Thank you for providing a factual rental reference. The requesting landlord will be notified.
                    </p>
                    <p className="text-sm text-gray-500">You may now close this tab.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6">
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-3xl shadow-xl border border-gray-200 overflow-hidden">

                    {/* Header */}
                    <div className="bg-primary-900 px-8 py-8 text-white relative overflow-hidden">
                        <div className="absolute inset-0 bg-primary-gradient opacity-20"></div>
                        <div className="relative z-10">
                            <h1 className="text-2xl font-bold mb-1">Tenant Rental Reference</h1>
                            <p className="text-primary-100 text-sm">
                                <span className="font-semibold">{record.request.tenant_name || record.request.tenant_email}</span> has consented to a rental reference for their application with{' '}
                                {record.request.requesting_landlord_name || 'a new landlord'}.
                            </p>
                        </div>
                    </div>

                    <div className="p-8">
                        {error && (
                            <div className="mb-6 bg-red-50 text-red-700 p-4 rounded-xl flex items-center gap-3 border border-red-100">
                                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                <span className="text-sm font-medium">{error}</span>
                            </div>
                        )}

                        {/* Privacy Notice */}
                        <div className="mb-8 bg-blue-50 border border-blue-100 rounded-xl p-5 flex gap-4">
                            <ShieldAlert className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-blue-900 space-y-1">
                                <p className="font-bold text-base">Factual Reporting Only</p>
                                <p>RentPulse only collects structured, objective data. Free-text character assessments are not permitted. The tenant will be able to view this record and may attach a factual response.</p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">

                            {/* ── Section 1: Tenancy Details ── */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Tenancy Details</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Your Name / Company Name</label>
                                        <input
                                            type="text"
                                            name="previous_landlord_name"
                                            value={formData.previous_landlord_name}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 text-sm"
                                            placeholder="Jane Smith Properties"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Property Address Rented</label>
                                        <input
                                            type="text"
                                            name="property_address"
                                            value={formData.property_address}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 text-sm"
                                            placeholder="123 Main St, Unit 4B"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Tenancy Start Date</label>
                                            <input
                                                type="date"
                                                name="tenancy_start_date"
                                                value={formData.tenancy_start_date}
                                                onChange={handleChange}
                                                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Tenancy End Date</label>
                                            <input
                                                type="date"
                                                name="tenancy_end_date"
                                                value={formData.tenancy_end_date}
                                                onChange={handleChange}
                                                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 text-sm"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* ── Section 2: Structured Questions ── */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b border-gray-100">Factual Reference Questions</h3>
                                <div className="space-y-4">

                                    {/* Q1 – Tenancy Length */}
                                    <ChoiceGroup
                                        label="1. How long did the tenant rent your property?"
                                        name="tenancy_length"
                                        value={formData.tenancy_length}
                                        onChange={handleChange}
                                        options={[
                                            { value: 'less_than_6mo', label: 'Less than 6 months' },
                                            { value: '6_to_12mo', label: '6–12 months' },
                                            { value: '1_to_2yr', label: '1–2 years' },
                                            { value: '2yr_plus', label: '2+ years' },
                                        ]}
                                    />

                                    {/* Q2 – Rent Payment Pattern */}
                                    <ChoiceGroup
                                        label="2. Was rent paid on time?"
                                        name="rent_payment_pattern"
                                        value={formData.rent_payment_pattern}
                                        onChange={handleChange}
                                        options={[
                                            { value: 'always', label: 'Always' },
                                            { value: 'mostly', label: 'Mostly' },
                                            { value: 'sometimes_late', label: 'Sometimes late' },
                                            { value: 'frequently_late', label: 'Frequently late' },
                                        ]}
                                    />

                                    {/* Q3 – Outstanding Rent */}
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                        <label className="block text-sm font-semibold text-gray-900 mb-3">
                                            3. Was there any unpaid rent when the tenant left? <span className="text-red-500">*</span>
                                        </label>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                                            {[{ value: 'none', label: 'No' }, { value: 'yes', label: 'Yes' }].map(opt => (
                                                <label
                                                    key={opt.value}
                                                    className={`flex items-center gap-2 py-2.5 px-4 rounded-lg border cursor-pointer transition-all text-sm font-medium
                                                        ${formData.outstanding_rent === opt.value ? 'bg-primary-50 border-primary-500 text-primary-700 shadow-sm' : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-700'}`}
                                                >
                                                    <input type="radio" name="outstanding_rent" value={opt.value} checked={formData.outstanding_rent === opt.value} onChange={handleChange} className="hidden" />
                                                    <span className={`w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 transition-colors ${formData.outstanding_rent === opt.value ? 'border-primary-500 bg-primary-500' : 'border-gray-400 bg-white'}`} />
                                                    {opt.label}
                                                </label>
                                            ))}
                                        </div>
                                        {formData.outstanding_rent === 'yes' && (
                                            <div className="mt-3">
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Amount Owed ($) <span className="text-red-500">*</span></label>
                                                <input
                                                    type="number"
                                                    min="0"
                                                    step="0.01"
                                                    name="outstanding_rent_amount"
                                                    value={formData.outstanding_rent_amount}
                                                    onChange={handleChange}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm bg-white"
                                                    placeholder="0.00"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    {/* Q4 – Property Condition */}
                                    <ChoiceGroup
                                        label="4. What was the condition of the property when the tenant moved out?"
                                        name="property_condition"
                                        value={formData.property_condition}
                                        onChange={handleChange}
                                        options={[
                                            { value: 'excellent', label: 'Excellent' },
                                            { value: 'good', label: 'Good' },
                                            { value: 'acceptable', label: 'Acceptable (normal wear)' },
                                            { value: 'poor', label: 'Poor (damage beyond normal wear)' },
                                        ]}
                                    />

                                    {/* Q5 – Lease Compliance */}
                                    <ChoiceGroup
                                        label="5. Did the tenant follow the lease agreement?"
                                        name="lease_compliance"
                                        value={formData.lease_compliance}
                                        onChange={handleChange}
                                        options={[
                                            { value: 'yes', label: 'Yes' },
                                            { value: 'mostly', label: 'Mostly' },
                                            { value: 'no', label: 'No' },
                                        ]}
                                    />

                                    {/* Q6 – Formal Complaints */}
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                                        <label className="block text-sm font-semibold text-gray-900 mb-3">
                                            6. Were there any formal complaints or warnings? <span className="text-red-500">*</span>
                                        </label>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                                            {[{ value: 'none', label: 'No' }, { value: 'yes', label: 'Yes' }].map(opt => (
                                                <label
                                                    key={opt.value}
                                                    className={`flex items-center gap-2 py-2.5 px-4 rounded-lg border cursor-pointer transition-all text-sm font-medium
                                                        ${formData.formal_complaints === opt.value ? 'bg-primary-50 border-primary-500 text-primary-700 shadow-sm' : 'bg-white border-gray-300 hover:bg-gray-50 text-gray-700'}`}
                                                >
                                                    <input type="radio" name="formal_complaints" value={opt.value} checked={formData.formal_complaints === opt.value} onChange={handleChange} className="hidden" />
                                                    <span className={`w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 transition-colors ${formData.formal_complaints === opt.value ? 'border-primary-500 bg-primary-500' : 'border-gray-400 bg-white'}`} />
                                                    {opt.label}
                                                </label>
                                            ))}
                                        </div>
                                        {formData.formal_complaints === 'yes' && (
                                            <div className="mt-3">
                                                <label className="block text-xs font-medium text-gray-700 mb-1">Brief reason <span className="text-red-500">*</span></label>
                                                <input
                                                    type="text"
                                                    name="formal_complaints_reason"
                                                    value={formData.formal_complaints_reason}
                                                    onChange={handleChange}
                                                    maxLength={200}
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm bg-white"
                                                    placeholder="e.g. Noise complaint, lease violation notice"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    {/* Q7 – Formal Eviction */}
                                    <ChoiceGroup
                                        label="7. Was there any eviction or tenancy board/legal action?"
                                        name="formal_eviction"
                                        value={formData.formal_eviction}
                                        onChange={handleChange}
                                        options={[
                                            { value: 'no', label: 'No' },
                                            { value: 'yes', label: 'Yes' },
                                        ]}
                                    />

                                    {/* Q8 – Communication */}
                                    <ChoiceGroup
                                        label="8. How was communication with the tenant?"
                                        name="communication_rating"
                                        value={formData.communication_rating}
                                        onChange={handleChange}
                                        options={[
                                            { value: 'excellent', label: 'Excellent' },
                                            { value: 'good', label: 'Good' },
                                            { value: 'average', label: 'Average' },
                                            { value: 'poor', label: 'Poor' },
                                        ]}
                                    />

                                    {/* Q9 – Would Rent Again */}
                                    <ChoiceGroup
                                        label="9. Would you rent to this tenant again?"
                                        name="would_rent_again"
                                        value={formData.would_rent_again}
                                        onChange={handleChange}
                                        options={[
                                            { value: 'yes', label: 'Yes' },
                                            { value: 'no', label: 'No' },
                                        ]}
                                    />

                                </div>
                            </div>

                            {/* ── Attestation ── */}
                            <div className="pt-6 border-t border-gray-100">
                                <label className="flex items-start gap-3 cursor-pointer group p-4 bg-gray-50 rounded-xl border border-gray-200">
                                    <input
                                        type="checkbox"
                                        name="attested"
                                        checked={formData.attested}
                                        onChange={handleChange}
                                        required
                                        className="mt-1 w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500 cursor-pointer"
                                    />
                                    <span className="text-sm text-gray-800 font-medium group-hover:text-gray-900 transition-colors">
                                        I solemnly attest that the information provided above is factual and accurate to the best of my knowledge. I understand this will be shared with the requesting landlord and the tenant.
                                    </span>
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-4 bg-primary-gradient text-white rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-primary-500/30 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
                            >
                                {submitting
                                    ? <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                                    : 'Submit Reference'
                                }
                            </button>

                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LandlordSubmitPage;
