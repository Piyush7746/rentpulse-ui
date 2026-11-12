import React, { useState, useEffect } from 'react';
import { X, Sparkles } from 'lucide-react';

const AMENITY_TYPES = [
    { value: 'gym', label: '🏋️ Gym' },
    { value: 'pool', label: '🏊 Pool' },
    { value: 'party_room', label: '🎉 Party Room' },
    { value: 'guest_suite', label: '🛏️ Guest Suite' },
    { value: 'meeting_room', label: '📋 Meeting Room' },
    { value: 'rooftop', label: '🌇 Rooftop' },
    { value: 'bbq_area', label: '🔥 BBQ Area' },
    { value: 'clubhouse', label: '🏠 Clubhouse' },
    { value: 'sports', label: '⚽ Sports' },
    { value: 'other', label: '✨ Other' },
];

const FIELD = ({ label, children }) => (
    <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">{label}</label>
        {children}
    </div>
);

const INPUT_CLS = "w-full text-sm border border-gray-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 outline-none";

const AmenityFormModal = ({ amenity, property, onSave, onClose }) => {
    const [form, setForm] = useState({
        name: '',
        description: '',
        type: 'other',
        location: '',
        capacity: '',
        status: 'available',
        booking_required: true,
        fee: '',
        deposit: '',
        min_duration_minutes: 60,
        max_duration_minutes: 240,
        max_days_in_advance: 30,
        same_day_allowed: false,
        auto_approve: false,
        rules: '',
    });
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (amenity) {
            setForm({
                name: amenity.name || '',
                description: amenity.description || '',
                type: amenity.type || 'other',
                location: amenity.location || '',
                capacity: amenity.capacity || '',
                status: amenity.status || 'available',
                booking_required: amenity.booking_required ?? true,
                fee: amenity.fee || '',
                deposit: amenity.deposit || '',
                min_duration_minutes: amenity.min_duration_minutes || 60,
                max_duration_minutes: amenity.max_duration_minutes || 240,
                max_days_in_advance: amenity.max_days_in_advance || 30,
                same_day_allowed: amenity.same_day_allowed ?? false,
                auto_approve: amenity.auto_approve ?? false,
                rules: amenity.rules || '',
            });
        }
    }, [amenity]);

    const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                capacity: form.capacity ? parseInt(form.capacity) : null,
                fee: form.fee ? parseFloat(form.fee) : 0,
                deposit: form.deposit ? parseFloat(form.deposit) : 0,
                min_duration_minutes: parseInt(form.min_duration_minutes),
                max_duration_minutes: parseInt(form.max_duration_minutes),
                max_days_in_advance: parseInt(form.max_days_in_advance),
            };
            await onSave(payload);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-gray-100 flex items-center justify-between z-10">
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-indigo-50 rounded-2xl flex items-center justify-center">
                            <Sparkles className="h-5 w-5 text-indigo-600" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-gray-900">{amenity ? 'Edit Amenity' : 'Add Amenity'}</h2>
                            <p className="text-xs text-gray-400">{property?.name}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                        <X className="h-4 w-4 text-gray-500" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <FIELD label="Amenity Name *">
                                <input required className={INPUT_CLS} value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Party Room, Rooftop Terrace" />
                            </FIELD>
                        </div>
                        <FIELD label="Type *">
                            <select required className={INPUT_CLS} value={form.type} onChange={e => set('type', e.target.value)}>
                                {AMENITY_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </FIELD>
                        <FIELD label="Status">
                            <select className={INPUT_CLS} value={form.status} onChange={e => set('status', e.target.value)}>
                                <option value="available">Available</option>
                                <option value="temporarily_unavailable">Temporarily Unavailable</option>
                                <option value="under_maintenance">Under Maintenance</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </FIELD>
                        <FIELD label="Location">
                            <input className={INPUT_CLS} value={form.location} onChange={e => set('location', e.target.value)} placeholder="e.g. Floor 1, Main Building" />
                        </FIELD>
                        <FIELD label="Capacity (people)">
                            <input type="number" min="1" className={INPUT_CLS} value={form.capacity} onChange={e => set('capacity', e.target.value)} placeholder="e.g. 40" />
                        </FIELD>
                        <div className="col-span-2">
                            <FIELD label="Description">
                                <textarea rows={2} className={INPUT_CLS} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Brief description of the amenity" />
                            </FIELD>
                        </div>
                    </div>

                    {/* Fees */}
                    <div className="p-4 bg-gray-50/50 rounded-2xl space-y-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Fees & Deposit</p>
                        <div className="grid grid-cols-2 gap-4">
                            <FIELD label="Booking Fee ($)">
                                <input type="number" min="0" step="0.01" className={INPUT_CLS} value={form.fee} onChange={e => set('fee', e.target.value)} placeholder="0 = Free" />
                            </FIELD>
                            <FIELD label="Security Deposit ($)">
                                <input type="number" min="0" step="0.01" className={INPUT_CLS} value={form.deposit} onChange={e => set('deposit', e.target.value)} placeholder="0 = No deposit" />
                            </FIELD>
                        </div>
                    </div>

                    {/* Booking Rules */}
                    <div className="p-4 bg-gray-50/50 rounded-2xl space-y-3">
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Booking Rules</p>
                        <div className="grid grid-cols-3 gap-4">
                            <FIELD label="Min Duration (mins)">
                                <input type="number" min="15" step="15" className={INPUT_CLS} value={form.min_duration_minutes} onChange={e => set('min_duration_minutes', e.target.value)} />
                            </FIELD>
                            <FIELD label="Max Duration (mins)">
                                <input type="number" min="15" step="15" className={INPUT_CLS} value={form.max_duration_minutes} onChange={e => set('max_duration_minutes', e.target.value)} />
                            </FIELD>
                            <FIELD label="Advance Booking (days)">
                                <input type="number" min="1" className={INPUT_CLS} value={form.max_days_in_advance} onChange={e => set('max_days_in_advance', e.target.value)} />
                            </FIELD>
                        </div>
                        <div className="flex items-center gap-6 pt-1">
                            <label className="flex items-center gap-2 text-sm cursor-pointer">
                                <input type="checkbox" checked={form.same_day_allowed} onChange={e => set('same_day_allowed', e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                                <span className="text-gray-700 font-medium">Allow same-day bookings</span>
                            </label>
                            <label className="flex items-center gap-2 text-sm cursor-pointer">
                                <input type="checkbox" checked={form.auto_approve} onChange={e => set('auto_approve', e.target.checked)} className="w-4 h-4 text-indigo-600 rounded" />
                                <span className="text-gray-700 font-medium">Auto-approve reservations</span>
                            </label>
                        </div>
                    </div>

                    {/* Rules Text */}
                    <FIELD label="Amenity Rules">
                        <textarea rows={4} className={INPUT_CLS} value={form.rules} onChange={e => set('rules', e.target.value)} placeholder="Maximum 40 people&#10;No smoking&#10;Clean after use&#10;Quiet hours after 10 PM" />
                    </FIELD>

                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className="px-5 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-semibold disabled:opacity-60">
                            {saving ? 'Saving…' : (amenity ? 'Save Changes' : 'Create Amenity')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AmenityFormModal;
