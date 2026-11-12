import React, { useState } from 'react';
import { X, CalendarX, AlertTriangle } from 'lucide-react';

const INPUT_CLS = "w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none";
const FIELD = ({ label, children }) => (
    <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
        {children}
    </div>
);

const REASONS = ['Maintenance', 'Cleaning', 'Private Event', 'Inspection', 'Renovation', 'Holiday Closure', 'Other'];

const BlockoutModal = ({ amenity, onSave, onClose }) => {
    const [form, setForm] = useState({ start_time: '', end_time: '', reason: 'Maintenance' });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (!form.start_time || !form.end_time) return setError('Please set start and end times');
        if (new Date(form.start_time) >= new Date(form.end_time)) return setError('End time must be after start time');
        setSaving(true);
        try {
            await onSave({ ...form, start_time: new Date(form.start_time).toISOString(), end_time: new Date(form.end_time).toISOString() });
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
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-amber-50 rounded-2xl flex items-center justify-center">
                            <CalendarX className="h-5 w-5 text-amber-600" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-gray-900">Block Amenity</h2>
                            <p className="text-xs text-gray-400">{amenity?.name}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100"><X className="h-4 w-4 text-gray-500" /></button>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                        Tenants will not be able to reserve this amenity during the blocked period.
                    </div>

                    <FIELD label="Reason">
                        <select className={INPUT_CLS} value={form.reason} onChange={e => set('reason', e.target.value)}>
                            {REASONS.map(r => <option key={r}>{r}</option>)}
                        </select>
                    </FIELD>

                    <div className="grid grid-cols-2 gap-3">
                        <FIELD label="Start *">
                            <input required type="datetime-local" className={INPUT_CLS} value={form.start_time} onChange={e => set('start_time', e.target.value)} />
                        </FIELD>
                        <FIELD label="End *">
                            <input required type="datetime-local" className={INPUT_CLS} value={form.end_time} onChange={e => set('end_time', e.target.value)} />
                        </FIELD>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex gap-2 items-start">
                            <AlertTriangle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-1">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">Cancel</button>
                        <button type="submit" disabled={saving} className="px-5 py-2 text-sm bg-amber-600 text-white rounded-xl hover:bg-amber-700 font-semibold disabled:opacity-60">
                            {saving ? 'Saving…' : 'Create Blockout'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BlockoutModal;
