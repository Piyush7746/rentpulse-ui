import React, { useState, useEffect } from 'react';
import {
    X, Home, MapPin, DollarSign, Bed, Bath, Maximize2, Calendar,
    Building2, Eye, EyeOff, CheckCircle2, XCircle, ShieldCheck,
    Zap, Wifi, Flame, Droplets, Trash2, Edit, User, Mail, Phone,
    Layers, Sparkles, AlertCircle, Copy, Check, ChevronLeft, ChevronRight
} from 'lucide-react';
import Modal from '../Common/Modal';

const PropertyDetailModal = ({
    isOpen,
    onClose,
    property,
    onEdit,
    onViewMultiUnit,
    isReadOnly
}) => {
    const [copied, setCopied] = useState(false);
    const [activeImageIndex, setActiveImageIndex] = useState(0);

    // Reset active image index whenever a different property is loaded or modal is opened
    useEffect(() => {
        setActiveImageIndex(0);
    }, [property?.id, property?.title, isOpen]);

    if (!property) return null;

    const isMultiUnit =
        property.property_structure === 'multi-unit' ||
        property.type === 'apartment_building' ||
        property.type === 'multi_family';

    // Parse utilities & safety features safely
    let utilities = {};
    let safetyFeatures = {};
    try {
        if (typeof property.utilities === 'string') {
            utilities = JSON.parse(property.utilities);
        } else if (typeof property.utilities === 'object' && property.utilities !== null) {
            utilities = property.utilities;
        }

        if (typeof property.safety_features === 'string') {
            safetyFeatures = JSON.parse(property.safety_features);
        } else if (typeof property.safety_features === 'object' && property.safety_features !== null) {
            safetyFeatures = property.safety_features;
        }
    } catch (e) {
        console.error('Error parsing property JSON fields:', e);
    }

    // Images parsing
    let images = [];
    if (Array.isArray(property.images)) {
        images = property.images;
    } else if (typeof property.images === 'string') {
        try {
            images = JSON.parse(property.images);
        } catch {
            images = [];
        }
    }
    if (images.length === 0 && property.image_url) {
        images = [{ url: property.image_url }];
    }

    // Safety clamp: ensure activeImageIndex is always within bounds
    const safeImageIndex = images.length > 0 ? Math.min(activeImageIndex, images.length - 1) : 0;

    const fullAddress = [
        property.apartment_number ? `Unit ${property.apartment_number}` : null,
        property.street_address || property.address,
        property.city,
        property.province,
        property.postal_code
    ].filter(Boolean).join(', ');

    const copyAddress = () => {
        if (fullAddress) {
            navigator.clipboard.writeText(fullAddress);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            maxWidth="max-w-3xl"
            title={
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex-shrink-0">
                        {isMultiUnit ? <Building2 className="h-5 w-5" /> : <Home className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                            {property.title || 'Property Details'}
                        </h3>
                        <p className="text-xs text-gray-500 capitalize">
                            {property.type ? property.type.replace(/_/g, ' ') : 'Residential'}
                            {property.property_structure ? ` • ${property.property_structure}` : ''}
                        </p>
                    </div>
                </div>
            }
            footer={
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                        {isMultiUnit && onViewMultiUnit && (
                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onViewMultiUnit(property);
                                }}
                                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-xl transition-all"
                            >
                                <Building2 className="h-4 w-4" />
                                <span>View Complex / Units</span>
                            </button>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
                        >
                            Close
                        </button>
                        {!isReadOnly && onEdit && (
                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onEdit(property);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-primary-gradient hover:brightness-110 shadow-md shadow-green-900/10 rounded-xl transition-all"
                            >
                                <Edit className="h-4 w-4" />
                                <span>Edit Property</span>
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <div className="space-y-6">
                {/* Images Gallery */}
                {images.length > 0 && (
                    <div className="space-y-2">
                        <div className="relative h-64 sm:h-80 w-full rounded-2xl overflow-hidden bg-slate-900 shadow-inner">
                            <img
                                src={images[safeImageIndex]?.url || images[safeImageIndex]}
                                alt={property.title}
                                className="w-full h-full object-cover transition-all duration-300"
                            />
                            <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-white">
                                {safeImageIndex + 1} / {images.length}
                            </div>
                            {/* Navigation arrows */}
                            {images.length > 1 && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => setActiveImageIndex(safeImageIndex === 0 ? images.length - 1 : safeImageIndex - 1)}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white rounded-full p-1.5 transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setActiveImageIndex(safeImageIndex === images.length - 1 ? 0 : safeImageIndex + 1)}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 backdrop-blur-sm text-white rounded-full p-1.5 transition-all opacity-0 group-hover:opacity-100"
                                    >
                                        <ChevronRight className="h-5 w-5" />
                                    </button>
                                </>
                            )}
                        </div>

                        {images.length > 1 && (
                            <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
                                {images.map((img, idx) => {
                                    const url = img?.url || img;
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setActiveImageIndex(idx)}
                                            className={`relative h-16 w-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition-all ${
                                                safeImageIndex === idx
                                                    ? 'border-primary-500 ring-2 ring-primary-500/20'
                                                    : 'border-transparent opacity-60 hover:opacity-100'
                                            }`}
                                        >
                                            <img src={url} alt="" className="w-full h-full object-cover" />
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* Status Badges & Quick Highlights */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        property.is_available
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                    }`}>
                        {property.is_available ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                        {property.is_available ? 'Available' : 'Occupied / Unavailable'}
                    </span>

                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        property.is_public
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-700'
                    }`}>
                        {property.is_public ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                        {property.is_public ? 'Public Listing' : 'Private'}
                    </span>

                    {property.rental_strategy && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800">
                            <Layers className="h-3.5 w-3.5" />
                            {property.rental_strategy === 'room_wise' ? 'Room Wise Rental' : 'Whole Unit Rental'}
                        </span>
                    )}

                    {property.furnishing_status && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 capitalize">
                            <Sparkles className="h-3.5 w-3.5" />
                            {property.furnishing_status.replace(/_/g, ' ')}
                        </span>
                    )}
                </div>

                {/* Core Financial & Space Stats Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                            Monthly Rent
                        </span>
                        <div className="text-lg font-bold text-gray-900">
                            ${property.rent?.toLocaleString() || '0'}
                            <span className="text-xs font-normal text-gray-500">/mo</span>
                        </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                            Deposit
                        </span>
                        <div className="text-lg font-bold text-gray-900">
                            ${property.damage_deposit?.toLocaleString() || '0'}
                        </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                            Beds & Baths
                        </span>
                        <div className="text-lg font-bold text-gray-900">
                            {property.bedrooms || 0}b / {property.bathrooms || 0}ba
                        </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                            Area (Sq Ft)
                        </span>
                        <div className="text-lg font-bold text-gray-900">
                            {property.sq_ft ? `${property.sq_ft.toLocaleString()} sqft` : 'N/A'}
                        </div>
                    </div>
                </div>

                {/* Location Section */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
                            <MapPin className="h-4 w-4 text-blue-600" />
                            <span>Address & Location</span>
                        </div>
                        <button
                            type="button"
                            onClick={copyAddress}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 bg-white border border-slate-200 px-2.5 py-1 rounded-lg transition-colors"
                        >
                            {copied ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                            <span>{copied ? 'Copied' : 'Copy'}</span>
                        </button>
                    </div>
                    <p className="text-sm text-gray-700 font-medium">
                        {fullAddress || 'No address provided'}
                    </p>
                </div>

                {/* Property Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-3 p-4 rounded-xl border border-gray-100">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                            Property Specs
                        </h4>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="text-gray-500">Structure</span>
                                <span className="font-semibold text-gray-800 capitalize">
                                    {property.property_structure || 'Single Unit'}
                                </span>
                            </div>
                            {isMultiUnit && (
                                <div className="flex justify-between py-1 border-b border-gray-50">
                                    <span className="text-gray-500">Units Count</span>
                                    <span className="font-semibold text-gray-800">
                                        {property.units_count || 'N/A'}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="text-gray-500">Year Built</span>
                                <span className="font-semibold text-gray-800">
                                    {property.year_built || 'N/A'}
                                </span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="text-gray-500">Parking</span>
                                <span className="font-semibold text-gray-800 capitalize">
                                    {property.parking_type ? property.parking_type.replace(/_/g, ' ') : 'None'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Assigned Tenant / Contact */}
                    <div className="space-y-3 p-4 rounded-xl border border-gray-100">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                            Current Resident Info
                        </h4>
                        {property.tenant_name ? (
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center gap-2 text-gray-800 font-semibold">
                                    <User className="h-4 w-4 text-blue-500" />
                                    <span>{property.tenant_name}</span>
                                </div>
                                {property.tenant_email && (
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Mail className="h-4 w-4 text-gray-400" />
                                        <a href={`mailto:${property.tenant_email}`} className="hover:underline text-blue-600">
                                            {property.tenant_email}
                                        </a>
                                    </div>
                                )}
                                {property.tenant_phone && (
                                    <div className="flex items-center gap-2 text-gray-600">
                                        <Phone className="h-4 w-4 text-gray-400" />
                                        <a href={`tel:${property.tenant_phone}`} className="hover:underline">
                                            {property.tenant_phone}
                                        </a>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="p-3 bg-gray-50 rounded-xl text-center text-xs text-gray-500">
                                No direct tenant assigned
                            </div>
                        )}
                    </div>
                </div>

                {/* Utilities Included */}
                {Object.keys(utilities).length > 0 && (
                    <div className="space-y-2 p-4 rounded-xl border border-gray-100">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                            Utilities Responsibility
                        </h4>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                            {Object.entries(utilities).map(([key, val]) => (
                                <div key={key} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-xs">
                                    <span className="capitalize text-gray-600">{key}</span>
                                    <span className={`font-bold capitalize ${val === 'included' || val === true ? 'text-green-700' : 'text-gray-800'}`}>
                                        {typeof val === 'boolean' ? (val ? 'Included' : 'Tenant') : val}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Description */}
                {property.description && (
                    <div className="space-y-1.5 p-4 rounded-xl border border-gray-100">
                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                            Description
                        </h4>
                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                            {property.description}
                        </p>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default PropertyDetailModal;
