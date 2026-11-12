import React, { useState, useEffect } from 'react';
import { X, Calendar, AlertTriangle } from 'lucide-react';
import { unitsService } from '../../backend/services/units';
import { fetchWithAuth } from '../../backend/apiUtils';
import { API_URL } from '../../config/api';

const INPUT_CLS = "w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none";
const FIELD = ({ label, children }) => (
    <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
        {children}
    </div>
);

const ReservationFormModal = ({ amenity, property, onSave, onClose }) => {
    const [units, setUnits] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [form, setForm] = useState({
        unit_id: '',
        tenant_id: '',
        start_time: '',
        end_time: '',
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    // Load units for the property
    useEffect(() => {
        unitsService.getUnitsForProperty(property.id)
        .then(d => setUnits(Array.isArray(d) ? d : []))
        .catch(() => {});
    }, [property.id]);

    // When unit changes, load tenants for that unit
    useEffect(() => {
        if (!form.unit_id) {
            setTenants([]);
            set('tenant_id', '');
            return;
        }
        fetchWithAuth(`${API_URL}/tenants?unitId=${form.unit_id}`)
            .then(r => r.json())
            .then(d => {
                // tenants API returns { items: [], count } or plain array
                const list = Array.isArray(d) ? d : (Array.isArray(d?.items) ? d.items : []);
                setTenants(list);
                // Auto-select if only one tenant
                if (list.length === 1) set('tenant_id', list[0].id);
            })
            .catch(() => setTenants([]));
    }, [form.unit_id]);

    const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (!form.unit_id) return setError('Please select a unit');
        if (!form.tenant_id) return setError('Please select a tenant');
        if (!form.start_time || !form.end_time) return setError('Please set start and end times');
        if (new Date(form.start_time) >= new Date(form.end_time)) return setError('End time must be after start time');

        setSaving(true);
        try {
            await onSave({
                ...form,
                start_time: new Date(form.start_time).toISOString(),
                end_time: new Date(form.end_time).toISOString(),
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md">
                <div className="px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-bold text-gray-900">New Reservation</h2>
                        <p className="text-xs text-gray-400">{amenity?.name}</p>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100"><X className="h-4 w-4 text-gray-500" /></button>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                    {amenity?.rules && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                            <p className="font-bold mb-1">Amenity Rules</p>
                            <p className="whitespace-pre-line">{amenity.rules}</p>
                        </div>
                    )}

                    {/* Unit */}
                    <FIELD label="Unit *">
                        <select required className={INPUT_CLS} value={form.unit_id} onChange={e => set('unit_id', e.target.value)}>
                            <option value="">Select Unit…</option>
                            {units.map(u => (
                                <option key={u.id} value={u.id}>Unit {u.unit_number}</option>
                            ))}
                        </select>
                    </FIELD>

                    {/* Tenant — shown once a unit is selected */}
                    {form.unit_id && (
                        <FIELD label="Tenant *">
                            {tenants.length === 0 ? (
                                <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                                    No active tenants in this unit.
                                </p>
                            ) : (
                                <select required className={INPUT_CLS} value={form.tenant_id} onChange={e => set('tenant_id', e.target.value)}>
                                    <option value="">Select Tenant…</option>
                                    {tenants.map(t => (
                                        <option key={t.id} value={t.id}>{t.name}</option>
                                    ))}
                                </select>
                            )}
                        </FIELD>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        <FIELD label="Start *">
                            <input required type="datetime-local" className={INPUT_CLS} value={form.start_time} onChange={e => set('start_time', e.target.value)} />
                        </FIELD>
                        <FIELD label="End *">
                            <input required type="datetime-local" className={INPUT_CLS} value={form.end_time} onChange={e => set('end_time', e.target.value)} />
                        </FIELD>
                    </div>

                    {(amenity?.fee > 0 || amenity?.deposit > 0) && (
                        <div className="p-3 bg-gray-50 rounded-xl text-xs space-y-1">
                            {amenity.fee > 0 && <div className="flex justify-between"><span className="text-gray-500">Booking Fee</span><span className="font-bold">${amenity.fee}</span></div>}
                            {amenity.deposit > 0 && <div className="flex justify-between"><span className="text-gray-500">Security Deposit</span><span className="font-bold">${amenity.deposit}</span></div>}
                        </div>
                    )}

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex gap-2 items-start">
                            <AlertTriangle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-1">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">Cancel</button>
                        <button type="submit" disabled={saving} className="px-5 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-semibold disabled:opacity-60">
                            {saving ? 'Saving…' : (amenity?.auto_approve ? 'Confirm Reservation' : 'Request Reservation')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ReservationFormModal;
