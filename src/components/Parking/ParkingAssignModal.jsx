import React, { useState, useEffect } from 'react';
import { Car, User, History, X } from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { parkingService } from '../../backend/services/parking';

const ParkingAssignModal = ({ space, property, isOpen, onClose, onRefresh, isReadOnly }) => {
    const [units, setUnits] = useState([]);
    const [selectedUnitId, setSelectedUnitId] = useState('');
    const [notes, setNotes] = useState('');
    const [history, setHistory] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [tab, setTab] = useState('info'); // 'info' | 'history'
    const [error, setError] = useState(null);

    // ── Create-new-space form state (only when space == null) ──────────────────
    const [newForm, setNewForm] = useState({
        space_id: '',
        type: 'regular',
        level: '',
        monthly_fee: '',
        notes: '',
    });
    const [createSuccess, setCreateSuccess] = useState(false);

    useEffect(() => {
        if (space?.id) {
            parkingService.fetchHistory(space.id).then(setHistory).catch(console.error);
        }
    }, [space?.id]);

    // Reset create form whenever modal opens fresh (no space)
    useEffect(() => {
        if (!space && isOpen) {
            setNewForm({ space_id: '', type: 'regular', level: '', monthly_fee: '', notes: '' });
            setError(null);
            setCreateSuccess(false);
        }
    }, [isOpen, space]);

    const handleAssign = async () => {
        if (!selectedUnitId) { setError('Please select a unit'); return; }
        setSubmitting(true);
        setError(null);
        try {
            await parkingService.assignSpace(space.id, { unitId: selectedUnitId, notes });
            onRefresh();
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleCreate = async () => {
        if (!newForm.space_id.trim()) { setError('Space ID is required'); return; }
        if (!property?.id) { setError('Property not found'); return; }
        setSubmitting(true);
        setError(null);
        try {
            await parkingService.createSpaces({
                property_id: property.id,
                spaces: [{
                    space_id: newForm.space_id.trim(),
                    type: newForm.type,
                    level: newForm.level.trim() || null,
                    monthly_fee: newForm.monthly_fee ? parseFloat(newForm.monthly_fee) : null,
                    notes: newForm.notes.trim() || null,
                    status: 'available',
                }]
            });
            setCreateSuccess(true);
            onRefresh();
            setTimeout(() => { onClose(); }, 900);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleRelease = async () => {
        if (!window.confirm('Release this parking space?')) return;
        setSubmitting(true);
        try {
            await parkingService.releaseSpace(space.id);
            onRefresh();
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const assignment = space?.active_assignment?.[0];
    const isAssigned = space?.status === 'assigned';

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={space ? `Parking Space — ${space.space_id}` : 'Add Parking Space'} size="md">
            {space ? (
                <div className="space-y-4">
                    {/* Tabs */}
                    <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
                        {['info', 'history'].map(t => (
                            <button
                                key={t}
                                onClick={() => setTab(t)}
                                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all capitalize ${tab === t ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}
                            >
                                {t === 'history' ? '🕐 History' : '📋 Info'}
                            </button>
                        ))}
                    </div>

                    {tab === 'info' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div className="bg-gray-50 p-3 rounded-xl">
                                    <span className="text-xs text-gray-500 block font-semibold">Type</span>
                                    <span className="font-bold text-gray-900 capitalize">{space.type}</span>
                                </div>
                                <div className="bg-gray-50 p-3 rounded-xl">
                                    <span className="text-xs text-gray-500 block font-semibold">Status</span>
                                    <span className={`font-bold capitalize ${space.status === 'available' ? 'text-emerald-600' : space.status === 'assigned' ? 'text-blue-600' : 'text-amber-600'}`}>
                                        {space.status}
                                    </span>
                                </div>
                                {space.level && <div className="bg-gray-50 p-3 rounded-xl"><span className="text-xs text-gray-500 block">Level</span><span className="font-bold">{space.level}</span></div>}
                                {space.monthly_fee && <div className="bg-gray-50 p-3 rounded-xl"><span className="text-xs text-gray-500 block">Monthly Fee</span><span className="font-bold">${space.monthly_fee}</span></div>}
                            </div>

                            {isAssigned && assignment && (
                                <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200">
                                    <div className="flex items-center gap-2 text-blue-700 font-bold mb-1">
                                        <User className="h-4 w-4" /> Current Assignment
                                    </div>
                                    <p className="text-sm text-gray-700">Unit: {assignment.unit?.unit_number || '—'}</p>
                                    <p className="text-sm text-gray-700">Tenant: {assignment.tenant?.name || '—'}</p>
                                    <p className="text-xs text-gray-500 mt-1">Since {new Date(assignment.assigned_at).toLocaleDateString()}</p>
                                    {!isReadOnly && (
                                        <Button variant="outline" size="sm" className="mt-3 text-amber-600 border-amber-300 hover:bg-amber-50" onClick={handleRelease} disabled={submitting}>
                                            Release Space
                                        </Button>
                                    )}
                                </div>
                            )}

                            {!isReadOnly && !isAssigned && (
                                <div className="space-y-3">
                                    <h4 className="font-semibold text-gray-800 text-sm">Assign to Unit</h4>
                                    <select
                                        value={selectedUnitId}
                                        onChange={e => setSelectedUnitId(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-primary-500 focus:border-primary-500"
                                    >
                                        <option value="">— Select Unit —</option>
                                        {units.map(u => <option key={u.id} value={u.id}>Unit {u.unit_number}</option>)}
                                    </select>
                                    <textarea
                                        placeholder="Notes (optional)"
                                        rows={2}
                                        value={notes}
                                        onChange={e => setNotes(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-primary-500"
                                    />
                                    {error && <p className="text-xs text-red-600">{error}</p>}
                                    <Button onClick={handleAssign} disabled={submitting} className="w-full">
                                        {submitting ? 'Assigning…' : 'Assign Space'}
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}

                    {tab === 'history' && (
                        <div className="space-y-2 max-h-80 overflow-y-auto">
                            {history.length === 0 ? (
                                <p className="text-sm text-gray-500 text-center py-8">No assignment history yet.</p>
                            ) : history.map(h => (
                                <div key={h.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-sm">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-semibold">{h.tenant?.name || 'Unknown'} {h.unit?.unit_number ? `· Unit ${h.unit.unit_number}` : ''}</p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(h.assigned_at).toLocaleDateString()} – {h.released_at ? new Date(h.released_at).toLocaleDateString() : 'Present'}
                                            </p>
                                        </div>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${h.is_active ? 'bg-blue-100 text-blue-700' : 'bg-gray-200 text-gray-600'}`}>
                                            {h.is_active ? 'Active' : 'Released'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                /* ── CREATE NEW SPACE FORM ─────────────────────────────────── */
                <div className="space-y-4">
                    {createSuccess ? (
                        <div className="flex flex-col items-center py-8 gap-3">
                            <div className="h-12 w-12 rounded-full bg-emerald-100 flex items-center justify-center">
                                <Car className="h-6 w-6 text-emerald-600" />
                            </div>
                            <p className="font-bold text-emerald-700">Parking space created!</p>
                        </div>
                    ) : (
                        <>
                            <p className="text-xs text-gray-500">Fill in the details below to add a single parking space. To add many at once, use <strong>Bulk Create</strong> instead.</p>

                            {/* Space ID */}
                            <div>
                                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Space ID <span className="text-red-500">*</span></label>
                                <input
                                    type="text"
                                    value={newForm.space_id}
                                    onChange={e => setNewForm(p => ({ ...p, space_id: e.target.value }))}
                                    placeholder="e.g. P-101 or A-12"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-primary-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                {/* Type */}
                                <div>
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Type</label>
                                    <select
                                        value={newForm.type}
                                        onChange={e => setNewForm(p => ({ ...p, type: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-primary-500 bg-white"
                                    >
                                        <option value="regular">Regular</option>
                                        <option value="accessible">Accessible</option>
                                        <option value="visitor">Visitor</option>
                                        <option value="ev">EV Charging</option>
                                    </select>
                                </div>

                                {/* Level / Section */}
                                <div>
                                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Level / Section</label>
                                    <input
                                        type="text"
                                        value={newForm.level}
                                        onChange={e => setNewForm(p => ({ ...p, level: e.target.value }))}
                                        placeholder="e.g. B1, Ground"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-primary-500"
                                    />
                                </div>
                            </div>

                            {/* Monthly Fee */}
                            <div>
                                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Monthly Fee ($)</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={newForm.monthly_fee}
                                    onChange={e => setNewForm(p => ({ ...p, monthly_fee: e.target.value }))}
                                    placeholder="e.g. 75 (optional)"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-primary-500"
                                />
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1 block">Notes</label>
                                <textarea
                                    rows={2}
                                    value={newForm.notes}
                                    onChange={e => setNewForm(p => ({ ...p, notes: e.target.value }))}
                                    placeholder="Optional notes about this space"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-primary-500 resize-none"
                                />
                            </div>

                            {error && (
                                <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{error}</p>
                            )}

                            <div className="flex gap-2 pt-1">
                                <Button variant="ghost" size="sm" onClick={onClose} className="flex-1">Cancel</Button>
                                <Button onClick={handleCreate} disabled={submitting} className="flex-1">
                                    {submitting ? 'Creating…' : 'Create Space'}
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            )}
        </Modal>
    );
};

export default ParkingAssignModal;
