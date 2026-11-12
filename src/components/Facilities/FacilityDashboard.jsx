import React, { useState, useEffect } from 'react';
import { 
    Car, Archive, Sparkles, Zap, DollarSign, 
    CheckCircle2, Clock, AlertCircle, Plus, ArrowRight, RefreshCw, Layers
} from 'lucide-react';
import { facilitiesService } from '../../backend/services/facilities';
import Button from '../Common/Button';

const FacilityDashboard = ({ property, onNavigateTab }) => {
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadMetrics = async () => {
        if (!property?.id) return;
        setLoading(true);
        setError(null);
        try {
            const data = await facilitiesService.fetchDashboard(property.id);
            setMetrics(data);
        } catch (err) {
            console.error('Failed to load facility metrics:', err);
            setError(err.message || 'Failed to load dashboard metrics');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMetrics();
    }, [property?.id]);

    if (loading) {
        return (
            <div className="p-16 text-center text-gray-400 font-medium bg-white rounded-2xl border border-gray-100">
                <RefreshCw className="w-8 h-8 animate-spin text-primary-500 mx-auto mb-3" />
                Loading facility utilization and resources...
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-sm flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    <span>{error}</span>
                </div>
                <Button variant="secondary" size="xs" onClick={loadMetrics}>Retry</Button>
            </div>
        );
    }

    const { parking, storage, amenities, financials } = metrics || {
        parking: { total: 0, assigned: 0, available: 0, evTotal: 0, evAvailable: 0, utilizationRate: 0, monthlyRevenue: 0 },
        storage: { total: 0, assigned: 0, available: 0, utilizationRate: 0, monthlyRevenue: 0 },
        amenities: { total: 0, active: 0, todayReservations: 0, pendingApprovals: 0 },
        financials: { totalMonthlyFacilityRevenue: 0 }
    };

    return (
        <div className="space-y-6">
            {/* Top KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Parking Card */}
                <div 
                    onClick={() => onNavigateTab('parking')}
                    className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs hover:shadow-md hover:border-primary-300 transition-all cursor-pointer flex flex-col justify-between group"
                >
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Parking Capacity</span>
                            <div className="flex items-baseline gap-2 mt-1">
                                <h3 className="text-2xl font-black text-gray-900">{parking.assigned} <span className="text-sm font-semibold text-gray-400">/ {parking.total}</span></h3>
                            </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <Car className="w-5 h-5" />
                        </div>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-600">{parking.available} Available</span>
                        <span className="font-bold text-gray-500">{parking.utilizationRate}% Utilized</span>
                    </div>
                </div>

                {/* Storage Card */}
                <div 
                    onClick={() => onNavigateTab('storage')}
                    className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs hover:shadow-md hover:border-primary-300 transition-all cursor-pointer flex flex-col justify-between group"
                >
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Storage Lockers</span>
                            <div className="flex items-baseline gap-2 mt-1">
                                <h3 className="text-2xl font-black text-gray-900">{storage.assigned} <span className="text-sm font-semibold text-gray-400">/ {storage.total}</span></h3>
                            </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                            <Archive className="w-5 h-5" />
                        </div>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-600">{storage.available} Available</span>
                        <span className="font-bold text-gray-500">{storage.utilizationRate}% Utilized</span>
                    </div>
                </div>

                {/* EV Charging Card */}
                <div 
                    onClick={() => onNavigateTab('parking')}
                    className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs hover:shadow-md hover:border-primary-300 transition-all cursor-pointer flex flex-col justify-between group"
                >
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">EV Stations</span>
                            <div className="flex items-baseline gap-2 mt-1">
                                <h3 className="text-2xl font-black text-gray-900">{parking.evTotal}</h3>
                            </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <Zap className="w-5 h-5" />
                        </div>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-emerald-600">{parking.evAvailable} Free Chargers</span>
                        <span className="font-bold text-gray-500">{parking.evTotal - parking.evAvailable} In Use</span>
                    </div>
                </div>

                {/* Amenities & Reservations Card */}
                <div 
                    onClick={() => onNavigateTab('amenities')}
                    className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs hover:shadow-md hover:border-primary-300 transition-all cursor-pointer flex flex-col justify-between group"
                >
                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Amenities & Bookings</span>
                            <div className="flex items-baseline gap-2 mt-1">
                                <h3 className="text-2xl font-black text-gray-900">{amenities.todayReservations} <span className="text-xs font-semibold text-gray-400">today</span></h3>
                            </div>
                        </div>
                        <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                            <Sparkles className="w-5 h-5" />
                        </div>
                    </div>
                    
                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                        <span className="font-bold text-gray-600">{amenities.total} Spaces</span>
                        {amenities.pendingApprovals > 0 ? (
                            <span className="font-bold text-amber-600 animate-pulse">{amenities.pendingApprovals} Pending Review</span>
                        ) : (
                            <span className="font-semibold text-emerald-600">All Approved</span>
                        )}
                    </div>
                </div>
            </div>

            {/* Monthly Facility Revenue Banner */}
            <div className="bg-gradient-to-r from-slate-900 to-primary-950 p-6 rounded-2xl text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-primary-300">
                        Monthly Ancillary Facility Income
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black">
                        ${financials.totalMonthlyFacilityRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        <span className="text-xs font-normal text-slate-300"> / month</span>
                    </h2>
                    <p className="text-xs text-slate-300">
                        Includes parking monthly fees (${parking.monthlyRevenue.toFixed(2)}) and storage lockers (${storage.monthlyRevenue.toFixed(2)}).
                    </p>
                </div>
                <Button 
                    variant="primary" 
                    size="sm" 
                    icon={Layers}
                    onClick={() => onNavigateTab('assignments')}
                >
                    View All Resource Assignments
                </Button>
            </div>

            {/* Quick Actions & Short Navigation Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div 
                    onClick={() => onNavigateTab('parking')}
                    className="p-5 bg-white rounded-2xl border border-gray-200 shadow-2xs hover:shadow-sm hover:border-blue-300 transition-all cursor-pointer space-y-2"
                >
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
                        <Car className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-sm text-gray-900">Manage Parking & Vehicles</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                        View the visual parking space grid, register tenant vehicle license plates, and bulk-create spots.
                    </p>
                    <div className="pt-2 text-xs font-bold text-blue-600 flex items-center gap-1">
                        Open Parking Grid <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                </div>

                <div 
                    onClick={() => onNavigateTab('storage')}
                    className="p-5 bg-white rounded-2xl border border-gray-200 shadow-2xs hover:shadow-sm hover:border-purple-300 transition-all cursor-pointer space-y-2"
                >
                    <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3">
                        <Archive className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-sm text-gray-900">Storage & Lockers</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                        Assign basement cages, storage rooms, bins, and lockers with monthly fees tied to tenant units.
                    </p>
                    <div className="pt-2 text-xs font-bold text-purple-600 flex items-center gap-1">
                        Open Storage Directory <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                </div>

                <div 
                    onClick={() => onNavigateTab('amenities')}
                    className="p-5 bg-white rounded-2xl border border-gray-200 shadow-2xs hover:shadow-sm hover:border-amber-300 transition-all cursor-pointer space-y-2"
                >
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
                        <Sparkles className="w-5 h-5" />
                    </div>
                    <h4 className="font-bold text-sm text-gray-900">Amenities & Guest Suites</h4>
                    <p className="text-xs text-gray-500 leading-relaxed">
                        Review reservation requests, prevent double-bookings, set hours/fees, and configure guest suites.
                    </p>
                    <div className="pt-2 text-xs font-bold text-amber-600 flex items-center gap-1">
                        Open Amenities Hub <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FacilityDashboard;
