import React, { useState, useEffect, useCallback } from 'react';
import {
    Calendar, Plus, RefreshCw, AlertCircle, Clock, User,
    Home, CheckCircle2, XCircle, MinusCircle, ChevronLeft,
    ChevronRight, Save, Trash2
} from 'lucide-react';
import Button from '../Common/Button';
import Modal from '../Common/Modal';
import { showingsService } from '../../backend/services/showings';
import { prospectsService } from '../../backend/services/prospects';
import { unitsService } from '../../backend/services/units';

const STATUS_CONFIG = {
    scheduled: { label: 'Scheduled', color: 'bg-blue-100 text-blue-700 border-blue-200', Icon: Clock },
    completed: { label: 'Completed', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', Icon: CheckCircle2 },
    cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500 border-gray-200', Icon: XCircle },
    no_show: { label: 'No Show', color: 'bg-red-100 text-red-700 border-red-200', Icon: MinusCircle },
};

const HOURS = Array.from({ length: 24 }, (_, i) => {
    const h = String(i).padStart(2, '0');
    return [`${h}:00`, `${h}:30`];
}).flat();

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getWeekDates(baseDate) {
    const d = new Date(baseDate);
    const day = d.getDay();
    d.setDate(d.getDate() - day);
    return Array.from({ length: 7 }, (_, i) => {
        const dd = new Date(d);
        dd.setDate(dd.getDate() + i);
        return dd;
    });
}

function toDateStr(date) {
    return date.toISOString().split('T')[0];
}

const emptyForm = {
    unit_id: '',
    prospect_id: '',
    showing_date: new Date().toISOString().split('T')[0],
    start_time: '10:00',
    end_time: '10:30',
    notes: '',
};

const ShowingsCalendar = ({ property }) => {
    const [showings, setShowings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);

    // Calendar navigation
    const [currentWeekBase, setCurrentWeekBase] = useState(new Date());
    const weekDates = getWeekDates(currentWeekBase);
    const startDate = toDateStr(weekDates[0]);
    const endDate = toDateStr(weekDates[6]);

    // Modals
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedShowing, setSelectedShowing] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    // Form + supporting data
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState(null);
    const [prospects, setProspects] = useState([]);
    const [units, setUnits] = useState([]);

    const load = useCallback(async () => {
        if (!property?.id) return;
        setLoading(true);
        setError(null);
        try {
            const data = await showingsService.list({
                propertyId: property.id,
                startDate,
                endDate,
            });
            setShowings(data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [property?.id, startDate, endDate]);

    useEffect(() => { load(); }, [load]);

    // Load prospects and units for the form
    useEffect(() => {
        if (!property?.id) return;
        prospectsService.list({ propertyId: property.id })
            .then(d => setProspects(d || []))
            .catch(() => {});
        unitsService.getUnitsForProperty(property.id)
            .then(d => setUnits(Array.isArray(d) ? d : []))
            .catch(() => {});
    }, [property?.id]);

    const handleSchedule = async (e) => {
        e.preventDefault();
        setSaving(true);
        setFormError(null);
        try {
            await showingsService.schedule({
                property_id: property.id,
                unit_id: form.unit_id || null,
                prospect_id: form.prospect_id || null,
                showing_date: form.showing_date,
                start_time: form.start_time,
                end_time: form.end_time,
                notes: form.notes,
            });
            setShowAddModal(false);
            setForm(emptyForm);
            await load();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await showingsService.update(id, { status });
            setShowings(prev => prev.map(s => s.id === id ? { ...s, status } : s));
            if (selectedShowing?.id === id) setSelectedShowing(s => ({ ...s, status }));
        } catch (err) {
            alert(err.message);
        }
    };

    const handleDelete = async (id) => {
        try {
            await showingsService.delete(id);
            setDeleteConfirm(null);
            setShowDetailModal(false);
            await load();
        } catch (err) {
            alert(err.message);
        }
    };

    // Group showings by date for calendar
    const showingsByDate = showings.reduce((acc, s) => {
        const key = s.showing_date;
        if (!acc[key]) acc[key] = [];
        acc[key].push(s);
        return acc;
    }, {});

    const today = toDateStr(new Date());

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-600" />
                    <h4 className="font-bold text-gray-900">Showings Calendar</h4>
                    {loading && <RefreshCw className="h-3.5 w-3.5 animate-spin text-gray-400" />}
                </div>
                <div className="flex items-center gap-2">
                    {/* Week Nav */}
                    <div className="flex items-center gap-1 bg-gray-100 rounded-xl p-0.5">
                        <button
                            onClick={() => setCurrentWeekBase(d => { const n = new Date(d); n.setDate(n.getDate() - 7); return n; })}
                            className="p-1.5 hover:bg-white rounded-lg transition-colors text-gray-600"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </button>
                        <span className="text-xs font-semibold text-gray-700 px-2">
                            {weekDates[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} –{' '}
                            {weekDates[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <button
                            onClick={() => setCurrentWeekBase(d => { const n = new Date(d); n.setDate(n.getDate() + 7); return n; })}
                            className="p-1.5 hover:bg-white rounded-lg transition-colors text-gray-600"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                    <button
                        onClick={() => setCurrentWeekBase(new Date())}
                        className="px-2.5 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
                    >
                        Today
                    </button>
                    <Button variant="primary" size="sm" onClick={() => { setForm(emptyForm); setShowAddModal(true); }}>
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Schedule
                    </Button>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="py-8 text-center bg-red-50 rounded-2xl border border-red-200">
                    <AlertCircle className="h-6 w-6 text-red-400 mx-auto mb-2" />
                    <p className="text-sm text-red-600">{error}</p>
                    <button onClick={load} className="mt-2 text-xs text-red-500 underline">Retry</button>
                </div>
            )}

            {/* Weekly Calendar Grid */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                {/* Day headers */}
                <div className="grid grid-cols-7 border-b border-gray-200">
                    {weekDates.map((d, idx) => {
                        const dateStr = toDateStr(d);
                        const isToday = dateStr === today;
                        return (
                            <div key={idx} className={`p-3 text-center border-r last:border-r-0 border-gray-100 ${isToday ? 'bg-primary-50' : ''}`}>
                                <p className={`text-[10px] font-bold uppercase tracking-wider ${isToday ? 'text-primary-600' : 'text-gray-400'}`}>
                                    {WEEK_DAYS[d.getDay()]}
                                </p>
                                <p className={`text-lg font-black mt-0.5 ${isToday ? 'text-primary-700' : 'text-gray-900'}`}>
                                    {d.getDate()}
                                </p>
                                {showingsByDate[dateStr]?.length > 0 && (
                                    <span className="text-[9px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.5 rounded-full">
                                        {showingsByDate[dateStr].length}
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Day Content */}
                <div className="grid grid-cols-7 min-h-[300px]">
                    {weekDates.map((d, idx) => {
                        const dateStr = toDateStr(d);
                        const dayShowings = showingsByDate[dateStr] || [];
                        const isToday = dateStr === today;
                        return (
                            <div
                                key={idx}
                                className={`p-2 border-r last:border-r-0 border-gray-100 ${isToday ? 'bg-primary-50/40' : ''}`}
                            >
                                <div className="space-y-1.5">
                                    {dayShowings.map(s => {
                                        const cfg = STATUS_CONFIG[s.status] || STATUS_CONFIG.scheduled;
                                        return (
                                            <button
                                                key={s.id}
                                                onClick={() => { setSelectedShowing(s); setShowDetailModal(true); }}
                                                className={`w-full text-left p-2 rounded-lg border text-[10px] font-semibold transition-all hover:shadow-sm ${cfg.color}`}
                                            >
                                                <div className="truncate">{s.prospect?.name || 'Unknown'}</div>
                                                <div className="font-normal opacity-80 mt-0.5">
                                                    {s.start_time?.slice(0, 5)} – {s.end_time?.slice(0, 5)}
                                                </div>
                                                {s.unit && (
                                                    <div className="font-normal opacity-70 truncate">#{s.unit.unit_number}</div>
                                                )}
                                            </button>
                                        );
                                    })}
                                    {dayShowings.length === 0 && (
                                        <div className="h-8 flex items-center justify-center">
                                            <span className="text-[10px] text-gray-200 font-medium">—</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* All Showings List */}
            {showings.length > 0 && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100">
                        <h5 className="font-bold text-gray-900 text-sm">This Week's Showings ({showings.length})</h5>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {showings.map(s => {
                            const cfg = STATUS_CONFIG[s.status] || STATUS_CONFIG.scheduled;
                            const Icon = cfg.Icon;
                            return (
                                <div
                                    key={s.id}
                                    className="px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer"
                                    onClick={() => { setSelectedShowing(s); setShowDetailModal(true); }}
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`p-1.5 rounded-lg ${cfg.color}`}>
                                            <Icon className="h-3.5 w-3.5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-900">{s.prospect?.name || 'Unknown Prospect'}</p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(s.showing_date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                                {' · '}{s.start_time?.slice(0, 5)} – {s.end_time?.slice(0, 5)}
                                                {s.unit && ` · Unit #${s.unit.unit_number}`}
                                            </p>
                                        </div>
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${cfg.color}`}>
                                        {cfg.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Schedule Modal */}
            <Modal
                isOpen={showAddModal}
                onClose={() => { setShowAddModal(false); setFormError(null); }}
                title="Schedule a Showing"
                size="lg"
            >
                <form onSubmit={handleSchedule} className="space-y-4">
                    {formError && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">{formError}</div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Prospect</label>
                            <select
                                value={form.prospect_id}
                                onChange={e => setForm(f => ({ ...f, prospect_id: e.target.value }))}
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                            >
                                <option value="">Select prospect…</option>
                                {prospects.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Unit (optional)</label>
                            <select
                                value={form.unit_id}
                                onChange={e => setForm(f => ({ ...f, unit_id: e.target.value }))}
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                            >
                                <option value="">Any unit</option>
                                {units.map(u => (
                                    <option key={u.id} value={u.id}>
                                        #{u.unit_number} {u.bedrooms != null ? `· ${u.bedrooms} BR` : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Date *</label>
                            <input
                                type="date"
                                value={form.showing_date}
                                onChange={e => setForm(f => ({ ...f, showing_date: e.target.value }))}
                                required
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Start *</label>
                                <select
                                    value={form.start_time}
                                    onChange={e => setForm(f => ({ ...f, start_time: e.target.value }))}
                                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                                >
                                    {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">End *</label>
                                <select
                                    value={form.end_time}
                                    onChange={e => setForm(f => ({ ...f, end_time: e.target.value }))}
                                    className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                                >
                                    {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
                                </select>
                            </div>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Notes</label>
                        <textarea
                            value={form.notes}
                            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                            rows={2}
                            placeholder="Any special instructions or notes…"
                            className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white resize-none"
                        />
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                        <Button type="button" variant="outline" size="sm" onClick={() => { setShowAddModal(false); setFormError(null); }}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" size="sm" isLoading={saving}>
                            <Save className="h-3.5 w-3.5 mr-1" />
                            Schedule Showing
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Detail Modal */}
            {selectedShowing && (
                <Modal
                    isOpen={showDetailModal}
                    onClose={() => { setShowDetailModal(false); setSelectedShowing(null); }}
                    title="Showing Details"
                    size="md"
                >
                    <div className="space-y-4">
                        {/* Status Actions */}
                        <div className="flex flex-wrap gap-1.5">
                            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
                                <button
                                    key={key}
                                    onClick={() => handleStatusChange(selectedShowing.id, key)}
                                    className={`px-2.5 py-1 text-[10px] font-bold rounded-full border transition-all ${selectedShowing.status === key ? cfg.color : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-400'}`}
                                >
                                    {cfg.label}
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="p-2 bg-gray-50 rounded-lg">
                                <p className="text-gray-400">Prospect</p>
                                <p className="font-semibold text-gray-900">{selectedShowing.prospect?.name || '—'}</p>
                                {selectedShowing.prospect?.phone && (
                                    <p className="text-gray-500">{selectedShowing.prospect.phone}</p>
                                )}
                            </div>
                            <div className="p-2 bg-gray-50 rounded-lg">
                                <p className="text-gray-400">Unit</p>
                                <p className="font-semibold text-gray-900">
                                    {selectedShowing.unit ? `#${selectedShowing.unit.unit_number}` : 'Not specified'}
                                </p>
                            </div>
                            <div className="p-2 bg-gray-50 rounded-lg">
                                <p className="text-gray-400">Date</p>
                                <p className="font-semibold text-gray-900">
                                    {new Date(selectedShowing.showing_date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                                </p>
                            </div>
                            <div className="p-2 bg-gray-50 rounded-lg">
                                <p className="text-gray-400">Time</p>
                                <p className="font-semibold text-gray-900">
                                    {selectedShowing.start_time?.slice(0, 5)} – {selectedShowing.end_time?.slice(0, 5)}
                                </p>
                            </div>
                        </div>

                        {selectedShowing.notes && (
                            <div className="p-3 bg-gray-50 rounded-xl">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Notes</p>
                                <p className="text-xs text-gray-700">{selectedShowing.notes}</p>
                            </div>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <button
                                onClick={() => setDeleteConfirm(selectedShowing.id)}
                                className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-semibold"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Delete Confirm */}
            <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Showing" size="sm">
                <p className="text-sm text-gray-600 mb-4">Delete this showing appointment?</p>
                <div className="flex gap-2 justify-end">
                    <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(deleteConfirm)}>Delete</Button>
                </div>
            </Modal>
        </div>
    );
};

export default ShowingsCalendar;
