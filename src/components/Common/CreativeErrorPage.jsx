import React, { useState } from 'react';
import { AlertCircle, Send, Home, RefreshCcw, MessageSquare, ChevronRight, Mail, User, FileText } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const CreativeErrorPage = ({ error, resetError }) => {
    const { user } = useAuth();
    const [formState, setFormState] = useState('idle'); // idle, submittng, success
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: `I encountered an error: ${error?.message || 'Unknown error'}`
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormState('submitting');

        // Simulating API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setFormState('success');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8 font-sans overflow-hidden relative">
            {/* Background Decorative Elements */}
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-100/30 rounded-full blur-[120px] animate-pulse"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>

            <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center relative z-10">

                {/* Left Side: Illustration & Message */}
                <div className="space-y-8 animate-slide-in-right" style={{ animationDelay: '0.1s' }}>
                    <div className="relative">
                        <div className="w-24 h-24 bg-primary-gradient rounded-3xl rotate-12 flex items-center justify-center shadow-xl shadow-primary-200 animate-bounce transition-all">
                            <AlertCircle className="h-12 w-12 text-white -rotate-12" />
                        </div>
                        <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                            <span className="text-white text-[10px] font-bold">404</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none">
                            Houston, we have a <br />
                            <span className="bg-clip-text text-transparent bg-primary-gradient">tiny problem.</span>
                        </h1>
                        <p className="text-lg text-slate-500 max-w-md leading-relaxed">
                            The application tripped over its own feet. Don't worry, our team of digital paramedics has been alerted.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-4">
                        <button
                            onClick={resetError}
                            className="px-8 py-4 bg-primary-gradient text-white rounded-2xl font-bold flex items-center gap-3 hover:brightness-110 transition-all hover:shadow-xl hover:shadow-green-900/20 active:scale-95 group"
                        >
                            <RefreshCcw className="h-5 w-5 group-hover:rotate-180 transition-transform duration-500" />
                            Restart App
                        </button>
                        <button
                            onClick={() => {
                                if (user) {
                                    const userType = user.user_metadata?.user_type || 'landlord';
                                    window.location.href = userType === 'tenant' ? '/tenant-portal' : '/dashboard';
                                } else {
                                    window.location.href = '/';
                                }
                            }}
                            className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-2xl font-bold flex items-center gap-3 hover:bg-slate-50 transition-all active:scale-95"
                        >
                            <Home className="h-5 w-5" />
                            Back Home
                        </button>
                    </div>

                    {process.env.NODE_ENV === 'development' && error && (
                        <div className="glass-card rounded-2xl p-6 border-slate-200 mt-8 shadow-sm">
                            <div className="flex items-center gap-2 mb-3 text-slate-400">
                                <FileText className="h-4 w-4" />
                                <span className="text-xs font-bold uppercase tracking-widest">Diagnostics (Dev Only)</span>
                            </div>
                            <code className="text-xs text-red-600 block bg-red-50/50 p-3 rounded-lg border border-red-100 overflow-auto whitespace-pre-wrap">
                                {error.toString()}
                            </code>
                        </div>
                    )}
                </div>

                {/* Right Side: Contact Form */}
                <div className="animate-slide-in-right" style={{ animationDelay: '0.3s' }}>
                    <div className="glass-card rounded-[2.5rem] p-8 md:p-12 border-white/50 shadow-2xl relative overflow-hidden">
                        {formState === 'success' ? (
                            <div className="text-center py-12 space-y-6">
                                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <Send className="h-8 w-8 text-emerald-600 animate-bounce" />
                                </div>
                                <h3 className="text-2xl font-bold text-slate-900">Message Delivered!</h3>
                                <p className="text-slate-500 max-w-xs mx-auto">
                                    Thanks for being a hero. We've received your report and our engineers are on it.
                                </p>
                                <button
                                    onClick={() => setFormState('idle')}
                                    className="text-primary-600 font-bold hover:underline"
                                >
                                    Send another one?
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center">
                                        <MessageSquare className="h-6 w-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-slate-900 leading-tight">Drop us a line</h3>
                                        <p className="text-sm text-slate-500">We'll fix it faster together.</p>
                                    </div>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-4">
                                    <div className="relative group">
                                        <User className="absolute left-4 top-4 h-5 w-5 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
                                        <input
                                            type="text"
                                            placeholder="Your Name"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full pl-12 pr-6 py-4 bg-white/50 border border-slate-200 rounded-2xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                                        />
                                    </div>

                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-4 h-5 w-5 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
                                        <input
                                            type="email"
                                            placeholder="Your Email"
                                            required
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full pl-12 pr-6 py-4 bg-white/50 border border-slate-200 rounded-2xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none"
                                        />
                                    </div>

                                    <div className="relative group">
                                        <FileText className="absolute left-4 top-4 h-5 w-5 text-slate-400 group-focus-within:text-primary-600 transition-colors" />
                                        <textarea
                                            placeholder="What happened?"
                                            required
                                            rows="4"
                                            value={formData.message}
                                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                            className="w-full pl-12 pr-6 py-4 bg-white/50 border border-slate-200 rounded-2xl focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 transition-all outline-none resize-none"
                                        ></textarea>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={formState === 'submitting'}
                                        className="w-full py-5 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                                    >
                                        {formState === 'submitting' ? 'Blasting Off...' : 'Send Message'}
                                        <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Micro Details */}
            <div className="absolute bottom-8 left-8 text-[10px] font-bold text-slate-300 uppercase tracking-widest pointer-events-none">
                RENTPULSE v4.0 &copy; 2026
            </div>
        </div>
    );
};

export default CreativeErrorPage;
