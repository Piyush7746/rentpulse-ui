import React, { useState, useEffect, useCallback } from 'react';
import {
    Users, Plus, Search, RefreshCw, AlertCircle, Phone, Mail,
    Calendar, ChevronRight, Trash2, X, Save, ArrowRight
} from 'lucide-react';
import Button from '../Common/Button';
import Modal from '../Common/Modal';
import { prospectsService } from '../../backend/services/prospects';

const STATUSES = [
    { value: 'new', label: 'New', color: 'bg-gray-100 text-gray-700 border-gray-200' },
    { value: 'contacted', label: 'Contacted', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    { value: 'showing_scheduled', label: 'Showing Scheduled', color: 'bg-violet-100 text-violet-700 border-violet-200' },
    { value: 'applied', label: 'Applied', color: 'bg-amber-100 text-amber-700 border-amber-200' },
    { value: 'approved', label: 'Approved', color: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    { value: 'declined', label: 'Declined', color: 'bg-red-100 text-red-700 border-red-200' },
    { value: 'lost', label: 'Lost', color: 'bg-red-100 text-red-700 border-red-200' },
    { value: 'converted', label: 'Converted', color: 'bg-green-100 text-green-700 border-green-200' },
];

const STATUS_MAP = Object.fromEntries(STATUSES.map(s => [s.value, s]));

const SOURCES = ['Website', 'Zillow', 'Apartments.com', 'Walk-in', 'Referral', 'Phone Inquiry', 'Social Media', 'Other'];

const emptyForm = {
    name: '',
    email: '',
    phone: '',
    preferred_move_in: '',
    preferred_bedrooms: '',
    budget_min: '',
    budget_max: '',
    source: '',
    notes: '',
};

const ProspectsDirectory = ({ property }) => {
    const [prospects, setProspects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);

    // Filters
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    // Modal States
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedProspect, setSelectedProspect] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    // Form
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState(null);

    const load = useCallback(async () => {
        if (!property?.id) return;
        setLoading(true);
        setError(null);
        try {
            const data = await prospectsService.list({
                propertyId: property.id,
                status: statusFilter || undefined,
                search: search || undefined,
            });
            setProspects(data || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [property?.id, statusFilter, search]);

    useEffect(() => { load(); }, [load]);

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!form.name.trim()) { setFormError('Name is required'); return; }
        setSaving(true);
        setFormError(null);
        try {
            await prospectsService.create({
                ...form,
                property_id: property.id,
                preferred_bedrooms: form.preferred_bedrooms ? parseInt(form.preferred_bedrooms) : null,
                budget_min: form.budget_min ? parseFloat(form.budget_min) : null,
                budget_max: form.budget_max ? parseFloat(form.budget_max) : null,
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

    const handleStatusChange = async (id, newStatus) => {
        try {
            await prospectsService.update(id, { status: newStatus });
            setProspects(prev => prev.map(p => p.id === id ? { ...p, status: newStatus } : p));
            if (selectedProspect?.id === id) setSelectedProspect(p => ({ ...p, status: newStatus }));
        } catch (err) {
            alert(err.message);
        }
    };

    const handleDelete = async (id) => {
        try {
            await prospectsService.delete(id);
            setDeleteConfirm(null);
            setShowDetailModal(false);
            await load();
        } catch (err) {
            alert(err.message);
        }
    };

    const statusCounts = STATUSES.reduce((acc, s) => {
        acc[s.value] = prospects.filter(p => p.status === s.value).length;
        return acc;
    }, {});

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-violet-600" />
                    <h4 className="font-bold text-gray-900">Prospects Directory</h4>
                    <span className="text-[10px] bg-violet-100 text-violet-700 font-bold px-2 py-0.5 rounded-full">
                        {prospects.length} leads
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search name, email…"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white w-40"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="py-1.5 px-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 font-medium text-gray-700"
                    >
                        <option value="">All Statuses</option>
                        {STATUSES.map(s => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                        ))}
                    </select>
                    <button onClick={load} className="p-1.5 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-gray-700 transition-colors">
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <Button variant="primary" size="sm" onClick={() => { setForm(emptyForm); setShowAddModal(true); }}>
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add Prospect
                    </Button>
                </div>
            </div>

            {/* Status Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-1">
                <button
                    onClick={() => setStatusFilter('')}
                    className={`flex-shrink-0 px-3 py-1 text-xs font-semibold rounded-full border transition-all ${!statusFilter ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`}
                >
                    All ({prospects.length})
                </button>
                {STATUSES.filter(s => !['declined', 'lost', 'converted'].includes(s.value)).map(s => (
                    <button
                        key={s.value}
                        onClick={() => setStatusFilter(s.value)}
                        className={`flex-shrink-0 px-3 py-1 text-xs font-semibold rounded-full border transition-all ${statusFilter === s.value ? `${s.color} border-current` : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'}`}
                    >
                        {s.label} {statusCounts[s.value] > 0 ? `(${statusCounts[s.value]})` : ''}
                    </button>
                ))}
            </div>

            {/* Error */}
            {error && (
                <div className="py-8 text-center bg-red-50 rounded-2xl border border-red-200">
                    <AlertCircle className="h-6 w-6 text-red-400 mx-auto mb-2" />
                    <p className="text-sm text-red-600">{error}</p>
                </div>
            )}

            {/* Loading */}
            {loading && prospects.length === 0 && (
                <div className="py-16 text-center">
                    <RefreshCw className="h-7 w-7 animate-spin text-primary-500 mx-auto mb-3" />
                    <p className="text-sm text-gray-400">Loading prospects…</p>
                </div>
            )}

            {/* Empty State */}
            {!loading && !error && prospects.length === 0 && (
                <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-gray-300 shadow-xs">
                    <Users className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                    <p className="font-bold text-gray-600">No prospects yet</p>
                    <p className="text-xs text-gray-400 mt-1 mb-4">Add your first prospective tenant to start tracking leads.</p>
                    <Button variant="primary" size="sm" onClick={() => setShowAddModal(true)}>
                        <Plus className="h-3.5 w-3.5 mr-1" />
                        Add First Prospect
                    </Button>
                </div>
            )}

            {/* Prospects Cards */}
            {prospects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    {prospects.map(p => {
                        const statusCfg = STATUS_MAP[p.status] || STATUSES[0];
                        return (
                            <div
                                key={p.id}
                                className="bg-white rounded-2xl border border-gray-200 shadow-xs hover:shadow-md hover:border-primary-300 transition-all cursor-pointer p-4 flex flex-col gap-3"
                                onClick={() => { setSelectedProspect(p); setShowDetailModal(true); }}
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="font-bold text-gray-900 text-sm">{p.name}</p>
                                        {p.source && <p className="text-[10px] text-gray-400">{p.source}</p>}
                                    </div>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusCfg.color}`}>
                                        {statusCfg.label}
                                    </span>
                                </div>

                                <div className="space-y-1">
                                    {p.email && (
                                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                            <Mail className="h-3 w-3 text-gray-400" />
                                            {p.email}
                                        </div>
                                    )}
                                    {p.phone && (
                                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                            <Phone className="h-3 w-3 text-gray-400" />
                                            {p.phone}
                                        </div>
                                    )}
                                    {p.preferred_move_in && (
                                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                            <Calendar className="h-3 w-3 text-gray-400" />
                                            Move-in: {new Date(p.preferred_move_in).toLocaleDateString()}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center justify-between pt-1 border-t border-gray-50">
                                    <div className="flex items-center gap-2 text-[10px] text-gray-400">
                                        {p.preferred_bedrooms && <span>{p.preferred_bedrooms} BR</span>}
                                        {p.budget_max && <span>Up to ${Number(p.budget_max).toLocaleString()}/mo</span>}
                                    </div>
                                    <ChevronRight className="h-3.5 w-3.5 text-gray-300" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add Prospect Modal */}
            <Modal
                isOpen={showAddModal}
                onClose={() => { setShowAddModal(false); setFormError(null); }}
                title="Add New Prospect"
                size="lg"
            >
                <form onSubmit={handleCreate} className="space-y-4">
                    {formError && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">{formError}</div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name *</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                placeholder="Jane Smith"
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Source</label>
                            <select
                                value={form.source}
                                onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                            >
                                <option value="">Select source…</option>
                                {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Email</label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                placeholder="jane@example.com"
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Phone</label>
                            <input
                                type="tel"
                                value={form.phone}
                                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                                placeholder="+1 (555) 000-0000"
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Preferred Move-In</label>
                            <input
                                type="date"
                                value={form.preferred_move_in}
                                onChange={e => setForm(f => ({ ...f, preferred_move_in: e.target.value }))}
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Preferred Bedrooms</label>
                            <select
                                value={form.preferred_bedrooms}
                                onChange={e => setForm(f => ({ ...f, preferred_bedrooms: e.target.value }))}
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                            >
                                <option value="">Any</option>
                                {[0, 1, 2, 3, 4].map(n => <option key={n} value={n}>{n === 0 ? 'Studio' : `${n} BR`}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Budget Min ($/mo)</label>
                            <input
                                type="number"
                                value={form.budget_min}
                                onChange={e => setForm(f => ({ ...f, budget_min: e.target.value }))}
                                placeholder="1000"
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Budget Max ($/mo)</label>
                            <input
                                type="number"
                                value={form.budget_max}
                                onChange={e => setForm(f => ({ ...f, budget_max: e.target.value }))}
                                placeholder="2000"
                                className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1">Notes</label>
                        <textarea
                            value={form.notes}
                            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                            rows={3}
                            placeholder="Any additional notes about this prospect…"
                            className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary-400 focus:bg-white resize-none"
                        />
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => { setShowAddModal(false); setFormError(null); }}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary" size="sm" isLoading={saving}>
                            <Save className="h-3.5 w-3.5 mr-1" />
                            Add Prospect
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Detail Modal */}
            {selectedProspect && (
                <Modal
                    isOpen={showDetailModal}
                    onClose={() => { setShowDetailModal(false); setSelectedProspect(null); }}
                    title={selectedProspect.name}
                    size="lg"
                >
                    <div className="space-y-4">
                        {/* Status Changer */}
                        <div className="flex flex-wrap gap-1.5">
                            {STATUSES.map(s => (
                                <button
                                    key={s.value}
                                    onClick={() => handleStatusChange(selectedProspect.id, s.value)}
                                    className={`px-2.5 py-1 text-[10px] font-bold rounded-full border transition-all ${selectedProspect.status === s.value ? s.color : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-400'}`}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>

                        {/* Contact */}
                        <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-xl">
                            {selectedProspect.email && (
                                <a href={`mailto:${selectedProspect.email}`} className="flex items-center gap-2 text-xs text-primary-600 hover:underline">
                                    <Mail className="h-3.5 w-3.5" />
                                    {selectedProspect.email}
                                </a>
                            )}
                            {selectedProspect.phone && (
                                <a href={`tel:${selectedProspect.phone}`} className="flex items-center gap-2 text-xs text-primary-600 hover:underline">
                                    <Phone className="h-3.5 w-3.5" />
                                    {selectedProspect.phone}
                                </a>
                            )}
                        </div>

                        {/* Preferences */}
                        <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="p-2 bg-gray-50 rounded-lg">
                                <span className="text-gray-400">Preferred Move-In</span>
                                <p className="font-semibold text-gray-900 mt-0.5">
                                    {selectedProspect.preferred_move_in
                                        ? new Date(selectedProspect.preferred_move_in).toLocaleDateString()
                                        : '—'}
                                </p>
                            </div>
                            <div className="p-2 bg-gray-50 rounded-lg">
                                <span className="text-gray-400">Bedrooms</span>
                                <p className="font-semibold text-gray-900 mt-0.5">
                                    {selectedProspect.preferred_bedrooms != null
                                        ? (selectedProspect.preferred_bedrooms === 0 ? 'Studio' : `${selectedProspect.preferred_bedrooms} BR`)
                                        : 'Any'}
                                </p>
                            </div>
                            <div className="p-2 bg-gray-50 rounded-lg">
                                <span className="text-gray-400">Budget</span>
                                <p className="font-semibold text-gray-900 mt-0.5">
                                    {selectedProspect.budget_min || selectedProspect.budget_max
                                        ? `$${selectedProspect.budget_min ? Number(selectedProspect.budget_min).toLocaleString() : '0'} – $${selectedProspect.budget_max ? Number(selectedProspect.budget_max).toLocaleString() : '∞'}/mo`
                                        : 'Not specified'}
                                </p>
                            </div>
                            <div className="p-2 bg-gray-50 rounded-lg">
                                <span className="text-gray-400">Source</span>
                                <p className="font-semibold text-gray-900 mt-0.5">{selectedProspect.source || '—'}</p>
                            </div>
                        </div>

                        {selectedProspect.notes && (
                            <div className="p-3 bg-gray-50 rounded-xl">
                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Notes</p>
                                <p className="text-xs text-gray-700">{selectedProspect.notes}</p>
                            </div>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <button
                                onClick={() => setDeleteConfirm(selectedProspect.id)}
                                className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-semibold transition-colors"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                            </button>
                            <p className="text-[10px] text-gray-400">
                                Added {new Date(selectedProspect.created_at).toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={!!deleteConfirm}
                onClose={() => setDeleteConfirm(null)}
                title="Delete Prospect"
                size="sm"
            >
                <p className="text-sm text-gray-600 mb-4">Are you sure you want to delete this prospect? This action cannot be undone.</p>
                <div className="flex gap-2 justify-end">
                    <Button variant="outline" size="sm" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
                    <Button variant="danger" size="sm" onClick={() => handleDelete(deleteConfirm)}>Delete</Button>
                </div>
            </Modal>
        </div>
    );
};

export default ProspectsDirectory;
