import React, { useState, useEffect, useCallback } from 'react';
import {
    Search, Filter, RefreshCw, AlertCircle, DoorOpen, Calendar,
    ClipboardList, ChevronDown, SlidersHorizontal, Tag, Home,
    Eye, ArrowUpDown, CheckCircle2
} from 'lucide-react';
import Button from '../Common/Button';
import { leasingService } from '../../backend/services/leasing';

const STATUS_OPTIONS = [
    { value: '', label: 'All Vacancies' },
    { value: 'vacant', label: 'Vacant' },
    { value: 'ready', label: 'Ready to List' },
    { value: 'listed', label: 'Listed' },
    { value: 'application_pending', label: 'Application Pending' },
    { value: 'lease_offered', label: 'Lease Offered' },
    { value: 'lease_signed', label: 'Lease Signed' },
    { value: 'notice_given', label: 'Notice Given' },
];

const STATUS_CONFIG = {
    vacant: { label: 'Vacant', dot: 'bg-gray-400', badge: 'bg-gray-100 text-gray-700 border-gray-200' },
    ready: { label: 'Ready', dot: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    listed: { label: 'Listed', dot: 'bg-violet-500', badge: 'bg-violet-50 text-violet-700 border-violet-200' },
    application_pending: { label: 'App Pending', dot: 'bg-amber-500', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
    lease_offered: { label: 'Lease Offered', dot: 'bg-orange-500', badge: 'bg-orange-50 text-orange-700 border-orange-200' },
    lease_signed: { label: 'Lease Signed', dot: 'bg-green-600', badge: 'bg-green-50 text-green-700 border-green-200' },
    notice_given: { label: 'Notice Given', dot: 'bg-rose-500', badge: 'bg-rose-50 text-rose-700 border-rose-200' },
};

const PIPELINE_TRANSITIONS = [
    { status: 'ready', label: 'Mark Ready' },
    { status: 'listed', label: 'List Unit' },
    { status: 'application_pending', label: 'App Received' },
    { status: 'lease_offered', label: 'Offer Lease' },
    { status: 'lease_signed', label: 'Lease Signed' },
    { status: 'occupied', label: 'Move-In Complete' },
];

const VacantUnitsGrid = ({ property, onShowSchedule, onViewApplications, onRefreshGlobal }) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [transitioning, setTransitioning] = useState(null);

    // Filters
    const [statusFilter, setStatusFilter] = useState('');
    const [bedroomsFilter, setBedroomsFilter] = useState('');
    const [minRent, setMinRent] = useState('');
    const [maxRent, setMaxRent] = useState('');
    const [search, setSearch] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    const load = useCallback(async () => {
        if (!property?.id) return;
        setLoading(true);
        setError(null);
        try {
            const result = await leasingService.getVacancies({
                propertyId: property.id,
                status: statusFilter || undefined,
                bedrooms: bedroomsFilter || undefined,
                minRent: minRent || undefined,
                maxRent: maxRent || undefined,
            });
            setData(result);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [property?.id, statusFilter, bedroomsFilter, minRent, maxRent]);

    useEffect(() => { load(); }, [load]);

    const handleStatusTransition = async (unit, newStatus) => {
        setTransitioning(unit.id);
        try {
            await leasingService.updateUnitStatus(unit.id, { status: newStatus });
            await load();
            if (onRefreshGlobal) onRefreshGlobal(); // Tell MultiUnitPropertyView to reload
        } catch (err) {
            alert(err.message);
        } finally {
            setTransitioning(null);
        }
    };

    // Client-side search filter
    const units = (data?.units || []).filter(u => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
            u.unit_number?.toLowerCase().includes(q) ||
            String(u.floor_number || '').includes(q) ||
            u.building?.name?.toLowerCase().includes(q)
        );
    });

    return (
        <div className="space-y-4">
            {/* Header + Filters */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <DoorOpen className="h-4 w-4 text-emerald-600" />
                        <h4 className="font-bold text-gray-900">Vacancy List</h4>
                        {data?.summary && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
                                {data.summary.total} units
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search unit #, floor…"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white w-44"
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(v => !v)}
                            className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${showFilters ? 'bg-primary-50 border-primary-300 text-primary-700' : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-primary-300'}`}
                        >
                            <SlidersHorizontal className="h-3 w-3" />
                            Filters
                        </button>
                        <button
                            onClick={load}
                            className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-700 transition-colors"
                        >
                            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Filter Bar */}
                {showFilters && (
                    <div className="px-4 pb-4 pt-0 flex flex-wrap gap-2 border-t border-gray-100">
                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                            className="py-1.5 px-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 font-medium text-gray-700"
                        >
                            {STATUS_OPTIONS.map(o => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                        </select>
                        <select
                            value={bedroomsFilter}
                            onChange={e => setBedroomsFilter(e.target.value)}
                            className="py-1.5 px-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 font-medium text-gray-700"
                        >
                            <option value="">Any Beds</option>
                            {[0, 1, 2, 3, 4].map(n => (
                                <option key={n} value={n}>{n === 0 ? 'Studio' : `${n} BR`}</option>
                            ))}
                        </select>
                        <input
                            type="number"
                            placeholder="Min Rent"
                            value={minRent}
                            onChange={e => setMinRent(e.target.value)}
                            className="py-1.5 px-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 w-24 text-gray-700"
                        />
                        <input
                            type="number"
                            placeholder="Max Rent"
                            value={maxRent}
                            onChange={e => setMaxRent(e.target.value)}
                            className="py-1.5 px-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 w-24 text-gray-700"
                        />
                        {(statusFilter || bedroomsFilter || minRent || maxRent) && (
                            <button
                                onClick={() => { setStatusFilter(''); setBedroomsFilter(''); setMinRent(''); setMaxRent(''); }}
                                className="py-1.5 px-2.5 text-xs text-red-600 font-semibold hover:bg-red-50 rounded-xl border border-red-200 transition-colors"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Error */}
            {error && (
                <div className="py-8 text-center bg-red-50 rounded-2xl border border-red-200">
                    <AlertCircle className="h-6 w-6 text-red-400 mx-auto mb-2" />
                    <p className="text-sm text-red-600">{error}</p>
                    <button onClick={load} className="mt-2 text-xs text-red-500 underline">Retry</button>
                </div>
            )}

            {/* Loading */}
            {loading && !data && (
                <div className="py-16 text-center">
                    <RefreshCw className="h-7 w-7 animate-spin text-primary-500 mx-auto mb-3" />
                    <p className="text-sm text-gray-400">Loading vacancies…</p>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && units.length === 0 && (
                <div className="py-16 text-center bg-white rounded-2xl border border-gray-200 shadow-xs">
                    <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
                    <p className="font-bold text-gray-800">No vacant units match your filters</p>
                    <p className="text-xs text-gray-500 mt-1">Try adjusting filters or all units may be occupied.</p>
                </div>
            )}

            {/* Units Table */}
            {units.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">Unit</th>
                                    <th className="text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">Beds/Baths</th>
                                    <th className="text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">Market Rent</th>
                                    <th className="text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">Status</th>
                                    <th className="text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">Days Vacant</th>
                                    <th className="text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">Showings</th>
                                    <th className="text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">Apps</th>
                                    <th className="text-left px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider text-gray-500">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {units.map(unit => {
                                    const cfg = STATUS_CONFIG[unit.status] || STATUS_CONFIG.vacant;
                                    const isTransitioning = transitioning === unit.id;
                                    return (
                                        <tr key={unit.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="font-bold text-gray-900">#{unit.unit_number}</div>
                                                <div className="text-[10px] text-gray-400">
                                                    {unit.building?.name && `${unit.building.name} · `}
                                                    Floor {unit.floor_number || '—'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-gray-600 text-xs">
                                                {unit.bedrooms ?? '—'} BR / {unit.bathrooms ?? '—'} BA
                                                {unit.sq_ft && <div className="text-[10px] text-gray-400">{unit.sq_ft.toLocaleString()} sqft</div>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="font-bold text-gray-900">
                                                    {unit.market_rent ? `$${Number(unit.market_rent).toLocaleString()}` : '—'}
                                                </span>
                                                {unit.market_rent && <span className="text-[10px] text-gray-400">/mo</span>}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full border ${cfg.badge}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                                                    {cfg.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {unit.days_vacant != null ? (
                                                    <span className={`text-xs font-bold ${unit.days_vacant > 30 ? 'text-red-600' : unit.days_vacant > 14 ? 'text-amber-600' : 'text-gray-600'}`}>
                                                        {unit.days_vacant}d
                                                    </span>
                                                ) : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <button
                                                    onClick={() => onShowSchedule && onShowSchedule(unit)}
                                                    className={`text-xs font-bold ${unit.upcomingShowings > 0 ? 'text-blue-600 hover:underline' : 'text-gray-400'}`}
                                                >
                                                    {unit.upcomingShowings}
                                                </button>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <button
                                                    onClick={() => onViewApplications && onViewApplications(unit)}
                                                    className={`text-xs font-bold ${unit.activeApplications > 0 ? 'text-amber-600 hover:underline' : 'text-gray-400'}`}
                                                >
                                                    {unit.activeApplications}
                                                </button>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-1">
                                                    {/* Contextual next-step action */}
                                                    {PIPELINE_TRANSITIONS.filter(t => {
                                                        if (unit.status === 'vacant') return t.status === 'ready';
                                                        if (unit.status === 'ready') return t.status === 'listed';
                                                        if (unit.status === 'listed') return t.status === 'application_pending';
                                                        if (unit.status === 'application_pending') return t.status === 'lease_offered';
                                                        if (unit.status === 'lease_offered') return t.status === 'lease_signed';
                                                        if (unit.status === 'lease_signed') return t.status === 'occupied';
                                                        return false;
                                                    }).map(transition => (
                                                        <button
                                                            key={transition.status}
                                                            onClick={() => handleStatusTransition(unit, transition.status)}
                                                            disabled={isTransitioning}
                                                            className="px-2.5 py-1 text-[10px] font-bold bg-primary-50 hover:bg-primary-100 text-primary-700 border border-primary-200 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
                                                        >
                                                            {isTransitioning ? '…' : transition.label}
                                                        </button>
                                                    ))}
                                                    {/* Schedule showing button */}
                                                    <button
                                                        onClick={() => onShowSchedule && onShowSchedule(unit)}
                                                        className="p-1 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="Schedule Showing"
                                                    >
                                                        <Calendar className="h-3.5 w-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Summary Footer */}
                    {data?.summary && (
                        <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-500">
                            <span><span className="font-bold text-gray-700">{data.summary.totalVacant}</span> vacant</span>
                            <span><span className="font-bold text-violet-700">{data.summary.totalListed}</span> listed</span>
                            <span><span className="font-bold text-amber-700">{data.summary.totalApplicationPending}</span> app pending</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default VacantUnitsGrid;
