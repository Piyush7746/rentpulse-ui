import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Building, DollarSign, Filter, X, ArrowUpRight, Eye } from 'lucide-react';
import PublicHeader from '../components/Layout/PublicHeader';
import PublicFooter from '../components/Public/PublicFooter';
import ApplicationModal from '../components/Applications/ApplicationModal';
import PropertyDetailsModal from '../components/Properties/PropertyDetailsModal';
import CitySearch from '../components/Common/CitySearch';
import PropertyPlaceholder from '../components/Common/PropertyPlaceholder';

const PropertiesPage = () => {
    const navigate = useNavigate();
    const [properties, setProperties] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    // Filter States
    const [location, setLocation] = useState('');
    const [propertyType, setPropertyType] = useState('');
    const [budget, setBudget] = useState('');

    // Modal States
    const [selectedProperty, setSelectedProperty] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewProperty, setViewProperty] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
        fetchProperties();
    }, []);

    const fetchProperties = async (filters = {}) => {
        setLoading(true);
        try {
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
            const params = new URLSearchParams({
                limit: 50
            });

            // Use passed filters or current state
            const activeLocation = filters.hasOwnProperty('city') ? filters.city : location;
            const activeType = filters.hasOwnProperty('type') ? filters.type : propertyType;
            const activeBudget = filters.hasOwnProperty('budget') ? filters.budget : budget;

            if (activeLocation) params.append('city', activeLocation);
            if (activeType) params.append('type', activeType);
            if (activeBudget) params.append('budget', activeBudget);

            const response = await fetch(`${API_URL}/api/properties/public?${params}`);
            if (!response.ok) throw new Error('Failed to fetch properties');
            const data = await response.json();
            setProperties(data);
        } catch (error) {
            console.error('Error fetching properties:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = () => {
        fetchProperties();
    };

    const handleBookNow = (property) => {
        setSelectedProperty(property);
        setIsModalOpen(true);
    };

    const clearFilters = () => {
        setLocation('');
        setPropertyType('');
        setBudget('');
        fetchProperties({ city: '', type: '', budget: '' });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <PublicHeader />

            {/* Header/Title Section */}
            <div className="bg-gray-900 pt-32 pb-16 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-3xl md:text-5xl font-bold mb-4">Available Properties</h1>
                    <p className="text-gray-400 text-lg">Browse our curated list of premium rental properties.</p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="flex flex-col lg:flex-row gap-8">

                    {/* Filters Sidebar (Desktop) */}
                    <div className="hidden lg:block w-72 flex-shrink-0">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 sticky top-24">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                                    <Filter className="h-5 w-5" /> Filters
                                </h3>
                                {(location || propertyType || budget) && (
                                    <button
                                        onClick={clearFilters}
                                        className="text-sm text-red-600 hover:text-red-700 font-medium"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                                    <div className="relative">
                                        <CitySearch
                                            value={location}
                                            onChange={setLocation}
                                            placeholder="City or Neighborhood"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Property Type</label>
                                    <select
                                        value={propertyType}
                                        onChange={(e) => setPropertyType(e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    >
                                        <option value="">Any Type</option>
                                        <option value="Apartment">Apartment</option>
                                        <option value="House">House</option>
                                        <option value="Condo">Condo</option>
                                        <option value="Townhouse">Townhouse</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Budget Range</label>
                                    <select
                                        value={budget}
                                        onChange={(e) => setBudget(e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                    >
                                        <option value="">Any Price</option>
                                        <option value="0-500">$0 - $500</option>
                                        <option value="500-1000">$500 - $1,000</option>
                                        <option value="1000-2000">$1,000 - $2,000</option>
                                        <option value="2000-5000">$2,000 - $5,000</option>
                                        <option value="5000+">$5,000+</option>
                                    </select>
                                </div>

                                <button
                                    onClick={handleSearch}
                                    className="w-full flex items-center justify-center gap-2 py-3 bg-primary-gradient text-white rounded-xl font-bold shadow-lg shadow-green-900/20 hover:shadow-green-900/40 hover:brightness-110 transition-all active:scale-95"
                                >
                                    <Search className="h-5 w-5" />
                                    Search Properties
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Mobile Filter Toggle */}
                    <div className="lg:hidden mb-6">
                        <button
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 rounded-xl font-semibold text-gray-700 shadow-sm"
                        >
                            <Filter className="h-5 w-5" />
                            {isFilterOpen ? 'Hide Filters' : 'Show Filters'}
                        </button>

                        {isFilterOpen && (
                            <div className="mt-4 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                                {/* Mobile Filter Content - Same as desktop but simple layout */}
                                <div className="space-y-4">
                                    <CitySearch
                                        value={location}
                                        onChange={setLocation}
                                        placeholder="Location"
                                    />
                                    <select
                                        value={propertyType}
                                        onChange={(e) => setPropertyType(e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                                    >
                                        <option value="">Property Type</option>
                                        <option value="Apartment">Apartment</option>
                                        <option value="House">House</option>
                                    </select>
                                    <select
                                        value={budget}
                                        onChange={(e) => setBudget(e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                                    >
                                        <option value="">Any Budget</option>
                                        <option value="0-1000">Under $1,000</option>
                                        <option value="1000-2000">$1,000 - $2,000</option>
                                        <option value="2000+">$2,000+</option>
                                    </select>
                                    <button
                                        onClick={() => {
                                            handleSearch();
                                            setIsFilterOpen(false);
                                        }}
                                        className="w-full flex items-center justify-center gap-2 py-3 bg-primary-gradient text-white rounded-xl font-bold shadow-lg shadow-green-900/20 active:scale-95"
                                    >
                                        <Search className="h-5 w-5" />
                                        Apply Filters
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Property Grid */}
                    <div className="flex-1">
                        {loading ? (
                            <div className="grid md:grid-cols-2 gap-6">
                                {[1, 2, 3, 4].map(i => (
                                    <div key={i} className="bg-white rounded-2xl h-[400px] animate-pulse">
                                        <div className="h-64 bg-gray-200 rounded-t-2xl"></div>
                                        <div className="p-6 space-y-3">
                                            <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : properties.length > 0 ? (
                            <div className="grid md:grid-cols-2 gap-6">
                                {properties.map((property) => (
                                    <div key={property.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group">
                                        <div className="relative h-64 overflow-hidden">
                                            {property.images && property.images.length > 0 ? (
                                                <img
                                                    src={property.images[0].url}
                                                    alt={property.title}
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                />
                                            ) : property.image_url ? (
                                                <img
                                                    src={property.image_url}
                                                    alt={property.title}
                                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                                />
                                            ) : (
                                                <PropertyPlaceholder />
                                            )}
                                            <div className="absolute top-4 right-4 flex gap-2">
                                                <button
                                                    onClick={() => {
                                                        setViewProperty(property);
                                                        setIsViewModalOpen(true);
                                                    }}
                                                    className="bg-white/90 backdrop-blur p-2 rounded-full text-gray-700 hover:text-primary-600 hover:bg-white transition-all shadow-sm"
                                                    title="View Details"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </button>
                                                <div className="bg-white/90 backdrop-blur px-3 py-1.5 rounded-full text-xs font-bold text-gray-900 shadow-sm flex items-center">
                                                    {property.type || 'Apartment'}
                                                </div>
                                            </div>
                                            {property.rental_strategy && (
                                                <div className="absolute top-4 left-4">
                                                    <span className={`px-3 py-1 text-xs font-bold rounded-full 
                                                        active shadow-sm backdrop-blur-md
                                                        ${property.rental_strategy === 'room_wise'
                                                            ? 'bg-purple-100/90 text-purple-800'
                                                            : 'bg-green-100/90 text-green-800'}`}>
                                                        {property.rental_strategy === 'room_wise' ? 'Room Wise' : 'Whole Unit'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-6">
                                            <div className="flex items-start justify-between mb-4">
                                                <div>
                                                    <h3 className="text-xl font-bold text-gray-900 mb-1">{property.title}</h3>
                                                    <div className="flex items-center text-gray-500 text-sm">
                                                        <MapPin className="h-4 w-4 mr-1 text-primary-500" />
                                                        {property.city}, {property.province}
                                                    </div>
                                                </div>
                                                <div className="text-xl font-bold text-primary-600">
                                                    ${property.rent?.toLocaleString()}
                                                    <span className="text-sm text-gray-400 font-normal">/mo</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4 py-4 border-t border-gray-100">
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <Building className="h-4 w-4" />
                                                    <span className="font-semibold">{property.bedrooms}</span> Bed
                                                </div>
                                                <div className="flex items-center gap-2 text-sm text-gray-600">
                                                    <div className="h-4 w-4 bg-gray-200 rounded-full"></div> {/* Placeholder for bath icon */}
                                                    <span className="font-semibold">{property.bathrooms}</span> Bath
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => handleBookNow(property)}
                                                className="w-full mt-2 flex items-center justify-center gap-2 py-3 bg-primary-gradient text-white rounded-xl font-semibold hover:brightness-110 transition-all shadow-lg shadow-green-900/20 active:scale-95"
                                            >
                                                Book Now
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-200">
                                <Building className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                                <h3 className="text-xl font-bold text-gray-900 mb-2">No properties found</h3>
                                <p className="text-gray-500 mb-6">Try adjusting your filters to find what you're looking for.</p>
                                <button
                                    onClick={clearFilters}
                                    className="text-primary-600 font-semibold hover:underline"
                                >
                                    Clear all filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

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
            <PublicFooter />
        </div>
    );
};

export default PropertiesPage;
