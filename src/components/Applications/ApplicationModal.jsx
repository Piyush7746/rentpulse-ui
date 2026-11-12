import React, { useState } from 'react';
import { X, Send, User, Mail, Phone, Calendar, CheckCircle2, MessageSquare } from 'lucide-react';

const ApplicationModal = ({ isOpen, onClose, property, landlordId }) => {
    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        phone: '',
        move_in_date: '',
        message: ''
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        if (e) e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

            // Split name back for backend compatibility if needed, 
            // but usually backend will handle what we send.
            const [first_name, ...lastParts] = formData.full_name.split(' ');
            const last_name = lastParts.join(' ');

            const response = await fetch(`${API_URL}/api/applications/public`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    applicationData: {
                        first_name,
                        last_name,
                        email: formData.email,
                        phone: formData.phone,
                        move_in_date: formData.move_in_date,
                        applicant_references: formData.message, // Map message to references for now
                        property_id: property.id,
                        landlord_id: landlordId,
                        status: 'pending'
                    }
                })
            });

            if (!response.ok) throw new Error('Failed to submit application');

            setSubmitted(true);
            setTimeout(() => {
                onClose();
                setTimeout(() => {
                    setSubmitted(false);
                    setFormData({
                        full_name: '',
                        email: '',
                        phone: '',
                        move_in_date: '',
                        message: ''
                    });
                }, 500);
            }, 3000);
        } catch (err) {
            setError(err.message || 'Failed to submit application');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    const inputClasses = "w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none placeholder:text-slate-400 font-medium";
    const labelClasses = "block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 ml-1";

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Book Property</h2>
                        <p className="text-sm text-slate-500 font-medium truncate max-w-[200px]">{property?.title}</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Form Body */}
                <div className="p-6 flex-1 overflow-y-auto">
                    {submitted ? (
                        <div className="py-12 flex flex-col items-center text-center animate-in zoom-in duration-300">
                            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                                <CheckCircle2 className="h-8 w-8 text-green-600" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Application Sent!</h3>
                            <p className="text-slate-500">We'll notify the owner immediately.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {error && (
                                <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm font-bold animate-in shake duration-300">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className={labelClasses}>Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                    <input
                                        type="text"
                                        name="full_name"
                                        value={formData.full_name}
                                        onChange={handleChange}
                                        required
                                        className={inputClasses}
                                        placeholder="John Doe"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClasses}>Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            className={inputClasses}
                                            placeholder="email@example.com"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className={labelClasses}>Phone</label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                            className={inputClasses}
                                            placeholder="(555) 000-0000"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className={labelClasses}>Move-in Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                                    <input
                                        type="date"
                                        name="move_in_date"
                                        value={formData.move_in_date}
                                        onChange={handleChange}
                                        required
                                        className={inputClasses}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className={labelClasses}>Extra Message (Optional)</label>
                                <div className="relative">
                                    <MessageSquare className="absolute left-4 top-3 h-5 w-5 text-slate-400" />
                                    <textarea
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        className={`${inputClasses} h-24 pt-3 resize-none`}
                                        placeholder="Any questions or special requests?"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full py-4 bg-primary-gradient text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-green-900/20 disabled:opacity-70"
                            >
                                {submitting ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <Send className="h-4 w-4" />
                                        Send Application
                                    </>
                                )}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ApplicationModal;
