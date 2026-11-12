import React, { useState, useEffect } from 'react';
import {
    Home, TrendingUp, DoorOpen, AlertTriangle, CalendarDays,
    RefreshCw, ChevronRight, Bed, Bath, Square, Megaphone, FileText
} from 'lucide-react';
import { leasesService } from '../../backend/services/leases';

const EXPIRY_FILTERS = [
    { label: '30 Days', days: 30, key: 'd30' },
    { label: '60 Days', days: 60, key: 'd60' },
    { label: '90 Days', days: 90, key: 'd90' }
];

const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

const daysUntil = (dateStr) => {
    if (!dateStr) return null;
    const diff = new Date(dateStr) - new Date();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const VacancyDashboard = ({ onOpenLease, onLeasUnit, properties = [] }) => {
    const [summary, setSummary] = useState(null);
    const [expiringLeases, setExpiringLeases] = useState([]);
    const [loadingSummary, setLoadingSummary] = useState(true);
    const [loadingExpiring, setLoadingExpiring] = useState(true);
    const [expiryDays, setExpiryDays] = useState(30);

    const loadSummary = async () => {
        setLoadingSummary(true);
        try {
            const data = await leasesService.fetchVacancySummary();
            setSummary(data);
        } catch (err) {
            console.error('Failed to load vacancy summary:', err);
        } finally {
            setLoadingSummary(false);
        }
    };

    const loadExpiring = async (days) => {
        setLoadingExpiring(true);
        try {
            const data = await leasesService.fetchExpiringLeases(days);
            setExpiringLeases(data);
        } catch (err) {
            console.error('Failed to load expiring leases:', err);
        } finally {
            setLoadingExpiring(false);
        }
    };

    useEffect(() => { loadSummary(); }, []);
    useEffect(() => { loadExpiring(expiryDays); }, [expiryDays]);

    const handleExpiryFilter = (days) => {
        setExpiryDays(days);
    };

    const kpis = [
        {
            label: 'Occupancy Rate',
            value: loadingSummary ? '—' : `${summary?.occupancyRate ?? 0}%`,
            sub: `${summary?.occupied ?? 0} of ${summary?.activeInventory ?? 0} active units`,
            bg: 'from-blue-50/60 to-white',
            border: 'border-blue-100',
            icon: TrendingUp,
            iconColor: 'text-blue-500'
        },
        {
            label: 'Occupied',
            value: loadingSummary ? '—' : summary?.occupied ?? 0,
            sub: 'Active leases',
            bg: 'from-blue-50/40 to-white',
            border: 'border-blue-100',
            icon: Home,
            iconColor: 'text-blue-400'
        },
        {
            label: 'Vacant',
            value: loadingSummary ? '—' : summary?.vacant ?? 0,
            sub: 'Available now',
            bg: 'from-emerald-50/60 to-white',
            border: 'border-emerald-100',
            icon: DoorOpen,
            iconColor: 'text-emerald-500'
        },
        {
            label: 'Listed',
            value: loadingSummary ? '—' : summary?.pipeline?.listed ?? 0,
            sub: 'Active listings',
            bg: 'from-purple-50/60 to-white',
            border: 'border-purple-100',
            icon: Megaphone,
            iconColor: 'text-purple-500'
        },
        {
            label: 'Applications',
            value: loadingSummary ? '—' : summary?.pipeline?.applications ?? 0,
            sub: 'Pending review',
            bg: 'from-orange-50/60 to-white',
            border: 'border-orange-100',
            icon: FileText,
            iconColor: 'text-orange-500'
        },
        {
            label: 'Leases Expiring',
            value: loadingSummary ? '—' : summary?.leasesExpiringSoon?.d30 ?? 0,
            sub: 'Within 30 days',
            bg: 'from-red-50/40 to-white',
            border: 'border-red-100',
            icon: CalendarDays,
            iconColor: 'text-red-500'
        }
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Leasing Overview</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Vacancy & lease expiration dashboard</p>
                </div>
                <button
                    type="button"
                    onClick={() => { loadSummary(); loadExpiring(expiryDays); }}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500"
                    title="Refresh"
                >
                    <RefreshCw className={`h-4 w-4 ${loadingSummary || loadingExpiring ? 'animate-spin' : ''}`} />
                </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {kpis.map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                        <div key={kpi.label} className={`p-4 bg-gradient-to-br ${kpi.bg} rounded-2xl border ${kpi.border} shadow-2xs`}>
                            <div className="flex items-center gap-2 mb-2">
                                <Icon className={`h-4 w-4 ${kpi.iconColor}`} />
                                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{kpi.label}</span>
                            </div>
                            <p className="text-2xl font-black text-gray-900">{kpi.value}</p>
                            <p className="text-[10px] text-gray-500 mt-0.5">{kpi.sub}</p>
                        </div>
                    );
                })}
            </div>

            {/* Upcoming Lease Expirations */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <CalendarDays className="h-5 w-5 text-amber-500" />
                        <h3 className="font-bold text-gray-900">Upcoming Lease Expirations</h3>
                    </div>
                    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
                        {EXPIRY_FILTERS.map(f => (
                            <button
                                key={f.days}
                                type="button"
                                onClick={() => handleExpiryFilter(f.days)}
                                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${expiryDays === f.days ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loadingExpiring ? (
                    <div className="p-8 text-center">
                        <RefreshCw className="h-6 w-6 animate-spin text-primary-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-400">Loading...</p>
                    </div>
                ) : expiringLeases.length === 0 ? (
                    <div className="p-10 text-center">
                        <CalendarDays className="h-10 w-10 text-gray-200 mx-auto mb-2" />
                        <p className="text-sm font-semibold text-gray-500">No leases expiring within {expiryDays} days</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {expiringLeases.map((lease) => {
                            const days = daysUntil(lease.end_date);
                            const isUrgent = days !== null && days <= 14;
                            return (
                                <div key={lease.id} className="flex items-center justify-between p-4 hover:bg-gray-50/80 transition-colors group">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black ${isUrgent ? 'bg-red-100 text-red-700' : 'bg-amber-50 text-amber-700'}`}>
                                            {days !== null ? `${days}d` : '—'}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm text-gray-900">
                                                {lease.tenant?.name || 'Unknown Tenant'}
                                                {lease.unit?.unit_number && (
                                                    <span className="ml-2 text-xs font-bold text-gray-400">Unit {lease.unit.unit_number}</span>
                                                )}
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                {lease.property?.title} · Expires {formatDate(lease.end_date)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-semibold text-gray-700 hidden sm:block">
                                            ${Number(lease.monthly_rent || 0).toLocaleString()}/mo
                                        </span>
                                        {onOpenLease && (
                                            <button
                                                type="button"
                                                onClick={() => onOpenLease(lease)}
                                                className="p-1.5 text-gray-300 group-hover:text-primary-600 transition-colors"
                                                title="View Lease"
                                            >
                                                <ChevronRight className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default VacancyDashboard;
