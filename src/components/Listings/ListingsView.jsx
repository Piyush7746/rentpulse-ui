import React, { useState, useEffect } from 'react';
import {
    Plus, Search, Building2, Filter, Megaphone, MoreVertical, Loader2,
    Calendar, CheckCircle, AlertTriangle, ArrowRight, DollarSign
} from 'lucide-react';
import { fetchWithAuth } from '../../backend/apiUtils';
import { API_URL } from '../../config/api';
import Button from '../Common/Button';
import Badge from '../Common/Badge';

const STATUS_COLORS = {
    'Draft': 'gray',
    'Published': 'green',
    'Paused': 'amber',
    'Leased': 'blue',
    'Expired': 'red',
    'Archived': 'gray'
};

const ListingsView = ({ property }) => {
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const loadListings = async () => {
        setLoading(true);
        try {
            const res = await fetchWithAuth(`${API_URL}/listings${property?.id ? `?propertyId=${property.id}` : ''}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to load listings');
            setListings(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadListings();
    }, [property?.id]);

    const handlePublish = async (id) => {
        try {
            const res = await fetchWithAuth(`${API_URL}/listings/${id}/publish`, { method: 'POST' });
            if (!res.ok) throw new Error('Failed to publish');
            loadListings();
        } catch (err) {
            alert(err.message);
        }
    };

    const handlePause = async (id) => {
        try {
            const res = await fetchWithAuth(`${API_URL}/listings/${id}/pause`, { method: 'POST' });
            if (!res.ok) throw new Error('Failed to pause');
            loadListings();
        } catch (err) {
            alert(err.message);
        }
    };

    const filteredListings = listings.filter(l => 
        (l.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (l.unit?.unit_number || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Listings Pipeline</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Manage unit marketing and availability</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search listings..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                        />
                    </div>
                    {/* Add Listing Button Placeholder */}
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
                </div>
            ) : error ? (
                <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-200">
                    {error}
                </div>
            ) : filteredListings.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 shadow-sm">
                    <Megaphone className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-900">No listings found</h3>
                    <p className="text-gray-500 mt-1">There are no active or draft listings to display.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredListings.map(listing => (
                        <div key={listing.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-all group">
                            <div className="h-48 bg-gray-100 relative">
                                {listing.photos && listing.photos.length > 0 ? (
                                    <img src={listing.photos[0]} alt={listing.title} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50">
                                        <Building2 className="h-12 w-12 opacity-50" />
                                    </div>
                                )}
                                <div className="absolute top-3 right-3">
                                    <Badge variant={STATUS_COLORS[listing.status]}>{listing.status}</Badge>
                                </div>
                                <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg border border-white/20 shadow-sm">
                                    <p className="font-black text-gray-900 flex items-center">
                                        <DollarSign className="h-4 w-4 text-gray-500" />
                                        {listing.rent?.toLocaleString()}
                                        <span className="text-xs font-normal text-gray-500 ml-1">/mo</span>
                                    </p>
                                </div>
                            </div>
                            
                            <div className="p-5">
                                <div className="mb-4">
                                    <h3 className="font-bold text-gray-900 text-lg mb-1 truncate">{listing.title}</h3>
                                    <p className="text-sm text-gray-500 flex items-center gap-1.5 truncate">
                                        {listing.unit?.unit_number && <span className="font-semibold text-gray-700">Unit {listing.unit.unit_number}</span>}
                                        {listing.unit?.unit_number && <span>•</span>}
                                        {listing.bedrooms} Beds • {listing.bathrooms} Baths • {listing.sq_ft} sqft
                                    </p>
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    <div className="flex items-center gap-2">
                                        {listing.status === 'Draft' || listing.status === 'Paused' ? (
                                            <Button variant="outline" size="sm" onClick={() => handlePublish(listing.id)}>
                                                Publish
                                            </Button>
                                        ) : listing.status === 'Published' ? (
                                            <Button variant="outline" size="sm" onClick={() => handlePause(listing.id)}>
                                                Pause
                                            </Button>
                                        ) : null}
                                    </div>
                                    <Button variant="ghost" size="sm" className="text-primary-600 hover:text-primary-700 hover:bg-primary-50">
                                        Manage <ArrowRight className="h-4 w-4 ml-1" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ListingsView;
