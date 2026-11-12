import React, { useState } from 'react';
import { X, ShieldAlert, Users, Plus, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { createRentalHistoryRequest } from '../../store/slices/rentalHistorySlice';
import { showSuccessMessage, showErrorMessage } from '../../store/slices/uiSlice';

const RentalHistoryRequestModal = ({ isOpen, onClose }) => {
    const dispatch = useDispatch();
    const [loading, setLoading] = useState(false);
    
    // Form state
    const [tenantEmail, setTenantEmail] = useState('');
    const [tenantName, setTenantName] = useState('');
    
    // Auth context for landlord name/email
    const user = useSelector(state => state.auth.user);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!tenantEmail) {
            dispatch(showErrorMessage('Tenant email is required.'));
            return;
        }

        setLoading(true);
        try {
            await dispatch(createRentalHistoryRequest({
                tenant_email: tenantEmail,
                tenant_name: tenantName,
                landlord_name: user?.user_metadata?.name || '',
                landlord_email: user?.email
            })).unwrap();
            
            dispatch(showSuccessMessage('Screening request sent to tenant.'));
            onClose();
        } catch (error) {
            dispatch(showErrorMessage(error || 'Failed to send screening request.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-full animate-slide-up">
                
                {/* Header */}
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">New Screening Request</h2>
                    <button 
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-2 hover:bg-gray-100 rounded-full"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto">
                    {/* Privacy Notice */}
                    <div className="mb-6 bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
                        <ShieldAlert className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-blue-900">
                            <p className="font-semibold mb-1">Consent-Based Process</p>
                            <p>
                                By submitting this form, you will send a secure link to the prospective tenant. 
                                They must provide explicit consent and enter their previous landlords' contact information before any data is collected.
                            </p>
                        </div>
                    </div>

                    <form id="screening-request-form" onSubmit={handleSubmit} className="space-y-5">
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tenant Email Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                required
                                value={tenantEmail}
                                onChange={(e) => setTenantEmail(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                placeholder="tenant@example.com"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tenant Name (Optional)
                            </label>
                            <input
                                type="text"
                                value={tenantName}
                                onChange={(e) => setTenantName(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all"
                                placeholder="John Doe"
                            />
                        </div>

                    </form>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-200 rounded-xl transition-colors"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="screening-request-form"
                        disabled={loading}
                        className="px-6 py-2 bg-primary-gradient text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-primary-500/30 transition-all disabled:opacity-50"
                    >
                        {loading ? (
                            <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                        ) : (
                            <>
                                <span>Send Request</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RentalHistoryRequestModal;
