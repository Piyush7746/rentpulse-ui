import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building, Users, Target, Shield, ArrowRight, CheckCircle, Home, Star } from 'lucide-react';
import PublicHeader from '../components/Layout/PublicHeader';
import PublicFooter from '../components/Public/PublicFooter';

const AboutPage = () => {
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const stats = [
        { label: 'Properties Managed', value: '1,200+' },
        { label: 'Happy Tenants', value: '4,500+' },
        { label: 'Cities Covered', value: '15+' },
        { label: 'Years Experience', value: '10+' }
    ];

    const values = [
        {
            icon: Shield,
            title: 'Trust & Security',
            description: 'We prioritize the safety and security of both landlords and tenants with rigorous verification processes.'
        },
        {
            icon: Target,
            title: 'Transparency',
            description: 'No hidden fees or surprises. We believe in clear, open communication at every step of the rental journey.'
        },
        {
            icon: CheckCircle,
            title: 'Efficiency',
            description: 'Our digital-first approach streamlines applications, payments, and maintenance requests.'
        }
    ];

    return (
        <div className="min-h-screen bg-white">
            <PublicHeader />

            {/* Hero Section */}
            <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden bg-gray-900">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center opacity-20"></div>
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
                        Simplifying Property <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">Management & Living</span>
                    </h1>
                    <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-10">
                        We're on a mission to transform the rental experience for everyone.
                        Making property management professional, transparent, and hassle-free.
                    </p>
                </div>
            </div>

            {/* Early Access Info */}
            <div className="py-12 bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-8 py-6 px-8 bg-green-50 rounded-3xl border border-green-100">
                        <div className="flex-1 text-center md:text-left">
                            <h3 className="text-xl font-bold text-green-900 mb-2 flex items-center justify-center md:justify-start gap-2">
                                🚀 Early Access Platform
                            </h3>
                            <p className="text-green-700 font-medium">
                                We’re currently in early access and actively improving the platform based on user feedback.
                                Join us early and help shape the future of property management.
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/auth')}
                            className="whitespace-nowrap px-6 py-3 bg-primary-gradient text-white rounded-xl font-bold hover:brightness-110 transition-all shadow-lg shadow-green-900/10"
                        >
                            Get Early Access
                        </button>
                    </div>
                </div>
            </div>

            {/* Our Story */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row items-center gap-16">
                        <div className="flex-1">
                            <div className="relative">
                                <img
                                    src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1632&q=80"
                                    alt="Our Team"
                                    className="rounded-2xl shadow-2xl"
                                />
                            </div>
                        </div>
                        <div className="flex-1">
                            <h2 className="text-4xl font-bold text-gray-900 mb-8">Simplifying Property <br />Management</h2>
                            <div className="space-y-6">
                                <p className="text-lg text-gray-600 leading-relaxed">
                                    Managing rental properties shouldn’t require spreadsheets, WhatsApp messages, and guesswork.
                                    We saw landlords struggling to track tenants, rent, maintenance, and documents across multiple tools — so we decided to simplify it.
                                </p>
                                <p className="text-lg text-gray-600 leading-relaxed">
                                    This platform was built after working closely with property owners who wanted a simple, affordable way to manage their rentals without enterprise-level complexity.
                                </p>
                            </div>
                            <div className="mt-10 flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={() => navigate('/auth')}
                                    className="px-6 py-3 bg-primary-gradient text-white rounded-xl font-semibold hover:brightness-110 transition-all shadow-lg shadow-green-900/20"
                                >
                                    Get Started Free
                                </button>
                                <button
                                    onClick={() => navigate('/contact')}
                                    className="px-6 py-3 bg-white text-gray-900 border border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                                >
                                    Contact Us
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Core Values</h2>
                        <p className="text-gray-600 max-w-2xl mx-auto">We are guided by principles that ensure the best experience for our community.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {values.map((value, index) => (
                            <div key={index} className="bg-gray-50 rounded-2xl p-8 hover:bg-white hover:shadow-xl transition-all border border-transparent hover:border-gray-100 group">
                                <div className="bg-white group-hover:bg-primary-50 w-16 h-16 rounded-xl flex items-center justify-center mb-6 transition-colors shadow-sm">
                                    <value.icon className="h-8 w-8 text-gray-900 group-hover:text-primary-600 transition-colors" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-3">{value.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{value.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 bg-gray-900 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-6">Start simplifying today</h2>
                    <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
                        Experience a professional property management platform built for direct owners and growing portfolios.
                    </p>
                    <button
                        onClick={() => navigate('/auth')}
                        className="px-8 py-4 bg-primary-gradient text-white rounded-xl font-semibold text-lg hover:brightness-110 transition-all shadow-lg shadow-green-900/20 hover:scale-105 transform duration-200"
                    >
                        Create Free Account
                    </button>
                </div>
            </section>
            <PublicFooter />
        </div>
    );
};

export default AboutPage;
