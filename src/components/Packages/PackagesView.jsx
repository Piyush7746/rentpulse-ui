import React, { useState, useEffect, useCallback } from 'react';
import {
    Package, Plus, Search, Filter, MapPin, Clock, CheckCircle2,
    RotateCcw, AlertCircle, Truck, Archive, Settings, RefreshCw,
    ChevronDown, User, Building
} from 'lucide-react';
import { packagesService } from '../../backend/services/packages';
import ReceivePackageModal from './ReceivePackageModal';
import PickupModal from './PickupModal';
import ReturnModal from './ReturnModal';
import PackageLocationsModal from './PackageLocationsModal';

const CARRIERS = ['All', 'Amazon', 'UPS', 'FedEx', 'Canada Post', 'Purolator', 'DHL', 'Other'];
const STATUSES = ['All', 'Expected', 'Received', 'Ready for Pickup', 'Picked Up', 'Returned', 'Lost', 'Cancelled'];

const STATUS_CONFIG = {
    'Expected':        { bg: 'bg-gray-100 text-gray-600',    dot: 'bg-gray-400' },
    'Received':        { bg: 'bg-blue-50 text-blue-700',     dot: 'bg-blue-500' },
    'Ready for Pickup':{ bg: 'bg-amber-50 text-amber-700',   dot: 'bg-amber-500' },
    'Picked Up':       { bg: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    'Returned':        { bg: 'bg-orange-50 text-orange-700', dot: 'bg-orange-500' },
    'Lost':            { bg: 'bg-red-50 text-red-700',       dot: 'bg-red-500' },
    'Cancelled':       { bg: 'bg-gray-50 text-gray-500',     dot: 'bg-gray-300' },
};

const CARRIER_COLORS = {
    Amazon: 'bg-orange-100 text-orange-700',
    UPS: 'bg-amber-100 text-amber-800',
    FedEx: 'bg-purple-100 text-purple-700',
    'Canada Post': 'bg-red-100 text-red-700',
    Purolator: 'bg-blue-100 text-blue-700',
    DHL: 'bg-yellow-100 text-yellow-800',
    Other: 'bg-gray-100 text-gray-600',
};

const KpiCard = ({ icon: Icon, label, value, color }) => (
    <div className={`bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm`}>
        <div className={`inline-flex p-2 rounded-xl mb-2 ${color}`}>
            <Icon className="h-4 w-4" />
        </div>
        <div className="text-2xl font-extrabold text-gray-900">{value}</div>
        <div className="text-xs font-medium text-gray-500 mt-0.5">{label}</div>
    </div>
);

const StatusPill = ({ status }) => {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG['Received'];
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${cfg.bg}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {status}
        </span>
    );
};

