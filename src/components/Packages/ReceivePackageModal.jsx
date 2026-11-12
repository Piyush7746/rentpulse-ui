import React, { useState, useEffect } from 'react';
import { X, Package, MapPin, Building, ChevronDown } from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { packagesService } from '../../backend/services/packages';

const CARRIERS = ['Amazon', 'UPS', 'FedEx', 'Canada Post', 'Purolator', 'DHL', 'Other'];
const PACKAGE_TYPES = ['Small', 'Medium', 'Large', 'Envelope', 'Oversized', 'Other'];

const ReceivePackageModal = ({ isOpen, onClose, property, units = [], tenants = [], onPackageCreated }) => {
    const [form, setForm] = useState({
        carrier: '',
        tracking_number: '',
        package_type: 'Small',
        status: 'Received',
        location_id: '',
        notes: '',
    });
    const [unitSearch, setUnitSearch] = useState('');
    const [selectedUnit, setSelectedUnit] = useState(null);
    const [selectedTenant, setSelectedTenant] = useState(null);
    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [showUnitDropdown, setShowUnitDropdown] = useState(false);

    useEffect(() => {
        if (isOpen && property?.id) {
            packagesService.fetchLocations(property.id).then(setLocations).catch(() => {});
        }
        if (!isOpen) {
            setForm({ carrier: '', tracking_number: '', package_type: 'Small', status: 'Received', location_id: '', notes: '' });
            setUnitSearch(''); setSelectedUnit(null); setSelectedTenant(null); setError(null);
        }
    }, [isOpen, property?.id]);

    // When unit is selected, auto-pick the active tenant
    const handleUnitSelect = (unit) => {
        setSelectedUnit(unit);
        setShowUnitDropdown(false);
        setUnitSearch(`Unit ${unit.unit_number}`);
        const activeTenant = tenants.find(t => t.unit_id === unit.id);
        setSelectedTenant(activeTenant || null);
    };

    const filteredUnits = units.filter(u => {
        const q = unitSearch.toLowerCase();
        const matchUnit = u.unit_number?.toLowerCase().includes(q);
        const t = tenants.find(x => x.unit_id === u.id);
        const matchTenant = t?.name?.toLowerCase().includes(q);
        return matchUnit || matchTenant;
    }).slice(0, 8);

    const handleSubmit = async () => {
        if (!form.carrier) { setError('Carrier is required.'); return; }
        if (!selectedUnit) { setError('Please select a unit.'); return; }

        setLoading(true);
        setError(null);
        try {
            const pkg = await packagesService.createPackage({
                property_id: property.id,
                unit_id: selectedUnit.id,
                tenant_id: selectedTenant?.id || null,
                carrier: form.carrier,
                tracking_number: form.tracking_number || null,
                package_type: form.package_type,
                status: form.status,
                location_id: form.location_id || null,
                notes: form.notes || null,
            });
            onPackageCreated?.(pkg);
            onClose();
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Receive Package" size="md">
            <div className="space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">{error}</div>}

                {/* Carrier */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Carrier *</label>
                    <div className="grid grid-cols-4 gap-2">
                        {CARRIERS.map(c => (
                            <button key={c} type="button"
                                onClick={() => setForm(f => ({ ...f, carrier: c }))}
                                className={`px-3 py-2 text-xs rounded-xl border font-semibold transition-all ${form.carrier === c ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-300'}`}>
                                {c}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tracking Number */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Tracking Number</label>
                    <input
                        type="text"
                        value={form.tracking_number}
                        onChange={e => setForm(f => ({ ...f, tracking_number: e.target.value }))}
                        placeholder="e.g. 1Z999AA10123456784"
                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>

                {/* Unit Search */}
                <div className="relative">
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Unit & Tenant *</label>
                    <div className="relative">
                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            value={unitSearch}
                            onChange={e => { setUnitSearch(e.target.value); setShowUnitDropdown(true); setSelectedUnit(null); setSelectedTenant(null); }}
                            onFocus={() => setShowUnitDropdown(true)}
                            placeholder="Search by unit number or tenant name..."
                            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                        />
                    </div>
                    {showUnitDropdown && unitSearch && filteredUnits.length > 0 && (
                        <div className="absolute z-50 top-full mt-1 w-full bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
                            {filteredUnits.map(u => {
                                const t = tenants.find(x => x.unit_id === u.id);
                                return (
                                    <button key={u.id} type="button"
                                        onMouseDown={() => handleUnitSelect(u)}
                                        className="w-full px-4 py-2.5 text-left hover:bg-indigo-50 transition-colors flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 text-xs font-bold shrink-0">{u.unit_number}</div>
                                        <div>
                                            <div className="text-sm font-semibold text-gray-900">Unit {u.unit_number}</div>
                                            <div className="text-xs text-gray-500">{t ? t.name : 'No tenant'}</div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Selected summary */}
                {selectedUnit && (
                    <div className="p-3 bg-indigo-50 rounded-xl flex items-center gap-3 text-sm">
                        <Package className="h-4 w-4 text-indigo-600" />
                        <div>
                            <span className="font-semibold text-indigo-900">Unit {selectedUnit.unit_number}</span>
                            {selectedTenant && <span className="text-indigo-700"> — {selectedTenant.name}</span>}
                        </div>
                    </div>
                )}

                {/* Package Type & Status */}
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">Package Type</label>
                        <select value={form.package_type} onChange={e => setForm(f => ({ ...f, package_type: e.target.value }))}
                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                            {PACKAGE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">Initial Status</label>
                        <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                            className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                            {['Received', 'Ready for Pickup'].map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                </div>

                {/* Storage Location */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Storage Location</label>
                    <select value={form.location_id} onChange={e => setForm(f => ({ ...f, location_id: e.target.value }))}
                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white">
                        <option value="">No specific location</option>
                        {locations.filter(l => l.status === 'active').map(l => (
                            <option key={l.id} value={l.id}>{l.name}</option>
                        ))}
                    </select>
                </div>

                {/* Notes */}
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Notes</label>
                    <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                        rows={2} placeholder="Any special notes..."
                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none" />
                </div>

                <div className="flex gap-3 pt-1">
                    <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
                    <Button variant="primary" onClick={handleSubmit} loading={loading} className="flex-1">
                        <Package className="h-4 w-4" /> Receive Package
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ReceivePackageModal;
