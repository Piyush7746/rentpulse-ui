import React, { useEffect, useState } from 'react';

import { rentalHistoryService } from '../backend/services/rentalHistory';
import { ShieldAlert, Plus, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { useParams as useRouterParams } from 'react-router-dom';

const TenantConsentPage = () => {
    const { token } = useRouterParams();
    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    const [landlords, setLandlords] = useState([{ name: '', email: '' }]);

    useEffect(() => {
        const fetchRequest = async () => {
            try {
                const data = await rentalHistoryService.fetchConsentRequest(token);
                setRequest(data);
            } catch (err) {
                setError(err.message || 'Failed to load request. The link may be invalid or expired.');
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchRequest();
    }, [token]);

    const handleAddLandlord = () => {
        if (landlords.length < 3) {
            setLandlords([...landlords, { name: '', email: '' }]);
        }
    };

    const handleRemoveLandlord = (index) => {
        const newLandlords = landlords.filter((_, i) => i !== index);
        setLandlords(newLandlords);
    };

    const handleLandlordChange = (index, field, value) => {
        const newLandlords = [...landlords];
        newLandlords[index][field] = value;
        setLandlords(newLandlords);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const validLandlords = landlords.filter(l => l.email.trim() !== '');
        if (validLandlords.length === 0) {
            setError('Please provide at least one previous landlord email address.');
            return;
        }

        setSubmitting(true);
        setError(null);
        try {
            await rentalHistoryService.submitConsent(token, validLandlords);
            setSuccess(true);
        } catch (err) {
            setError(err.message || 'Failed to submit consent. Please try again.');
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

    if (error && !request) {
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

    if (request?.already_consented || success) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-gray-100">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Consent Recorded</h2>
                    <p className="text-gray-600 mb-6">
                        Thank you. Secure links have been sent to your previous landlords to complete the structured reference form.
                    </p>
                    <div className="bg-gray-50 p-4 rounded-xl text-sm text-gray-600 border border-gray-200">
                        You can view their responses and add your own factual dispute in your RentPulse Tenant Portal once they submit.
                    </div>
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
                            <h1 className="text-2xl font-bold mb-2">Rental History Screening</h1>
                            <p className="text-primary-100">
                                <span className="font-semibold">{request.requesting_landlord_name || request.requesting_landlord_email}</span> has requested a rental history screening for your tenancy application.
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

                        <div className="mb-8 bg-blue-50 border border-blue-100 rounded-xl p-5 flex gap-4">
                            <ShieldAlert className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
                            <div className="text-sm text-blue-900 space-y-3">
                                <p className="font-bold text-base">Your Privacy Rights (PIPEDA)</p>
                                <p>
                                    This process is strictly consent-based. By providing previous landlord emails below, you authorize RentPulse to contact them on behalf of the requesting landlord.
                                </p>
                                <p>
                                    <strong>Important Guarantees:</strong><br/>
                                    1. Landlords can only submit <strong>structured factual answers</strong> (e.g., "Was rent paid on time? Yes/No"). Free-text character assassinations are physically blocked by the form.<br/>
                                    2. You have the right to view the resulting report in your RentPulse Tenant Portal.<br/>
                                    3. You have the right to attach a 500-character factual dispute to any record.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            
                            <div>
                                <h3 className="text-lg font-bold text-gray-900 mb-1">Previous Landlords</h3>
                                <p className="text-sm text-gray-500 mb-4">
                                    Provide contact details for up to 3 previous landlords. They will receive an email with a secure link to a simple Yes/No questionnaire.
                                </p>

                                <div className="space-y-4">
                                    {landlords.map((landlord, index) => (
                                        <div key={index} className="flex gap-3 items-start bg-gray-50 p-4 rounded-xl border border-gray-200">
                                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 mb-1">Name (Optional)</label>
                                                    <input
                                                        type="text"
                                                        value={landlord.name}
                                                        onChange={(e) => handleLandlordChange(index, 'name', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                                                        placeholder="Jane Smith"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-700 mb-1">Email <span className="text-red-500">*</span></label>
                                                    <input
                                                        type="email"
                                                        required
                                                        value={landlord.email}
                                                        onChange={(e) => handleLandlordChange(index, 'email', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                                                        placeholder="landlord@example.com"
                                                    />
                                                </div>
                                            </div>
                                            {landlords.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveLandlord(index)}
                                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg mt-5 transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {landlords.length < 3 && (
                                    <button
                                        type="button"
                                        onClick={handleAddLandlord}
                                        className="mt-3 text-sm font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-primary-50 transition-colors"
                                    >
                                        <Plus className="w-4 h-4" /> Add another landlord
                                    </button>
                                )}
                            </div>

                            <div className="pt-6 border-t border-gray-100">
                                <label className="flex items-start gap-3 cursor-pointer group">
                                    <input 
                                        type="checkbox" 
                                        required
                                        className="mt-1 w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500 cursor-pointer" 
                                    />
                                    <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors">
                                        I consent to the collection and disclosure of my rental history information from the individuals listed above for the purpose of tenancy screening by {request.requesting_landlord_name || 'the requesting landlord'}.
                                    </span>
                                </label>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-3.5 bg-primary-gradient text-white rounded-xl font-bold text-lg hover:shadow-lg hover:shadow-primary-500/30 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
                            >
                                {submitting ? (
                                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                                ) : (
                                    'Give Consent & Send Requests'
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TenantConsentPage;
