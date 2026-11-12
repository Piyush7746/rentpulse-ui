import React, { useState, useEffect, useMemo } from 'react';
import {
    Archive, Search, Plus, RefreshCw, Grid3X3, LayoutList, Layers, ChevronRight
} from 'lucide-react';
import Button from '../Common/Button';
import { storageService } from '../../backend/services/storage';
import BulkCreateModal from '../Parking/BulkCreateModal';
import Modal from '../Common/Modal';

const STATUS_CONFIG = {
    available: { label: 'Available', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
    assigned:  { label: 'Assigned',  bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    dot: 'bg-blue-500' },
    reserved:  { label: 'Reserved',  bg: 'bg-amber-50',   text: 'text-amber-700',   border: 'border-amber-200',   dot: 'bg-amber-500' },
    inactive:  { label: 'Inactive',  bg: 'bg-gray-50',    text: 'text-gray-500',    border: 'border-gray-200',    dot: 'bg-gray-400' },
};

const SIZE_LABELS = { small: 'S', medium: 'M', large: 'L', 'extra-large': 'XL' };

const KpiCard = ({ label, value, color = 'gray' }) => {
    const colors = {
        blue: 'from-blue-50/60 to-white border-blue-100',
        emerald: 'from-emerald-50/60 to-white border-emerald-100',
        amber: 'from-amber-50/60 to-white border-amber-100',
        gray: 'from-gray-50 to-white border-gray-200',
    };
    return (
        <div className={`p-4 bg-gradient-to-br ${colors[color]} rounded-2xl border shadow-2xs`}>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{label}</p>
            <p className="text-2xl font-black text-gray-900 mt-1">{value}</p>
        </div>
    );
};

const StorageView = ({ property, isReadOnly }) => {
    const [lockers, setLockers] = useState([]);
    const [summary, setSummary] = useState({ total: 0, assigned: 0, available: 0, reserved: 0 });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [viewMode, setViewMode] = useState('grid');
    const [isBulkOpen, setIsBulkOpen] = useState(false);
    const [selectedLocker, setSelectedLocker] = useState(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [confirmReleaseLocker, setConfirmReleaseLocker] = useState(null);

    const load = async () => {
        if (!property?.id) return;
        setLoading(true);
        try {
            const result = await storageService.fetchLockers({ propertyId: property.id });
            setLockers(result.lockers || []);
            setSummary(result.summary || {});
        } catch (err) {
            console.error('Failed to load storage:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [property?.id]);

    const filtered = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return lockers.filter(l => {
            const assignment = l.active_assignment?.[0];
            const tenantName = assignment?.tenant?.name?.toLowerCase() || '';
            const unitNum = assignment?.unit?.unit_number?.toLowerCase() || '';
            const matchSearch = !q || l.locker_id.toLowerCase().includes(q) || tenantName.includes(q) || unitNum.includes(q);
            const matchStatus = statusFilter === 'all' || l.status === statusFilter;
            return matchSearch && matchStatus;
        });
    }, [lockers, searchQuery, statusFilter]);

    const handleRelease = async () => {
        if (!confirmReleaseLocker) return;
        try {
            await storageService.releaseLocker(confirmReleaseLocker.id);
            setConfirmReleaseLocker(null);
            setIsDetailOpen(false); // Close details modal if open
            load();
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Archive className="h-6 w-6 text-primary-600" />
                        Storage Management
                    </h2>
                    <p className="text-gray-500 text-sm">Manage all storage lockers for {property?.title}</p>
                </div>
                {!isReadOnly && (
                    <Button onClick={() => setIsBulkOpen(true)}>
                        <Layers className="w-4 h-4 mr-2" />
                        Bulk Create
                    </Button>
                )}
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <KpiCard label="Total Lockers" value={summary.total} />
                <KpiCard label="Assigned" value={summary.assigned} color="blue" />
                <KpiCard label="Available" value={summary.available} color="emerald" />
                <KpiCard label="Reserved" value={summary.reserved} color="amber" />
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-2xl border border-gray-200 shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search locker ID, unit, tenant..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl"
                >
                    <option value="all">All Statuses</option>
                    {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                        <option key={k} value={k}>{v.label}</option>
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
                <div className="p-12 text-center"><RefreshCw className="h-8 w-8 animate-spin text-primary-500 mx-auto mb-2" /><p className="text-gray-500">Loading storage...</p></div>
            ) : filtered.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-gray-200">
                    <Archive className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-gray-900">No Storage Lockers</h3>
                    <p className="text-gray-500 mt-1">Use Bulk Create to add lockers quickly.</p>
                </div>
            ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                    {filtered.map(locker => {
                        const cfg = STATUS_CONFIG[locker.status] || STATUS_CONFIG.available;
                        const assignment = locker.active_assignment?.[0];
                        return (
                            <div
                                key={locker.id}
                                onClick={() => { setSelectedLocker(locker); setIsDetailOpen(true); }}
                                className={`cursor-pointer p-3 rounded-2xl border ${cfg.bg} ${cfg.border} hover:shadow-md transition-all flex flex-col gap-1`}
                            >
                                <div className="flex justify-between items-start">
                                    <span className="font-black text-sm text-gray-900">{locker.locker_id}</span>
                                    {locker.size && <span className="text-[10px] font-bold text-gray-500 bg-white/70 px-1.5 py-0.5 rounded-lg">{SIZE_LABELS[locker.size] || locker.size}</span>}
                                </div>
                                <div className={`text-[10px] font-bold uppercase tracking-wider ${cfg.text} flex items-center gap-1`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                                    {cfg.label}
                                </div>
                                {assignment && (
                                    <div className="text-[10px] text-gray-500 truncate">
                                        {assignment.unit?.unit_number ? `Unit ${assignment.unit.unit_number}` : assignment.tenant?.name || '—'}
                                    </div>
                                )}
                                {locker.location && <div className="text-[10px] text-gray-400">{locker.location}</div>}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden divide-y divide-gray-100">
                    {filtered.map(locker => {
                        const cfg = STATUS_CONFIG[locker.status] || STATUS_CONFIG.available;
                        const assignment = locker.active_assignment?.[0];
                        return (
                            <div key={locker.id} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${cfg.dot}`} />
                                    <div>
                                        <p className="font-bold text-sm text-gray-900">{locker.locker_id}</p>
                                        <p className="text-xs text-gray-500">{locker.location || '—'} {locker.size ? `· ${locker.size}` : ''}</p>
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
                                    {!isReadOnly && locker.status === 'assigned' && (
                                        <button
                                            onClick={() => handleRelease(locker)}
                                            className="text-xs text-amber-600 font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            Release
                                        </button>
                                    )}
                                    <ChevronRight className="h-4 w-4 text-gray-300 group-hover:text-primary-500 transition-colors" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Bulk Create Modal */}
            {isBulkOpen && (
                <BulkCreateModal type="storage" property={property} isOpen={isBulkOpen} onClose={() => setIsBulkOpen(false)} onRefresh={load} />
            )}

            {/* Detail Modal */}
            {isDetailOpen && selectedLocker && (
                <Modal isOpen={isDetailOpen} onClose={() => setIsDetailOpen(false)} title={`Storage Locker — ${selectedLocker.locker_id}`} size="md">
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3 text-sm">
                            <div className="bg-gray-50 p-3 rounded-xl"><span className="text-xs text-gray-500 block">Location</span><span className="font-bold">{selectedLocker.location || '—'}</span></div>
                            <div className="bg-gray-50 p-3 rounded-xl"><span className="text-xs text-gray-500 block">Size</span><span className="font-bold capitalize">{selectedLocker.size || '—'}</span></div>
                            <div className="bg-gray-50 p-3 rounded-xl">
                                <span className="text-xs text-gray-500 block">Status</span>
                                <span className={`font-bold capitalize ${selectedLocker.status === 'available' ? 'text-emerald-600' : 'text-blue-600'}`}>{selectedLocker.status}</span>
                            </div>
                            {selectedLocker.monthly_fee && <div className="bg-gray-50 p-3 rounded-xl"><span className="text-xs text-gray-500 block">Monthly Fee</span><span className="font-bold">${selectedLocker.monthly_fee}</span></div>}
                        </div>
                        {selectedLocker.active_assignment?.[0] && (
                            <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                                <p className="text-sm font-semibold text-blue-700">Currently Assigned</p>
                                <p className="text-sm">Unit {selectedLocker.active_assignment[0].unit?.unit_number || '—'}</p>
                                <p className="text-sm text-gray-600">{selectedLocker.active_assignment[0].tenant?.name || '—'}</p>
                                {!isReadOnly && (
                                    <Button variant="outline" size="sm" className="mt-3 text-red-600 border-red-200 hover:border-red-600 hover:text-red-700" onClick={() => setConfirmReleaseLocker(selectedLocker)}>
                                        Release Locker
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                </Modal>
            )}

            <Modal
                isOpen={!!confirmReleaseLocker}
                onClose={() => setConfirmReleaseLocker(null)}
                title="Confirm Release"
                maxWidth="max-w-md"
                footer={
                    <div className="flex justify-end gap-3 w-full">
                        <Button variant="secondary" onClick={() => setConfirmReleaseLocker(null)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={handleRelease}>
                            Release Locker
                        </Button>
                    </div>
                }
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                        Are you sure you want to release locker <strong>{confirmReleaseLocker?.locker_id}</strong>?
                    </p>
                    <p className="text-sm text-gray-500">
                        This action will mark the locker as available and end the current assignment.
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default StorageView;
