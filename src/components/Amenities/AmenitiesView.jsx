import React, { useState, useEffect, useMemo } from 'react';
import {
    Sparkles, Plus, RefreshCw, Search, Calendar, Users,
    DollarSign, Clock, CheckCircle2, XCircle, AlertTriangle,
    Settings, ChevronRight, LayoutList, Grid3X3, Wrench,
    CalendarX, Star
} from 'lucide-react';
import Button from '../Common/Button';
import { amenitiesService } from '../../backend/services/amenities';
import AmenityFormModal from './AmenityFormModal';
import ReservationFormModal from './ReservationFormModal';
import BlockoutModal from './BlockoutModal';

const AMENITY_TYPE_ICONS = {
    gym: '🏋️',
    pool: '🏊',
    party_room: '🎉',
    guest_suite: '🛏️',
    meeting_room: '📋',
    rooftop: '🌇',
    bbq_area: '🔥',
    clubhouse: '🏠',
    sports: '⚽',
    other: '✨',
};

const AMENITY_TYPE_LABELS = {
    gym: 'Gym',
    pool: 'Pool',
    party_room: 'Party Room',
    guest_suite: 'Guest Suite',
    meeting_room: 'Meeting Room',
    rooftop: 'Rooftop',
    bbq_area: 'BBQ Area',
    clubhouse: 'Clubhouse',
    sports: 'Sports',
    other: 'Other',
};

