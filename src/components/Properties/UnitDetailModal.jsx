import React, { useState, useEffect } from 'react';
import { 
    Home, User, Calendar, DollarSign, Bed, Bath, Square, 
    Wrench, Edit3, Trash2, CheckCircle2, AlertCircle, X, Shield,
    Car, Archive, Sparkles
} from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import Input, { Select } from '../Common/Input';
import { unitsService } from '../../backend/services/units';
import { parkingService } from '../../backend/services/parking';
import { storageService } from '../../backend/services/storage';
import { amenitiesService } from '../../backend/services/amenities';
import { workOrdersService } from '../../backend/services/workOrders';
import { showingsService } from '../../backend/services/showings';

const STATUS_CONFIGS = {
    vacant: { label: 'Vacant', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    ready: { label: 'Ready to List', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    listed: { label: 'Listed', bg: 'bg-violet-50 text-violet-700 border-violet-200' },
    application_pending: { label: 'App Pending', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
    lease_offered: { label: 'Lease Offered', bg: 'bg-orange-50 text-orange-700 border-orange-200' },
    lease_signed: { label: 'Lease Signed', bg: 'bg-green-50 text-green-700 border-green-200' },
    occupied: { label: 'Occupied', bg: 'bg-blue-50 text-blue-700 border-blue-200' },
    notice_given: { label: 'Notice Given', bg: 'bg-rose-50 text-rose-700 border-rose-200' },
    maintenance: { label: 'Maintenance', bg: 'bg-red-50 text-red-700 border-red-200' },
    renovation: { label: 'Renovation', bg: 'bg-purple-50 text-purple-700 border-purple-200' },
    reserved: { label: 'Reserved', bg: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    inactive: { label: 'Inactive', bg: 'bg-gray-50 text-gray-700 border-gray-200' }
};

const UnitDetailModal = ({ unit, isOpen, onClose, onUnitUpdated, onUnitDeleted }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        unit_number: '',
        market_rent: '',
        bedrooms: '',
        bathrooms: '',
        sq_ft: '',
        status: 'vacant'
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [resources, setResources] = useState({ parking: [], storage: [], loading: false });
    const [amenityReservations, setAmenityReservations] = useState([]);
    const [unitWorkOrders, setUnitWorkOrders] = useState([]);
    const [unitShowings, setUnitShowings] = useState([]);

    useEffect(() => {
        if (unit) {
            setFormData({
                unit_number: unit.unit_number || '',
                market_rent: unit.market_rent || '',
                bedrooms: unit.bedrooms || 1,
                bathrooms: unit.bathrooms || 1,
                sq_ft: unit.sq_ft || '',
                status: unit.status || 'vacant'
            });
            setIsEditing(false);
            setError(null);
            
            // Fetch associated resources
            setResources(prev => ({ ...prev, loading: true }));
            Promise.all([
                parkingService.fetchUnitSpaces(unit.id).catch(() => []),
                storageService.fetchUnitLockers(unit.id).catch(() => []),
                amenitiesService.fetchReservations({ unitId: unit.id }).catch(() => []),
                workOrdersService.fetchWorkOrders({ unitId: unit.id, limit: 5 }).catch(() => ({ data: [] })),
                showingsService.list({ unitId: unit.id, status: 'scheduled' }).catch(() => [])
            ]).then(([parking, storage, reservations, woRes, showings]) => {
                setResources({ parking, storage, loading: false });
                const upcoming = (reservations || []).filter(r =>
                    ['pending', 'confirmed'].includes(r.status) && new Date(r.end_time) > new Date()
                ).sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
                setAmenityReservations(upcoming);
                setUnitWorkOrders(woRes?.data || []);
                setUnitShowings(showings || []);
            });
        }
    }, [unit]);

    if (!unit) return null;

    const handleSave = async () => {
        setLoading(true);
        setError(null);
        try {
            const updated = await unitsService.updateUnit(unit.id, {
                unit_number: formData.unit_number,
                market_rent: Number(formData.market_rent) || 0,
                bedrooms: Number(formData.bedrooms) || 1,
                bathrooms: Number(formData.bathrooms) || 1,
                sq_ft: formData.sq_ft ? Number(formData.sq_ft) : null,
                status: formData.status
            });
            setIsEditing(false);
            if (onUnitUpdated) onUnitUpdated(updated);
        } catch (err) {
            setError(err.message || 'Failed to update unit');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Are you sure you want to delete Unit ${unit.unit_number}?`)) return;
        setLoading(true);
        try {
            await unitsService.deleteUnit(unit.id);
            if (onUnitDeleted) onUnitDeleted(unit.id);
            onClose();
        } catch (err) {
            setError(err.message || 'Failed to delete unit');
        } finally {
            setLoading(false);
        }
    };

    const statusBadge = STATUS_CONFIGS[formData.status] || STATUS_CONFIGS.vacant;

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Unit ${unit.unit_number} Overview`}
            maxWidth="max-w-xl"
            footer={
                <div className="flex items-center justify-between w-full">
                    <div>
                        <Button 
                            variant="ghost" 
                            className="text-red-600 hover:bg-red-50"
                            onClick={handleDelete}
                            disabled={loading}
                        >
                            <Trash2 className="h-4 w-4 mr-1.5" />
                            Delete Unit
                        </Button>
                    </div>
                    <div className="flex items-center gap-2">
                        {isEditing ? (
                            <>
                                <Button variant="ghost" onClick={() => setIsEditing(false)} disabled={loading}>
                                    Cancel
                                </Button>
                                <Button onClick={handleSave} isLoading={loading}>
                                    Save Changes
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button variant="ghost" onClick={onClose}>
                                    Close
                                </Button>
                                <Button variant="outline" onClick={() => setIsEditing(true)}>
                                    <Edit3 className="h-4 w-4 mr-1.5" />
                                    Edit Unit
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            }
        >
            <div className="space-y-6">
                {error && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Top Quick Header */}
                <div className="flex items-start justify-between p-4 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-2xl font-black text-gray-900">Unit {unit.unit_number}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 border rounded-full uppercase tracking-wider ${statusBadge.bg}`}>
                                {statusBadge.label}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                            {unit.building?.name || 'Main Building'} • Floor {unit.floor_number || '1'}
                        </p>
                    </div>

                    <div className="text-right">
                        <span className="text-xs text-gray-400 font-medium">Monthly Rent</span>
                        <p className="text-xl font-black text-emerald-600">${Number(formData.market_rent).toLocaleString()}</p>
                    </div>
                </div>

                {/* Edit Form or Read-only Grid */}
                {isEditing ? (
                    <div className="space-y-4 p-4 bg-gray-50/70 rounded-2xl border border-gray-200">
                        <div className="grid grid-cols-2 gap-3">
                            <Input
                                label="Unit Number"
                                value={formData.unit_number}
                                onChange={(e) => setFormData(prev => ({ ...prev, unit_number: e.target.value }))}
                            />
                            <Input
                                label="Market Rent ($)"
                                type="number"
                                value={formData.market_rent}
                                onChange={(e) => setFormData(prev => ({ ...prev, market_rent: e.target.value }))}
                            />
                            <div>
                                <Select
                                    label="Status"
                                    value={formData.status}
                                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                                >
                                    {Object.entries(STATUS_CONFIGS).map(([key, cfg]) => (
                                        <option key={key} value={key}>{cfg.label}</option>
                                    ))}
                                </Select>
                            </div>
                            <Input
                                label="Square Feet"
                                type="number"
                                value={formData.sq_ft}
                                onChange={(e) => setFormData(prev => ({ ...prev, sq_ft: e.target.value }))}
                            />
                            <Input
                                label="Bedrooms"
                                type="number"
                                value={formData.bedrooms}
                                onChange={(e) => setFormData(prev => ({ ...prev, bedrooms: e.target.value }))}
                            />
                            <Input
                                label="Bathrooms"
                                type="number"
                                value={formData.bathrooms}
                                onChange={(e) => setFormData(prev => ({ ...prev, bathrooms: e.target.value }))}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-3 gap-3">
                        <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-center">
                            <Bed className="h-4 w-4 mx-auto text-gray-400 mb-1" />
                            <span className="text-[10px] text-gray-400 uppercase font-bold">Bedrooms</span>
                            <p className="text-base font-bold text-gray-800">{formData.bedrooms}</p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-center">
                            <Bath className="h-4 w-4 mx-auto text-gray-400 mb-1" />
                            <span className="text-[10px] text-gray-400 uppercase font-bold">Bathrooms</span>
                            <p className="text-base font-bold text-gray-800">{formData.bathrooms}</p>
                        </div>
                        <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-center">
                            <Square className="h-4 w-4 mx-auto text-gray-400 mb-1" />
                            <span className="text-[10px] text-gray-400 uppercase font-bold">Area</span>
                            <p className="text-base font-bold text-gray-800">{formData.sq_ft ? `${formData.sq_ft} sqft` : 'N/A'}</p>
                        </div>
                    </div>
                )}

                {/* Tenant & Lease Section */}
                <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-200/80 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5" />
                        Current Occupancy
                    </h4>
                    {unit.status === 'occupied' || unit.active_lease ? (
                        <div className="p-3 bg-white rounded-xl border border-gray-200 text-xs space-y-1.5">
                            <div className="flex justify-between items-center">
                                <span className="font-bold text-gray-900">{unit.tenant_name || 'Active Tenant'}</span>
                                <span className="text-emerald-700 font-semibold">${unit.active_lease?.monthly_rent || formData.market_rent}/mo</span>
                            </div>
                            <p className="text-gray-500">{unit.tenant_email || 'Lease on file'}</p>
                        </div>
                    ) : (
                        <div className="p-3 bg-white rounded-xl border border-dashed border-gray-200 text-center text-xs text-gray-400">
                            No active tenant assigned to this unit.
                        </div>
                    )}
                </div>

                {/* Assigned Resources (Parking & Storage) */}
                {(resources.parking.length > 0 || resources.storage.length > 0) && (
                    <div className="grid grid-cols-2 gap-3">
                        {resources.parking.length > 0 && (
                            <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-200/80 space-y-3">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                                    <Car className="h-3.5 w-3.5" />
                                    Parking
                                </h4>
                                <div className="space-y-2">
                                    {resources.parking.map(p => (
                                        <div key={p.id} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs flex justify-between items-center">
                                            <span className="font-bold text-gray-900">{p.parking_space?.space_id}</span>
                                            <span className="text-gray-500 capitalize">{p.parking_space?.type}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                        {resources.storage.length > 0 && (
                            <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-200/80 space-y-3">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                                    <Archive className="h-3.5 w-3.5" />
                                    Storage
                                </h4>
                                <div className="space-y-2">
                                    {resources.storage.map(s => (
                                        <div key={s.id} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs flex justify-between items-center">
                                            <span className="font-bold text-gray-900">{s.storage_locker?.locker_id}</span>
                                            <span className="text-gray-500">{s.storage_locker?.location || '—'}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Amenity Reservations */}
                {amenityReservations.length > 0 && (
                    <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-200/80 space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5" />
                            Upcoming Amenity Reservations
                        </h4>
                        <div className="space-y-2">
                            {amenityReservations.map(r => (
                                <div key={r.id} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs">
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold text-gray-900">{r.amenity?.name}</span>
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                                            r.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                                        }`}>{r.status}</span>
                                    </div>
                                    <p className="text-gray-400 mt-0.5">
                                        {new Date(r.start_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        {' · '}
                                        {new Date(r.start_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                                        {' – '}
                                        {new Date(r.end_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {/* Upcoming Showings (Phase 18) */}
                {unitShowings.length > 0 && (
                    <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-200/80 space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" />
                            Upcoming Showings ({unitShowings.length})
                        </h4>
                        <div className="space-y-2">
                            {unitShowings.map(s => (
                                <div key={s.id} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs flex justify-between items-center">
                                    <div>
                                        <div className="font-bold text-gray-900">{s.prospect?.name || 'Prospect'}</div>
                                        <p className="text-[10px] text-gray-400 mt-0.5">
                                            {new Date(s.showing_date).toLocaleDateString()} · {s.start_time?.slice(0, 5)} - {s.end_time?.slice(0, 5)}
                                        </p>
                                    </div>
                                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-50 text-blue-700 border border-blue-200 capitalize">
                                        {s.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {/* Recent Maintenance & Work Orders */}
                {unitWorkOrders.length > 0 && (
                    <div className="p-4 bg-gray-50/50 rounded-2xl border border-gray-200/80 space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                            <Wrench className="h-3.5 w-3.5" />
                            Recent Work Orders ({unitWorkOrders.length})
                        </h4>
                        <div className="space-y-2">
                            {unitWorkOrders.map(wo => (
                                <div key={wo.id} className="p-2.5 bg-white rounded-xl border border-gray-200 text-xs flex justify-between items-center">
                                    <div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="font-bold text-gray-900">{wo.wo_number}</span>
                                            <span className="text-gray-500 font-medium truncate max-w-[150px]">{wo.title}</span>
                                        </div>
                                        <p className="text-[10px] text-gray-400 mt-0.5">
                                            {new Date(wo.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-gray-100 text-gray-700">
                                        {wo.status}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default UnitDetailModal;
