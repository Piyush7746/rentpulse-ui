import React, { useState, useEffect, useMemo } from 'react';
import {
    Car, Search, Plus, RefreshCw, Filter, CheckCircle2,
    XCircle, Clock, AlertTriangle, ChevronRight, Grid3X3,
    LayoutList, Download, Layers, Wrench
} from 'lucide-react';
import Button from '../Common/Button';
import { parkingService } from '../../backend/services/parking';
import ParkingAssignModal from './ParkingAssignModal';
import BulkCreateModal from './BulkCreateModal';

const STATUS_CONFIG = {
    available: { label: 'Available', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
    assigned:  { label: 'Assigned',  bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    dot: 'bg-blue-500' },
    reserved:  { label: 'Reserved',  bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   dot: 'bg-amber-500' },
    inactive:  { label: 'Inactive',  bg: 'bg-gray-50',    text: 'text-gray-500',    border: 'border-gray-200',    dot: 'bg-gray-400' },
};

const TYPE_ICONS = { outdoor: '🌳', underground: '🏗️', garage: '🚗', covered: '⛱️', accessible: '♿', visitor: '👤', other: '📍' };

const KpiCard = ({ label, value, sub, color = 'gray' }) => {
    const colors = {
        blue: 'from-blue-50/60 to-white border-blue-100 text-blue-600',
        emerald: 'from-emerald-50/60 to-white border-emerald-100 text-emerald-600',
        amber: 'from-amber-50/60 to-white border-amber-100 text-amber-600',
        gray: 'from-gray-50 to-white border-gray-200 text-gray-500',
    };
    return (
        <div className={`p-4 bg-gradient-to-br ${colors[color]} rounded-2xl border shadow-2xs`}>
            <p className="text-[10px] font-bold uppercase tracking-wider opacity-70">{label}</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{value}</p>
            {sub && <p className="text-[10px] text-gray-500 mt-0.5">{sub}</p>}
        </div>
    );
};

const ParkingView = ({ property, isReadOnly }) => {
    const [spaces, setSpaces] = useState([]);
    const [summary, setSummary] = useState({ total: 0, assigned: 0, available: 0, visitor: 0 });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
    const [selectedSpace, setSelectedSpace] = useState(null);
    const [isAssignOpen, setIsAssignOpen] = useState(false);
    const [isBulkOpen, setIsBulkOpen] = useState(false);

    const load = async () => {
        if (!property?.id) return;
        setLoading(true);
        try {
            const result = await parkingService.fetchSpaces({ propertyId: property.id });
            setSpaces(result.spaces || []);
            setSummary(result.summary || {});
        } catch (err) {
            console.error('Failed to load parking:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [property?.id]);

    const filtered = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return spaces.filter(s => {
            const assignment = s.active_assignment?.[0];
            const tenantName = assignment?.tenant?.name?.toLowerCase() || '';
            const unitNum = assignment?.unit?.unit_number?.toLowerCase() || '';
            const matchSearch = !q || s.space_id.toLowerCase().includes(q) || tenantName.includes(q) || unitNum.includes(q);
            const matchStatus = statusFilter === 'all' || s.status === statusFilter;
            const matchType = typeFilter === 'all' || s.type === typeFilter;
            return matchSearch && matchStatus && matchType;
        });
    }, [spaces, searchQuery, statusFilter, typeFilter]);

    const handleRelease = async (space) => {
        if (!window.confirm(`Release ${space.space_id}? The space will become Available.`)) return;
        try {
            await parkingService.releaseSpace(space.id);
            load();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Car className="h-6 w-6 text-primary-600" />
                        Parking Management
                    </h2>
                    <p className="text-gray-500 text-sm">Manage all parking spaces for {property?.title}</p>
                </div>
                {!isReadOnly && (
                    <div className="flex gap-2 flex-wrap">
                        <Button variant="outline" onClick={() => setIsBulkOpen(true)}>
                            <Layers className="w-4 h-4 mr-2" />
                            Bulk Create
                        </Button>
                        <Button onClick={() => { setSelectedSpace(null); setIsAssignOpen(true); }}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Space
                        </Button>
                    </div>
                )}
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <KpiCard label="Total Spaces" value={summary.total} color="gray" />
                <KpiCard label="Assigned" value={summary.assigned} sub={`${summary.total ? Math.round(summary.assigned / summary.total * 100) : 0}%`} color="blue" />
                <KpiCard label="Available" value={summary.available} color="emerald" />
                <KpiCard label="Visitor" value={summary.visitor} color="amber" />
            </div>

            {/* Filters + View Toggle */}
            <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-2xl border border-gray-200 shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search space ID, unit, tenant..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:border-primary-500"
                >
                    <option value="all">All Statuses</option>
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
                    ))}
                </select>
                <select
                    value={typeFilter}
                    onChange={e => setTypeFilter(e.target.value)}
                    className="px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:border-primary-500"
                >
                    <option value="all">All Types</option>
                    {['outdoor','underground','garage','covered','accessible','visitor','other'].map(t => (
                        <option key={t} value={t} className="capitalize">{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                    ))}
                </select>
                <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg shrink-0">
                    <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-500'}`}><Grid3X3 className="h-4 w-4" /></button>
                    <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm' : 'text-gray-500'}`}><LayoutList className="h-4 w-4" /></button>
                </div>
                <button onClick={load} className="p-2 hover:bg-gray-100 rounded-xl text-gray-500 transition-colors" title="Refresh">
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            {/* Content */}
            {loading ? (
                <div className="p-12 text-center"><RefreshCw className="h-8 w-8 animate-spin text-primary-500 mx-auto mb-2" /><p className="text-gray-500">Loading parking...</p></div>
            ) : filtered.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-gray-200">
                    <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-gray-900">No Parking Spaces</h3>
                    <p className="text-gray-500 mt-1">Use Bulk Create to add spaces quickly.</p>
                </div>
            ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {filtered.map(space => {
                        const cfg = STATUS_CONFIG[space.status] || STATUS_CONFIG.available;
                        const assignment = space.active_assignment?.[0];
                        return (
                            <div
                                key={space.id}
                                onClick={() => { setSelectedSpace(space); setIsAssignOpen(true); }}
                                className={`cursor-pointer p-3 rounded-2xl border ${cfg.bg} ${cfg.border} hover:shadow-md transition-all flex flex-col gap-1`}
                            >
                                <div className="flex justify-between items-start">
                                    <span className="font-black text-sm text-gray-900">{space.space_id}</span>
                                    <span className="text-base">{TYPE_ICONS[space.type] || '📍'}</span>
                                </div>
                                <div className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${cfg.text}`}>
                                    <span className={`inline-block w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                                    {cfg.label}
                                </div>
                                {assignment && (
                                    <div className="text-[10px] text-gray-500 truncate">
                                        {assignment.unit?.unit_number ? `Unit ${assignment.unit.unit_number}` : assignment.tenant?.name || '—'}
                                    </div>
                                )}
                                {space.monthly_fee && (
                                    <div className="text-[10px] text-gray-400">${space.monthly_fee}/mo</div>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden divide-y divide-gray-100">
                    {filtered.map(space => {
                        const cfg = STATUS_CONFIG[space.status] || STATUS_CONFIG.available;
                        const assignment = space.active_assignment?.[0];
                        return (
                            <div key={space.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${cfg.dot}`} />
                                    <div>
                                        <p className="font-bold text-sm text-gray-900">{space.space_id}</p>
                                        <p className="text-xs text-gray-500 capitalize">{space.type} {space.level ? `· Level ${space.level}` : ''}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    {assignment ? (
                                        <div className="text-right hidden sm:block">
                                            <p className="text-sm font-semibold text-gray-700">{assignment.unit?.unit_number ? `Unit ${assignment.unit.unit_number}` : '—'}</p>
                                            <p className="text-xs text-gray-500">{assignment.tenant?.name || '—'}</p>
                                        </div>
                                    ) : (
                                        <span className={`text-xs font-bold ${cfg.text} hidden sm:inline`}>{cfg.label}</span>
                                    )}
                                    {!isReadOnly && space.status === 'assigned' && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handleRelease(space); }}
                                            className="text-xs text-amber-600 hover:text-amber-800 font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            Release
                                        </button>
                                    )}
                                    {!isReadOnly && space.status === 'available' && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setSelectedSpace(space); setIsAssignOpen(true); }}
                                            className="text-xs text-emerald-600 hover:text-emerald-800 font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            Assign
                                        </button>
                                    )}
                                    <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-primary-500 transition-colors" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Assign Modal */}
            {isAssignOpen && (
                <ParkingAssignModal
                    space={selectedSpace}
                    property={property}
                    isOpen={isAssignOpen}
                    onClose={() => { setIsAssignOpen(false); setSelectedSpace(null); }}
                    onRefresh={load}
                    isReadOnly={isReadOnly}
                />
            )}

            {/* Bulk Create Modal */}
            {isBulkOpen && (
                <BulkCreateModal
                    type="parking"
                    property={property}
                    isOpen={isBulkOpen}
                    onClose={() => setIsBulkOpen(false)}
                    onRefresh={load}
                />
            )}
        </div>
    );
};

export default ParkingView;