const PackageRow = ({ pkg, onPickup, onReturn, onStatusChange }) => {
    const [showActions, setShowActions] = useState(false);
    const daysSince = Math.floor((Date.now() - new Date(pkg.received_at).getTime()) / 86400000);
    const isUnclaimed = pkg.status === 'Ready for Pickup' && daysSince >= 3;

    return (
        <div className={`bg-white rounded-2xl border p-4 hover:shadow-md transition-all ${isUnclaimed ? 'border-amber-200 bg-amber-50/30' : 'border-gray-200/80'}`}>
            <div className="flex items-start gap-4">
                {/* Carrier badge */}
                <div className={`px-2.5 py-1.5 rounded-xl text-xs font-bold shrink-0 ${CARRIER_COLORS[pkg.carrier] || CARRIER_COLORS.Other}`}>
                    {pkg.carrier}
                </div>

                {/* Package details */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <Building className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                        <span className="text-sm font-bold text-gray-900">Unit {pkg.unit?.unit_number}</span>
                        {pkg.tenant && <span className="text-sm text-gray-600">— {pkg.tenant.name}</span>}
                        {isUnclaimed && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200 text-amber-800">
                                Unclaimed {daysSince}d
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                        {pkg.tracking_number && (
                            <span className="font-mono">#{pkg.tracking_number.slice(-8)}</span>
                        )}
                        {pkg.location && (
                            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{pkg.location.name}</span>
                        )}
                        <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(pkg.received_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                        {pkg.package_type && <span className="text-gray-300">{pkg.package_type}</span>}
                    </div>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2 shrink-0">
                    <StatusPill status={pkg.status} />

                    {/* Actions dropdown */}
                    <div className="relative">
                        <button onClick={() => setShowActions(v => !v)}
                            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors">
                            <ChevronDown className="h-4 w-4" />
                        </button>
                        {showActions && (
                            <div className="absolute right-0 top-full mt-1 w-44 bg-white rounded-xl border border-gray-200 shadow-lg z-20 overflow-hidden">
                                {(pkg.status === 'Received' || pkg.status === 'Expected') && (
                                    <button onClick={() => { onStatusChange(pkg.id, 'Ready for Pickup'); setShowActions(false); }}
                                        className="w-full px-3 py-2 text-left text-xs hover:bg-amber-50 text-amber-700 font-medium">
                                        → Ready for Pickup
                                    </button>
                                )}
                                {pkg.status === 'Ready for Pickup' && (
                                    <button onClick={() => { onPickup(pkg); setShowActions(false); }}
                                        className="w-full px-3 py-2 text-left text-xs hover:bg-emerald-50 text-emerald-700 font-medium">
                                        ✓ Mark Picked Up
                                    </button>
                                )}
                                {!['Picked Up', 'Returned', 'Cancelled'].includes(pkg.status) && (
                                    <button onClick={() => { onReturn(pkg); setShowActions(false); }}
                                        className="w-full px-3 py-2 text-left text-xs hover:bg-orange-50 text-orange-700 font-medium">
                                        ↩ Return Package
                                    </button>
                                )}
                                {!['Lost', 'Cancelled'].includes(pkg.status) && (
                                    <button onClick={() => { onStatusChange(pkg.id, 'Lost'); setShowActions(false); }}
                                        className="w-full px-3 py-2 text-left text-xs hover:bg-red-50 text-red-700 font-medium">
                                        ⚠ Mark as Lost
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Pickup info */}
            {pkg.status === 'Picked Up' && pkg.picked_up_by && (
                <div className="mt-2 pt-2 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-400">
                    <User className="h-3 w-3" />
                    <span>Picked up by <span className="font-semibold text-gray-600">{pkg.picked_up_by}</span></span>
                    {pkg.pickup_date && <span>on {new Date(pkg.pickup_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>}
                </div>
            )}
        </div>
    );
};

const PackagesView = ({ property, units = [], tenants = [] }) => {
    const [packages, setPackages] = useState([]);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterCarrier, setFilterCarrier] = useState('All');
    const [showReceive, setShowReceive] = useState(false);
    const [pickupPkg, setPickupPkg] = useState(null);
    const [returnPkg, setReturnPkg] = useState(null);
    const [showLocations, setShowLocations] = useState(false);

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [pkgs, locs] = await Promise.all([
                packagesService.fetchPackages({ propertyId: property.id }),
                packagesService.fetchLocations(property.id),
            ]);
            setPackages(pkgs || []);
            setLocations(locs || []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [property.id]);

    useEffect(() => { loadData(); }, [loadData]);

    const handleStatusChange = async (id, status) => {
        try {
            const updated = await packagesService.updatePackage(id, { status });
            setPackages(prev => prev.map(p => p.id === id ? updated : p));
        } catch (e) { console.error(e); }
    };

    const handleUpdated = (updated) => {
        setPackages(prev => prev.map(p => p.id === updated.id ? updated : p));
    };

    const handlePackageCreated = (pkg) => {
        setPackages(prev => [pkg, ...prev]);
    };

    // KPIs
    const today = new Date().toDateString();
    const todayReceived = packages.filter(p => new Date(p.received_at).toDateString() === today).length;
    const readyCount = packages.filter(p => p.status === 'Ready for Pickup').length;
    const pickedUpToday = packages.filter(p => p.status === 'Picked Up' && p.pickup_date && new Date(p.pickup_date).toDateString() === today).length;
    const unclaimedCount = packages.filter(p => {
        if (p.status !== 'Ready for Pickup') return false;
        const days = Math.floor((Date.now() - new Date(p.received_at).getTime()) / 86400000);
        return days >= 3;
    }).length;

    // Filters
    let filtered = packages;
    if (filterStatus !== 'All') filtered = filtered.filter(p => p.status === filterStatus);
    if (filterCarrier !== 'All') filtered = filtered.filter(p => p.carrier === filterCarrier);
    if (search) {
        const q = search.toLowerCase();
        filtered = filtered.filter(p =>
            p.tracking_number?.toLowerCase().includes(q) ||
            p.unit?.unit_number?.toLowerCase().includes(q) ||
            p.tenant?.name?.toLowerCase().includes(q) ||
            p.carrier?.toLowerCase().includes(q)
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-extrabold text-gray-900 flex items-center gap-2.5">
                        <div className="p-2 bg-indigo-100 rounded-xl">
                            <Package className="h-5 w-5 text-indigo-700" />
                        </div>
                        Package Management
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">Track all incoming deliveries for {property.title}</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => setShowLocations(true)}
                        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 hover:text-indigo-700 transition-colors">
                        <MapPin className="h-4 w-4" /> Locations
                    </button>
                    <button onClick={loadData}
                        className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-xl hover:border-indigo-300 transition-colors">
                        <RefreshCw className="h-4 w-4" />
                    </button>
                    <button onClick={() => setShowReceive(true)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors shadow-sm">
                        <Plus className="h-4 w-4" /> Receive Package
                    </button>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <KpiCard icon={Truck} label="Received Today" value={todayReceived} color="bg-blue-100 text-blue-700" />
                <KpiCard icon={Archive} label="Ready for Pickup" value={readyCount} color="bg-amber-100 text-amber-700" />
                <KpiCard icon={CheckCircle2} label="Picked Up Today" value={pickedUpToday} color="bg-emerald-100 text-emerald-700" />
                <KpiCard icon={AlertCircle} label="Unclaimed (3d+)" value={unclaimedCount} color="bg-red-100 text-red-700" />
            </div>

            {/* Search & Filters */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm">
                <div className="flex flex-col sm:flex-row gap-3">
                    {/* Search */}
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                            placeholder="Search by tracking #, unit, tenant or carrier..."
                            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
                    </div>

                    {/* Status filter */}
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                        className="px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white min-w-[160px]">
                        {STATUSES.map(s => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
                    </select>

                    {/* Carrier filter */}
                    <select value={filterCarrier} onChange={e => setFilterCarrier(e.target.value)}
                        className="px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white min-w-[140px]">
                        {CARRIERS.map(c => <option key={c} value={c}>{c === 'All' ? 'All Carriers' : c}</option>)}
                    </select>
                </div>
            </div>

            {/* Package List */}
            {loading ? (
                <div className="flex items-center justify-center py-16">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-gray-200/80 shadow-sm">
                    <div className="p-4 bg-gray-50 rounded-full w-16 h-16 mx-auto flex items-center justify-center mb-4">
                        <Package className="h-8 w-8 text-gray-300" />
                    </div>
                    <h3 className="text-base font-semibold text-gray-500">No packages found</h3>
                    <p className="text-sm text-gray-400 mt-1">
                        {search || filterStatus !== 'All' || filterCarrier !== 'All'
                            ? 'Try adjusting your filters'
                            : 'Click "Receive Package" to log a new delivery'}
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        {filtered.length} package{filtered.length !== 1 ? 's' : ''}
                    </div>
                    {filtered.map(pkg => (
                        <PackageRow key={pkg.id} pkg={pkg}
                            onPickup={p => setPickupPkg(p)}
                            onReturn={p => setReturnPkg(p)}
                            onStatusChange={handleStatusChange}
                        />
                    ))}
                </div>
            )}

            {/* Modals */}
            <ReceivePackageModal
                isOpen={showReceive}
                onClose={() => setShowReceive(false)}
                property={property}
                units={units}
                tenants={tenants}
                onPackageCreated={handlePackageCreated}
            />

            {pickupPkg && (
                <PickupModal
                    isOpen={!!pickupPkg}
                    onClose={() => setPickupPkg(null)}
                    pkg={pickupPkg}
                    onUpdated={handleUpdated}
                />
            )}

            {returnPkg && (
                <ReturnModal
                    isOpen={!!returnPkg}
                    onClose={() => setReturnPkg(null)}
                    pkg={returnPkg}
                    onUpdated={handleUpdated}
                />
            )}

            <PackageLocationsModal
                isOpen={showLocations}
                onClose={() => setShowLocations(false)}
                property={property}
                locations={locations}
                onLocationsChanged={setLocations}
            />
        </div>
    );
};

export default PackagesView;