const STATUS_CONFIG = {
    available: { label: 'Available', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' },
    temporarily_unavailable: { label: 'Temp. Unavailable', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
    under_maintenance: { label: 'Maintenance', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' },
    inactive: { label: 'Inactive', bg: 'bg-gray-50', text: 'text-gray-500', border: 'border-gray-200', dot: 'bg-gray-400' },
};

const RESERVATION_STATUS_CONFIG = {
    pending: { label: 'Pending', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    confirmed: { label: 'Confirmed', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    cancelled: { label: 'Cancelled', bg: 'bg-gray-50', text: 'text-gray-500', border: 'border-gray-200' },
    completed: { label: 'Completed', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    rejected: { label: 'Rejected', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
    no_show: { label: 'No Show', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
};

const KpiCard = ({ label, value, sub, color = 'gray' }) => {
    const colors = {
        blue: 'from-blue-50/60 to-white border-blue-100 text-blue-600',
        emerald: 'from-emerald-50/60 to-white border-emerald-100 text-emerald-600',
        amber: 'from-amber-50/60 to-white border-amber-100 text-amber-600',
        purple: 'from-purple-50/60 to-white border-purple-100 text-purple-600',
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

const AmenitiesView = ({ property }) => {
    const [amenities, setAmenities] = useState([]);
    const [reservations, setReservations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('amenities'); // 'amenities' | 'calendar'
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [viewMode, setViewMode] = useState('grid');
    const [selectedAmenity, setSelectedAmenity] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isReservationOpen, setIsReservationOpen] = useState(false);
    const [isBlockoutOpen, setIsBlockoutOpen] = useState(false);
    const [editingAmenity, setEditingAmenity] = useState(null);
    const [selectedReservation, setSelectedReservation] = useState(null);

    const load = async () => {
        if (!property?.id) return;
        setLoading(true);
        try {
            const [ams, res] = await Promise.all([
                amenitiesService.fetchAmenities(property.id),
                amenitiesService.fetchReservations({ propertyId: property.id }),
            ]);
            setAmenities(ams);
            setReservations(res);
        } catch (err) {
            console.error('Failed to load amenities:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [property?.id]);

    const stats = useMemo(() => ({
        total: amenities.length,
        available: amenities.filter(a => a.status === 'available').length,
        unavailable: amenities.filter(a => a.status !== 'available').length,
        upcoming: reservations.filter(r => r.status === 'confirmed' && new Date(r.start_time) > new Date()).length,
        pending: reservations.filter(r => r.status === 'pending').length,
    }), [amenities, reservations]);

    const filteredAmenities = useMemo(() => {
        const q = searchQuery.toLowerCase();
        return amenities.filter(a => {
            const matchSearch = !q || a.name.toLowerCase().includes(q) || a.type.toLowerCase().includes(q);
            const matchStatus = statusFilter === 'all' || a.status === statusFilter;
            return matchSearch && matchStatus;
        });
    }, [amenities, searchQuery, statusFilter]);

    const filteredReservations = useMemo(() => {
        return reservations.filter(r => {
            const tenantName = r.tenant?.name || (r.notes && typeof r.notes === 'string' && r.notes.startsWith('Tenant:') ? r.notes.split('\n')[0].replace('Tenant: ', '') : 'Tenant');
            const amenityName = r.amenity?.name || '';
            const matchSearch = amenityName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                tenantName.toLowerCase().includes(searchQuery.toLowerCase());
            const matchStatus = statusFilter === 'all' || r.status === statusFilter;
            return matchSearch && matchStatus;
        });
    }, [reservations, searchQuery, statusFilter]);

    const upcomingReservations = useMemo(() =>
        reservations
            .filter(r => ['pending', 'confirmed'].includes(r.status) && new Date(r.end_time) > new Date())
            .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))
            .slice(0, 10),
        [reservations]
    );

    const handleAmenitySave = async (data) => {
        try {
            if (editingAmenity) {
                const updated = await amenitiesService.updateAmenity(editingAmenity.id, data);
                setAmenities(prev => prev.map(a => a.id === updated.id ? updated : a));
            } else {
                const created = await amenitiesService.createAmenity({ ...data, property_id: property.id });
                setAmenities(prev => [...prev, created]);
            }
            setIsFormOpen(false);
            setEditingAmenity(null);
        } catch (err) {
            alert(err.message);
        }
    };

    const handleReservationStatusUpdate = async (reservationId, status, depositStatus) => {
        try {
            const updates = { status };
            if (depositStatus) updates.deposit_status = depositStatus;
            const updated = await amenitiesService.updateReservationStatus(reservationId, updates);
            setReservations(prev => prev.map(r => r.id === updated.id ? updated : r));
        } catch (err) {
            alert(err.message);
        }
    };

    const handleBlockoutSave = async (data) => {
        try {
            await amenitiesService.createBlockout(selectedAmenity.id, data);
            setIsBlockoutOpen(false);
            setSelectedAmenity(null);
        } catch (err) {
            alert(err.message);
        }
    };

    const formatDateTime = (iso) => {
        const d = new Date(iso);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + 
               ' · ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="h-9 w-9 bg-indigo-50 rounded-2xl flex items-center justify-center">
                        <Sparkles className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Amenities</h3>
                        <p className="text-xs text-gray-500">{property?.name} · {stats.total} amenities</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={load} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                        <RefreshCw className="h-4 w-4 text-gray-500" />
                    </button>
                    <Button
                        onClick={() => { setEditingAmenity(null); setIsFormOpen(true); }}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
                    >
                        <Plus className="h-3.5 w-3.5" />
                        Add Amenity
                    </Button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <KpiCard label="Total Amenities" value={stats.total} color="blue" />
                <KpiCard label="Available" value={stats.available} color="emerald" />
                <KpiCard label="Upcoming Reservations" value={stats.upcoming} color="purple" />
                <KpiCard label="Pending Approvals" value={stats.pending} color="amber" sub={stats.pending > 0 ? 'Review needed' : 'All clear'} />
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
                {[{ id: 'amenities', label: 'Amenities' }, { id: 'calendar', label: 'Reservations' }].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            activeTab === tab.id
                                ? 'bg-white text-gray-900 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'amenities' && (
                <div className="space-y-4">
                    {/* Filters */}
                    <div className="flex items-center gap-2">
                        <div className="relative flex-1 max-w-xs">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search amenities…"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none"
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                            className="text-xs border border-gray-200 rounded-xl px-3 py-2 bg-white focus:ring-2 focus:ring-indigo-200 outline-none"
                        >
                            <option value="all">All Status</option>
                            <option value="available">Available</option>
                            <option value="temporarily_unavailable">Temp. Unavailable</option>
                            <option value="under_maintenance">Maintenance</option>
                            <option value="inactive">Inactive</option>
                        </select>
                        <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl">
                            <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-gray-400'}`}>
                                <Grid3X3 className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm' : 'text-gray-400'}`}>
                                <LayoutList className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>

                    {/* Amenity Grid / List */}
                    {filteredAmenities.length === 0 ? (
                        <div className="text-center py-16 text-gray-400">
                            <Sparkles className="h-10 w-10 mx-auto mb-2 opacity-30" />
                            <p className="font-medium text-sm">No amenities configured</p>
                            <p className="text-xs mt-1">Click "Add Amenity" to get started</p>
                        </div>
                    ) : viewMode === 'grid' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredAmenities.map(amenity => {
                                const sc = STATUS_CONFIG[amenity.status] || STATUS_CONFIG.inactive;
                                const icon = AMENITY_TYPE_ICONS[amenity.type] || '✨';
                                const label = AMENITY_TYPE_LABELS[amenity.type] || amenity.type;
                                const amenityRes = reservations.filter(r => r.amenity_id === amenity.id && r.status === 'confirmed' && new Date(r.start_time) > new Date());
                                return (
                                    <div key={amenity.id} className="bg-white rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-shadow p-5 space-y-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{icon}</span>
                                                <div>
                                                    <p className="font-bold text-gray-900 text-sm">{amenity.name}</p>
                                                    <p className="text-[10px] text-gray-400 uppercase tracking-wider">{label}</p>
                                                </div>
                                            </div>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${sc.bg} ${sc.text} ${sc.border} flex items-center gap-1`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                                {sc.label}
                                            </span>
                                        </div>
                                        
                                        <div className="grid grid-cols-3 gap-2 text-center">
                                            <div className="p-2 bg-gray-50 rounded-xl">
                                                <Users className="h-3 w-3 mx-auto text-gray-400 mb-0.5" />
                                                <p className="text-[10px] text-gray-400">Cap.</p>
                                                <p className="text-xs font-bold text-gray-800">{amenity.capacity || '—'}</p>
                                            </div>
                                            <div className="p-2 bg-gray-50 rounded-xl">
                                                <DollarSign className="h-3 w-3 mx-auto text-gray-400 mb-0.5" />
                                                <p className="text-[10px] text-gray-400">Fee</p>
                                                <p className="text-xs font-bold text-gray-800">{amenity.fee > 0 ? `$${amenity.fee}` : 'Free'}</p>
                                            </div>
                                            <div className="p-2 bg-gray-50 rounded-xl">
                                                <Calendar className="h-3 w-3 mx-auto text-gray-400 mb-0.5" />
                                                <p className="text-[10px] text-gray-400">Upcoming</p>
                                                <p className="text-xs font-bold text-gray-800">{amenityRes.length}</p>
                                            </div>
                                        </div>

                                        {amenity.location && (
                                            <p className="text-[10px] text-gray-400">📍 {amenity.location}</p>
                                        )}

                                        <div className="flex items-center gap-2 pt-1 border-t border-gray-50">
                                            <button
                                                onClick={() => { setEditingAmenity(amenity); setIsFormOpen(true); }}
                                                className="flex-1 text-xs text-center py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl transition-colors font-medium"
                                            >
                                                <Settings className="h-3 w-3 inline mr-1" />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => { setSelectedAmenity(amenity); setIsBlockoutOpen(true); }}
                                                className="flex-1 text-xs text-center py-1.5 bg-gray-50 hover:bg-amber-50 text-gray-600 hover:text-amber-700 rounded-xl transition-colors font-medium"
                                            >
                                                <CalendarX className="h-3 w-3 inline mr-1" />
                                                Blockout
                                            </button>
                                            <button
                                                onClick={() => { setSelectedAmenity(amenity); setIsReservationOpen(true); }}
                                                className="flex-1 text-xs text-center py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl transition-colors font-medium"
                                            >
                                                <Plus className="h-3 w-3 inline mr-1" />
                                                Reserve
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50">
                            {filteredAmenities.map(amenity => {
                                const sc = STATUS_CONFIG[amenity.status] || STATUS_CONFIG.inactive;
                                const icon = AMENITY_TYPE_ICONS[amenity.type] || '✨';
                                return (
                                    <div key={amenity.id} className="flex items-center justify-between px-5 py-3 hover:bg-gray-50/50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <span className="text-xl">{icon}</span>
                                            <div>
                                                <p className="text-sm font-bold text-gray-900">{amenity.name}</p>
                                                <p className="text-xs text-gray-400">{amenity.location || AMENITY_TYPE_LABELS[amenity.type]}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <span className="text-xs text-gray-500">{amenity.capacity ? `${amenity.capacity} ppl` : ''}</span>
                                            <span className="text-xs font-semibold text-gray-700">{amenity.fee > 0 ? `$${amenity.fee}` : 'Free'}</span>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${sc.bg} ${sc.text} ${sc.border}`}>{sc.label}</span>
                                            <button onClick={() => { setEditingAmenity(amenity); setIsFormOpen(true); }} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
                                                <Settings className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'calendar' && (
                <div className="space-y-4">
                    {/* Section Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h4 className="text-base font-bold text-gray-900">Reservations</h4>
                            <p className="text-xs text-gray-400 mt-0.5">{upcomingReservations.length} upcoming · pending approval may need action</p>
                        </div>
                    </div>

                    {upcomingReservations.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-gray-100 text-center py-16">
                            <div className="h-12 w-12 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
                                <Calendar className="h-6 w-6 text-indigo-400" />
                            </div>
                            <p className="text-sm font-semibold text-gray-700">No upcoming reservations</p>
                            <p className="text-xs text-gray-400 mt-1">Reservations will appear here once booked</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {upcomingReservations.map(r => {
                                const sc = RESERVATION_STATUS_CONFIG[r.status] || RESERVATION_STATUS_CONFIG.pending;
                                const amenityIcon = AMENITY_TYPE_ICONS[r.amenity?.type] || '✨';
                                const startDate = new Date(r.start_time);
                                const endDate = new Date(r.end_time);
                                const isMultiDay = startDate.toDateString() !== endDate.toDateString();

                                return (
                                    <div key={r.id} className="bg-white rounded-2xl border border-gray-100 hover:border-indigo-100 hover:shadow-sm transition-all overflow-hidden group">
                                        {/* Top bar with status color accent */}
                                        <div className={`h-1 w-full ${r.status === 'confirmed' ? 'bg-emerald-400' : r.status === 'pending' ? 'bg-amber-400' : r.status === 'rejected' ? 'bg-red-400' : 'bg-gray-300'}`} />

                                        <div className="p-4">
                                            {/* Row 1: Amenity + Status + Actions */}
                                            <div className="flex items-start justify-between gap-3 mb-3">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className="h-10 w-10 bg-indigo-50 rounded-xl flex items-center justify-center text-lg flex-shrink-0">
                                                        {amenityIcon}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-bold text-gray-900 truncate">{r.amenity?.name || 'Unknown Amenity'}</p>
                                                        {r.amenity?.location && (
                                                            <p className="text-[11px] text-gray-400 truncate">📍 {r.amenity.location}</p>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${sc.bg} ${sc.text} ${sc.border}`}>
                                                        {sc.label}
                                                    </span>
                                                    {r.status === 'pending' && (
                                                        <div className="flex gap-1">
                                                            <button
                                                                onClick={() => handleReservationStatusUpdate(r.id, 'confirmed')}
                                                                className="flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition-colors text-[11px] font-semibold"
                                                                title="Approve"
                                                            >
                                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                                Approve
                                                            </button>
                                                            <button
                                                                onClick={() => handleReservationStatusUpdate(r.id, 'rejected')}
                                                                className="flex items-center gap-1 px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg transition-colors text-[11px] font-semibold"
                                                                title="Reject"
                                                            >
                                                                <XCircle className="h-3.5 w-3.5" />
                                                                Reject
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Row 2: Details grid */}
                                            <div className="grid grid-cols-3 gap-2">
                                                {/* Date & Time */}
                                                <div className="bg-gray-50 rounded-xl p-3">
                                                    <div className="flex items-center gap-1.5 mb-1">
                                                        <Calendar className="h-3 w-3 text-indigo-400" />
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Date</p>
                                                    </div>
                                                    <p className="text-xs font-bold text-gray-900">
                                                        {startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                        {isMultiDay && (
                                                            <span className="text-gray-400"> – {endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                                        )}
                                                    </p>
                                                    <p className="text-[11px] text-gray-500 mt-0.5">
                                                        {startDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                                                        {' – '}
                                                        {endDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                                                    </p>
                                                </div>

                                                {/* Unit */}
                                                <div className="bg-gray-50 rounded-xl p-3">
                                                    <div className="flex items-center gap-1.5 mb-1">
                                                        <Star className="h-3 w-3 text-indigo-400" />
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Unit</p>
                                                    </div>
                                                    <p className="text-xs font-bold text-gray-900">
                                                        {r.unit?.unit_number ? `Unit ${r.unit.unit_number}` : '—'}
                                                    </p>
                                                    <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                                                        {r.tenant?.name || 'Tenant'}
                                                    </p>
                                                </div>

                                                {/* Fee */}
                                                <div className="bg-gray-50 rounded-xl p-3">
                                                    <div className="flex items-center gap-1.5 mb-1">
                                                        <DollarSign className="h-3 w-3 text-indigo-400" />
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Fee</p>
                                                    </div>
                                                    <p className="text-xs font-bold text-gray-900">
                                                        {r.fee_amount > 0 ? `$${r.fee_amount}` : 'Free'}
                                                    </p>
                                                    <p className="text-[11px] text-gray-500 mt-0.5">
                                                        {r.deposit_amount > 0 ? `$${r.deposit_amount} deposit` : 'No deposit'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Modals */}
            {isFormOpen && (
                <AmenityFormModal
                    amenity={editingAmenity}
                    property={property}
                    onSave={handleAmenitySave}
                    onClose={() => { setIsFormOpen(false); setEditingAmenity(null); }}
                />
            )}

            {isReservationOpen && selectedAmenity && (
                <ReservationFormModal
                    amenity={selectedAmenity}
                    property={property}
                    onSave={async (data) => {
                        try {
                            await amenitiesService.createReservation({ ...data, property_id: property.id, amenity_id: selectedAmenity.id });
                            // Refetch reservations so the new row is populated with amenity and unit joins
                            amenitiesService.fetchReservations({ propertyId: property.id }).then(setReservations).catch(() => {});
                            setIsReservationOpen(false);
                            setSelectedAmenity(null);
                        } catch (err) {
                            alert(err.message);
                        }
                    }}
                    onClose={() => { setIsReservationOpen(false); setSelectedAmenity(null); }}
                />
            )}

            {isBlockoutOpen && selectedAmenity && (
                <BlockoutModal
                    amenity={selectedAmenity}
                    onSave={handleBlockoutSave}
                    onClose={() => { setIsBlockoutOpen(false); setSelectedAmenity(null); }}
                />
            )}
        </div>
    );
};

export default AmenitiesView;
