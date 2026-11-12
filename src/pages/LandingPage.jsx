import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Home, Search, MapPin, Building, DollarSign, ArrowRight, User, Star, Shield, Zap, Eye } from 'lucide-react'
import ApplicationModal from '../components/Applications/ApplicationModal'
import PropertyDetailsModal from '../components/Properties/PropertyDetailsModal'
import PublicHeader from '../components/Layout/PublicHeader'
import PropertyPlaceholder from '../components/Common/PropertyPlaceholder'

const LandingPage = () => {
    const navigate = useNavigate()
    const [properties, setProperties] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedProperty, setSelectedProperty] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [viewProperty, setViewProperty] = useState(null)
    const [isViewModalOpen, setIsViewModalOpen] = useState(false)

    const handleBookNow = (property) => {
        setIsViewModalOpen(false) // Close details modal if open
        setSelectedProperty(property)
        setIsModalOpen(true)
    }

    // Fetch public properties
    useEffect(() => {
        // Handle password reset redirection
        if (window.location.hash.includes('type=recovery')) {
            navigate('/auth' + window.location.hash)
            return
        }
        fetchPublicProperties({ limit: 3 })
    }, [])

    const fetchPublicProperties = async (params = {}) => {
        setLoading(true)
        try {
            const queryParams = new URLSearchParams(params).toString()
            const response = await fetch(`${import.meta.env.VITE_API_URL}/api/properties/public?${queryParams}`)
            const data = await response.json()
            setProperties(data)
        } catch (error) {
            console.error('Error fetching public properties:', error)
        } finally {
            setLoading(false)
        }
    }



    return (
        <div className="min-h-screen bg-white">
            {/* Navigation */}
            {/* Navigation */}
            <PublicHeader />

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col lg:flex-row items-center gap-12">
                        <div className="flex-1 text-center lg:text-left">
                            <h1 className="text-5xl lg:text-7xl font-bold text-gray-900 leading-tight mb-6">
                                Find A House <br />
                                <span className="text-primary-600">That Suits You</span>
                            </h1>
                            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto lg:mx-0">
                                Want to find a home? We are ready to help you find one that suits your lifestyle and needs. Experience seamless property management and discovery.
                            </p>
                            <div className="flex flex-wrap justify-center lg:justify-start gap-4 mb-12">
                                <button
                                    onClick={() => navigate('/auth')}
                                    className="px-8 py-4 bg-primary-gradient text-white font-bold rounded-xl hover:brightness-110 transition-all shadow-lg shadow-green-900/20 active:scale-95 flex items-center gap-2"
                                >
                                    Get Started Now <ArrowRight className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="flex flex-col gap-2 mt-8 py-4 px-6 bg-green-50 rounded-2xl border border-green-100 max-w-lg">
                                <p className="text-sm font-bold text-green-800">🚀 Early Access</p>
                                <p className="text-sm text-green-700 leading-relaxed font-medium">
                                    We’re currently in early access and actively improving the platform based on user feedback.
                                    Join us early and help shape the future of property management.
                                </p>
                            </div>
                        </div>

                        <div className="flex-1 relative">
                            <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl">
                                <img
                                    src="https://images.unsplash.com/photo-1570129477492-45c003edd2be?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80"
                                    alt="Modern House"
                                    className="w-full h-[500px] object-cover"
                                />
                            </div>
                            {/* Decorative element */}
                            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary-100 rounded-full blur-3xl -z-10"></div>
                            <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-green-100/50 rounded-full blur-3xl -z-10"></div>
                        </div>
                    </div>

                </div>
            </section>

            {/* Latest Properties */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <div className="h-1.5 w-12 bg-primary-600 mb-4"></div>
                            <p className="text-sm font-bold text-primary-600 uppercase tracking-widest mb-2">New Listings</p>
                            <h2 className="text-4xl font-bold text-gray-900">Latest Properties</h2>
                        </div>
                        <button
                            onClick={() => navigate('/properties')}
                            className="hidden md:flex items-center gap-2 text-primary-600 font-bold hover:gap-3 transition-all"
                        >
                            Explore All <ArrowRight className="h-5 w-5" />
                        </button>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="animate-pulse bg-white rounded-3xl h-[400px] shadow-sm"></div>
                            ))}
                        </div>
                    ) : properties.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {properties.map((prop) => (
                                <div key={prop.id} className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100">
                                    <div className="relative h-64 overflow-hidden">
                                        {prop.images && prop.images.length > 0 ? (
                                            <img
                                                src={prop.images[0].url}
                                                alt={prop.title}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : prop.image_url ? (
                                            <img
                                                src={prop.image_url}
                                                alt={prop.title}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        ) : (
                                            <PropertyPlaceholder />
                                        )}
                                        <div className="absolute top-4 right-4 flex gap-2">
                                            <button
                                                onClick={() => {
                                                    setViewProperty(prop);
                                                    setIsViewModalOpen(true);
                                                }}
                                                className="bg-white/90 backdrop-blur p-2 rounded-full text-gray-700 hover:text-primary-600 hover:bg-white transition-all shadow-sm"
                                                title="View Details"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </button>
                                        </div>
                                        {prop.rental_strategy && (
                                            <div className="absolute top-4 left-4">
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full 
                                                    active shadow-sm backdrop-blur-md
                                                    ${prop.rental_strategy === 'room_wise'
                                                        ? 'bg-purple-100/90 text-purple-800'
                                                        : 'bg-green-100/90 text-green-800'}`}>
                                                    {prop.rental_strategy === 'room_wise' ? 'Room Wise' : 'Whole Unit'}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-6">
                                        <div className="flex items-center gap-1 text-gray-500 text-sm mb-2">
                                            <MapPin className="h-4 w-4 text-primary-500" />
                                            {prop.city}, {prop.province}
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900 mb-4 h-14 line-clamp-2">{prop.title || prop.address}</h3>

                                        <div className="flex items-center justify-between py-4 border-t border-gray-100 mt-auto">
                                            <div className="flex gap-4">
                                                <div className="text-sm text-gray-500">
                                                    <span className="font-bold text-gray-900">{prop.bedrooms}</span> Bed
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    <span className="font-bold text-gray-900">{prop.bathrooms}</span> Bath
                                                </div>
                                            </div>
                                            <div className="text-xl font-bold bg-clip-text text-transparent bg-primary-gradient">
                                                ${prop.rent?.toLocaleString()}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => prop.is_available && handleBookNow(prop)}
                                            disabled={!prop.is_available}
                                            className={`w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${prop.is_available
                                                ? 'bg-primary-gradient text-white hover:brightness-110 shadow-lg shadow-green-900/20 hover:shadow-green-900/30 active:scale-95 cursor-pointer'
                                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                }`}
                                        >
                                            {prop.is_available ? 'Book Now' : 'Not Available'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                            <Home className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No properties found</h3>
                            <p className="text-gray-500 max-w-md mx-auto mb-6">
                                We couldn't find any properties matching your search. If you are a landlord, make sure you have enabled <strong>"List Property Publicly"</strong> in your property settings.
                            </p>
                            <button
                                onClick={() => navigate('/properties')}
                                className="px-6 py-2.5 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-all"
                            >
                                View All Available Listings
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* Quote Section */}
            <section className="bg-black text-white py-24 overflow-hidden relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12 relative z-10">
                        <div className="bg-white/5 backdrop-blur-sm p-8 rounded-3xl border border-white/10 hover:border-primary-500/50 transition-all group">
                            <span className="text-6xl text-primary-500/30 font-serif block mb-4 group-hover:text-primary-500 transition-all">"</span>
                            <p className="text-xl text-gray-300 font-medium leading-relaxed italic">
                                Managing rental properties shouldn’t require spreadsheets, WhatsApp messages, and guesswork. We saw landlords struggling to track tenants, rent, maintenance, and documents across multiple tools — so we decided to simplify it.
                            </p>
                        </div>
                        <div className="bg-white/5 backdrop-blur-sm p-8 rounded-3xl border border-white/10 hover:border-primary-500/50 transition-all group">
                            <span className="text-6xl text-primary-500/30 font-serif block mb-4 group-hover:text-primary-500 transition-all">"</span>
                            <p className="text-xl text-gray-300 font-medium leading-relaxed italic">
                                This platform was built after working closely with property owners who wanted a simple, affordable way to manage their rentals without enterprise-level complexity.
                            </p>
                        </div>
                    </div>

                    {/* Partner logos */}
                    <div className="mt-24 flex flex-wrap justify-center gap-12 md:gap-24 opacity-30 grayscale invert">
                        <div className="h-12 flex items-center gap-2">
                            <Zap className="h-8 w-8" /> <span className="text-2xl font-bold">EQUINIX</span>
                        </div>
                        <div className="h-12 flex items-center gap-2">
                            <Building className="h-8 w-8" /> <span className="text-2xl font-bold">DIGITAL REALTY</span>
                        </div>
                        <div className="h-12 flex items-center gap-2">
                            <Zap className="h-8 w-8" /> <span className="text-2xl font-bold">EQUINIX</span>
                        </div>
                    </div>
                </div>
                {/* Background glow */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-900/20 blur-[120px] rounded-full -mr-64 -mt-64"></div>
            </section>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-100 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-8">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 bg-primary-600 rounded-lg flex items-center justify-center shadow-lg shadow-green-900/20">
                                <Home className="h-4 w-4 text-white" />
                            </div>
                            <span className="text-xl font-bold bg-clip-text text-transparent bg-primary-gradient">RentPulse</span>
                        </div>
                        <p className="text-gray-500 text-sm">
                            © 2026 RentPulse. All rights reserved. Professional Property Management Simplified.
                        </p>
                        <div className="flex gap-6 text-sm text-gray-500">
                            <Link to="/terms" className="hover:text-primary-600 transition-colors">Terms & Conditions</Link>
                            <Link to="/privacy" className="hover:text-primary-600 transition-colors">Privacy Policy</Link>
                        </div>
                        <div className="flex gap-6">
                            <Shield className="h-5 w-5 text-gray-400 hover:text-primary-600 cursor-pointer transition-colors" />
                            <Zap className="h-5 w-5 text-gray-400 hover:text-primary-600 cursor-pointer transition-colors" />
                        </div>
                    </div>
                </div>
            </footer>

            {/* Application Modal */}
            <ApplicationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                property={selectedProperty}
                landlordId={selectedProperty?.owner_id}
            />

            <PropertyDetailsModal
                isOpen={isViewModalOpen}
                onClose={() => setIsViewModalOpen(false)}
                property={viewProperty}
                onBookNow={(property) => handleBookNow(property)}
            />
        </div>
    )
}

export default LandingPage
