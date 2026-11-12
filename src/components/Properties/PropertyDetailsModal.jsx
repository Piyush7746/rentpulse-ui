import React from 'react';
import { X, MapPin, Building, Calendar, Check, DollarSign } from 'lucide-react';
import PropertyPlaceholder from '../Common/PropertyPlaceholder';

const ProjectDetailGallery = ({ images, title }) => {
    const [activeIndex, setActiveIndex] = React.useState(0);

    // Reset gallery index when a different set of images is shown
    React.useEffect(() => {
        setActiveIndex(0);
    }, [images]);

    const safeIndex = images.length > 0 ? Math.min(activeIndex, images.length - 1) : 0;

    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex-1 relative overflow-hidden bg-slate-900 flex items-center justify-center">
                <img
                    src={images[safeIndex].url}
                    alt={title}
                    className="max-w-full max-h-full object-contain transition-all duration-300"
                />
            </div>
            {images.length > 1 && (
                <div className="flex gap-2 p-4 bg-white border-t border-gray-100 overflow-x-auto">
                    {images.map((img, idx) => (
                        <button
                            key={idx}
                            onClick={() => setActiveIndex(idx)}
                            className={`relative h-16 w-16 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${safeIndex === idx ? 'border-primary-500 ring-2 ring-primary-500/20' : 'border-transparent opacity-60 hover:opacity-100'
                                }`}
                        >
                            <img src={img.url} alt="" className="w-full h-full object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

const PropertyDetailsModal = ({ isOpen, onClose, property, onBookNow }) => {
    if (!isOpen || !property) return null;

    // Parse safety/utilities/facilities if stored as JSON string/object
    let facilities = [];
    let utilities = property.utilities || {};
    let safetyFeatures = property.safety_features || {};

    try {
        if (typeof property.facilities === 'string') facilities = JSON.parse(property.facilities);
        else if (Array.isArray(property.facilities)) facilities = property.facilities;

        if (typeof property.utilities === 'string') utilities = JSON.parse(property.utilities);

        if (typeof property.safety_features === 'string') safetyFeatures = JSON.parse(property.safety_features);
    } catch (e) {
        console.error('Error parsing property details:', e);
    }

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            {/* Backdrop */}
            <div
                className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0"
                onClick={onClose}
            >
                <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true"></div>

                {/* Modal Panel */}
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                <div
                    className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full"
                    onClick={e => e.stopPropagation()}
                >
                    <div className="absolute top-4 right-4 z-10">
                        <button
                            onClick={onClose}
                            className="bg-white/80 backdrop-blur rounded-full p-2 text-gray-400 hover:text-gray-500 hover:bg-white transition-all shadow-sm"
                        >
                            <X className="h-6 w-6" />
                        </button>
                    </div>

                    <div className="flex flex-col md:flex-row h-full">
                        {/* Image Section */}
                        <div className="w-full md:w-1/2 flex flex-col bg-gray-50">
                            <div className="flex-1 relative min-h-[300px] md:min-h-[500px]">
                                {property.images && property.images.length > 0 ? (
                                    <ProjectDetailGallery images={property.images} title={property.title} />
                                ) : property.image_url ? (
                                    <img
                                        src={property.image_url}
                                        alt={property.title}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <PropertyPlaceholder />
                                )}
                                <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg text-sm font-bold text-gray-900 shadow-sm z-10">
                                    {property.type || 'Apartment'}
                                </div>
                            </div>
                        </div>

                        {/* Content Section */}
                        <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col max-h-[90vh] overflow-y-auto">
                            <div className="mb-6">
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">{property.title}</h2>
                                <div className="flex items-center text-gray-500 mb-4">
                                    <MapPin className="h-4 w-4 mr-1 text-primary-500" />
                                    {(property.street_address || property.address) ? `${property.street_address || property.address}, ` : ''}{property.city}, {property.province}
                                </div>
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                    <div className="text-2xl font-bold text-primary-600 flex items-center">
                                        ${property.rent?.toLocaleString()}
                                        <span className="text-sm text-gray-400 font-normal ml-1">/mo</span>
                                    </div>
                                    <div className="flex gap-4 text-gray-600 text-sm">
                                        <div className="flex items-center gap-1">
                                            <Building className="h-4 w-4" />
                                            <span className="font-semibold">{property.bedrooms}</span> Bed
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="h-4 w-4 flex items-center justify-center font-bold border border-gray-400 rounded-sm text-[10px]">B</div>
                                            <span className="font-semibold">{property.bathrooms}</span> Bath
                                        </div>
                                        {property.sq_ft && (
                                            <div className="flex items-center gap-1">
                                                <div className="h-4 w-4 flex items-center justify-center font-bold border border-gray-400 rounded-sm text-[10px]">S</div>
                                                <span className="font-semibold">{property.sq_ft}</span> sqft
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6 flex-grow">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-3">Description</h3>
                                    <p className="text-gray-600 leading-relaxed text-sm">
                                        {property.description || 'No description available for this property.'}
                                    </p>

                                    {/* Additional Details Grid */}
                                    <div className="grid grid-cols-2 gap-4 mt-6">
                                        {property.year_built && (
                                            <div className="p-3 bg-gray-50 rounded-lg">
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">Year Built</div>
                                                <div className="font-bold text-gray-900">{property.year_built}</div>
                                            </div>
                                        )}
                                        {property.property_structure && (
                                            <div className="p-3 bg-gray-50 rounded-lg">
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">Structure</div>
                                                <div className="font-bold text-gray-900 capitalize">{property.property_structure}</div>
                                            </div>
                                        )}
                                        {property.furnishing_status && (
                                            <div className="p-3 bg-gray-50 rounded-lg">
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">Furnishing</div>
                                                <div className="font-bold text-gray-900 capitalize">{property.furnishing_status}</div>
                                            </div>
                                        )}
                                        {property.parking_type && (
                                            <div className="p-3 bg-gray-50 rounded-lg">
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">Parking</div>
                                                <div className="font-bold text-gray-900 capitalize">{property.parking_type}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {Object.keys(utilities).length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 mb-3">Utilities Included</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            {Object.entries(utilities).map(([key, value]) => {
                                                const getLabel = (v) => {
                                                    if (v === 'included') return { text: 'Included', color: 'bg-green-100 text-green-700' };
                                                    if (v === 'landlord') return { text: 'Landlord', color: 'bg-green-100 text-green-700' };
                                                    if (v === 'tenant') return { text: 'Tenant', color: 'bg-amber-100 text-amber-700' };
                                                    return { text: 'Unknown', color: 'bg-gray-100 text-gray-400' };
                                                };
                                                const status = getLabel(value);
                                                return (
                                                    <div key={key} className="flex items-center justify-between text-sm p-3 bg-gray-50 rounded-lg border border-gray-100">
                                                        <span className="capitalize text-gray-700 font-medium">{key}</span>
                                                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${status.color}`}>
                                                            {status.text}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {facilities.length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 mb-3">Amenities & Facilities</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            {facilities.map((facility, index) => (
                                                <div key={index} className="flex items-center text-sm text-gray-600">
                                                    <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                                                    {facility}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {Object.keys(safetyFeatures).length > 0 && (
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 mb-3">Safety Features</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="flex items-center text-sm text-gray-600">
                                                <div className={`w-4 h-4 mr-2 flex items-center justify-center rounded ${safetyFeatures.smoke_alarm ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                                    <Check className="h-3 w-3" />
                                                </div>
                                                Smoke Alarm
                                            </div>
                                            <div className="flex items-center text-sm text-gray-600">
                                                <div className={`w-4 h-4 mr-2 flex items-center justify-center rounded ${safetyFeatures.co_detector ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                                    <Check className="h-3 w-3" />
                                                </div>
                                                CO Detector
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="mt-8 pt-6 border-t border-gray-100">
                                <button
                                    onClick={() => {
                                        if (property.is_available) {
                                            onClose();
                                            onBookNow(property);
                                        }
                                    }}
                                    disabled={!property.is_available}
                                    className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-lg transition-all ${property.is_available
                                            ? 'bg-primary-gradient text-white hover:brightness-110 shadow-lg shadow-green-900/20 active:scale-95 cursor-pointer'
                                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        }`}
                                >
                                    {property.is_available ? 'Book Now' : 'Not Available'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default PropertyDetailsModal;
