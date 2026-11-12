import React, { useState, useEffect } from 'react';
import {
    Building2, TrendingUp, Users, Calendar, ClipboardList,
    ArrowRight, RefreshCw, AlertCircle, CheckCircle2, Clock,
    Home, Sparkles, BarChart3
} from 'lucide-react';
import { leasingService } from '../../backend/services/leasing';

const PIPELINE_STAGES = [
    { key: 'activeProspects', label: 'Prospects', icon: Users, color: 'text-violet-600', bg: 'bg-violet-50', border: 'border-violet-200' },
    { key: 'upcomingShowings', label: 'Showings', icon: Calendar, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
    { key: 'pendingApplications', label: 'Applications', icon: ClipboardList, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
    { key: 'approvedApplications', label: 'Approved', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200' },
];

const STATUS_CONFIG = {
    occupied: { label: 'Occupied', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
    vacant: { label: 'Vacant', color: 'text-gray-700', bg: 'bg-gray-50 border-gray-200' },
    ready: { label: 'Ready', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
    listed: { label: 'Listed', color: 'text-violet-700', bg: 'bg-violet-50 border-violet-200' },
    application_pending: { label: 'App Pending', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
    lease_offered: { label: 'Lease Offered', color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' },
    lease_signed: { label: 'Lease Signed', color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
    notice_given: { label: 'Notice Given', color: 'text-rose-700', bg: 'bg-rose-50 border-rose-200' },
    maintenance: { label: 'Maintenance', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};

const LeasingDashboard = ({ property, onTabChange }) => {
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const load = async () => {
        if (!property?.id) return;
        setLoading(true);
        setError(null);
        try {
            const data = await leasingService.getDashboard(property.id);
            setDashboard(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [property?.id]);

    if (loading) return (
        <div className="py-20 text-center">
            <RefreshCw className="h-8 w-8 animate-spin text-primary-500 mx-auto mb-3" />
            <p className="text-sm text-gray-500">Loading leasing data…</p>
        </div>
    );

    if (error) return (
        <div className="py-16 text-center bg-red-50 rounded-2xl border border-red-200">
            <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-2" />
            <p className="text-sm text-red-600 font-medium">{error}</p>
            <button onClick={load} className="mt-3 text-xs text-red-500 underline">Retry</button>
        </div>
    );

    const { summary = {}, pipeline = {}, upcomingShowings = [] } = dashboard || {};

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-violet-100 rounded-xl">
                        <Sparkles className="h-5 w-5 text-violet-600" />
                    </div>
                    <div>
                        <h3 className="font-bold text-gray-900">Leasing Pipeline</h3>
                        <p className="text-xs text-gray-500">{property.title}</p>
                    </div>
                </div>
                <button
                    onClick={load}
                    className="p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-400 hover:text-gray-700"
                    title="Refresh"
                >
                    <RefreshCw className="h-4 w-4" />
                </button>
            </div>

            {/* Occupancy Overview */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                <div className="col-span-2 sm:col-span-1 p-4 bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-2xl shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                        <Building2 className="h-4 w-4 text-gray-300" />
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-300">Total Units</span>
                    </div>
                    <p className="text-3xl font-black">{summary.totalUnits || 0}</p>
                    <div className="mt-2 flex items-center gap-1.5">
                        <div
                            className="h-1.5 bg-emerald-400 rounded-full"
                            style={{ width: `${summary.occupancyRate || 0}%` }}
                        />
                        <span className="text-[10px] text-gray-400">{summary.occupancyRate || 0}% occupied</span>
                    </div>
                </div>

                {Object.entries(STATUS_CONFIG)
                    .filter(([key]) => ['occupied', 'vacant', 'notice_given', 'ready', 'listed'].includes(key))
                    .map(([key, cfg]) => (
                        <div key={key} className={`p-4 rounded-2xl border ${cfg.bg} shadow-2xs`}>
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${cfg.color}`}>{cfg.label}</span>
                            <p className={`text-2xl font-black mt-1 ${cfg.color}`}>{summary[key] || 0}</p>
                        </div>
                    ))}
            </div>

            {/* Secondary stats */}
            <div className="grid grid-cols-3 gap-3">
                {['application_pending', 'lease_offered', 'lease_signed'].map(key => (
                    <div key={key} className={`p-3.5 rounded-2xl border ${STATUS_CONFIG[key]?.bg || 'bg-gray-50 border-gray-200'} shadow-2xs`}>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${STATUS_CONFIG[key]?.color || 'text-gray-600'}`}>
                            {STATUS_CONFIG[key]?.label || key}
                        </span>
                        <p className={`text-xl font-black mt-1 ${STATUS_CONFIG[key]?.color || 'text-gray-900'}`}>
                            {summary[key.replace('_', '')] || summary[key] || 0}
                        </p>
                    </div>
                ))}
            </div>

            {/* Pipeline Funnel */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
                <div className="flex items-center gap-2 mb-4">
                    <BarChart3 className="h-4 w-4 text-gray-400" />
                    <h4 className="font-bold text-gray-900 text-sm">Active Pipeline</h4>
                    <span className="text-xs text-gray-400">(live)</span>
                </div>
                <div className="flex items-center gap-2 overflow-x-auto">
                    {PIPELINE_STAGES.map((stage, idx) => {
                        const Icon = stage.icon;
                        const count = pipeline[stage.key] || 0;
                        return (
                            <React.Fragment key={stage.key}>
                                <div
                                    className={`flex-1 min-w-[90px] p-3 rounded-xl border ${stage.bg} ${stage.border} text-center cursor-pointer hover:shadow-md transition-shadow`}
                                    onClick={() => onTabChange && onTabChange(stage.key === 'activeProspects' ? 'prospects' : stage.key === 'upcomingShowings' ? 'showings' : 'applications')}
                                >
                                    <Icon className={`h-5 w-5 mx-auto mb-1.5 ${stage.color}`} />
                                    <p className={`text-2xl font-black ${stage.color}`}>{count}</p>
                                    <p className="text-[10px] font-semibold text-gray-500 mt-0.5">{stage.label}</p>
                                </div>
                                {idx < PIPELINE_STAGES.length - 1 && (
                                    <ArrowRight className="h-4 w-4 text-gray-300 flex-shrink-0" />
                                )}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>

            {/* Avg Days Vacant + Upcoming Showings */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Avg Days Vacant KPI */}
                <div className="p-4 bg-gradient-to-br from-amber-50 to-white rounded-2xl border border-amber-100 shadow-xs flex flex-col justify-between">
                    <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-amber-500" />
                        <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Avg Days Vacant</span>
                    </div>
                    <p className="text-4xl font-black text-amber-900 mt-3">{summary.avgDaysVacant || 0}</p>
                    <p className="text-xs text-amber-600 mt-1">days on market average</p>
                </div>

                {/* Upcoming Showings List */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-blue-500" />
                            <h4 className="font-bold text-gray-900 text-sm">Upcoming Showings</h4>
                            <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded-full">Next 7 days</span>
                        </div>
                        <button
                            onClick={() => onTabChange && onTabChange('showings')}
                            className="text-xs text-primary-600 font-semibold hover:underline"
                        >
                            View all
                        </button>
                    </div>
                    {upcomingShowings.length === 0 ? (
                        <div className="py-8 text-center text-gray-400">
                            <Calendar className="h-6 w-6 mx-auto mb-2 opacity-50" />
                            <p className="text-xs">No upcoming showings in the next 7 days</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-50">
                            {upcomingShowings.map(s => (
                                <div key={s.id} className="px-4 py-2.5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-semibold text-gray-900">
                                                {s.prospect?.name || 'Unknown Prospect'}
                                            </span>
                                            {s.unit && (
                                                <span className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-semibold">
                                                    Unit #{s.unit.unit_number}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {new Date(s.showing_date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                            {' · '}
                                            {s.start_time?.slice(0, 5)} – {s.end_time?.slice(0, 5)}
                                        </p>
                                    </div>
                                    <span className="text-[10px] font-bold px-2 py-1 bg-blue-100 text-blue-700 rounded-full capitalize">
                                        {s.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LeasingDashboard;
