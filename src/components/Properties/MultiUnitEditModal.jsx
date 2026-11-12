import React, { useState, useEffect } from 'react';
import {
    Building2, Layers, Plus, Edit3, Check, X,
    ChevronDown, ChevronRight, Home,
    RefreshCw, AlertCircle, Save, Sparkles, Trash2
} from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { buildingsService } from '../../backend/services/buildings';
import { floorsService } from '../../backend/services/floors';
import { unitsService } from '../../backend/services/units';
import { propertiesService } from '../../backend/services/properties';

// ─── Inline text editor ───────────────────────────────────────────────────────
const InlineEdit = ({ value, onSave }) => {
    const [editing, setEditing] = useState(false);
    const [val, setVal] = useState(value);
    const commit = async () => {
        if (val.trim() && val.trim() !== value) await onSave(val.trim());
        setEditing(false);
    };
    if (!editing) return (
        <button onClick={() => { setVal(value); setEditing(true); }}
            className="flex items-center gap-1.5 text-sm font-semibold text-gray-800 hover:text-primary-600 group text-left">
            <span>{value}</span>
            <Edit3 className="h-3 w-3 text-gray-400 group-hover:text-primary-600 opacity-70 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0" />
        </button>
    );
    return (
        <div className="flex items-center gap-1">
            <input autoFocus value={val} onChange={e => setVal(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') commit(); if (e.key === 'Escape') setEditing(false); }}
                className="text-sm font-semibold border border-primary-400 rounded-lg px-2 py-0.5 focus:outline-none" />
            <button onClick={commit} className="p-1 text-emerald-600 hover:text-emerald-700"><Check className="h-4 w-4" /></button>
            <button onClick={() => setEditing(false)} className="p-1 text-gray-400 hover:text-gray-600"><X className="h-4 w-4" /></button>
        </div>
    );
};

// ─── Unit row (view + edit) ───────────────────────────────────────────────────
const UnitRowItem = ({ unit, onRefresh }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [rent, setRent] = useState(unit.market_rent || '');
    const [unitNum, setUnitNum] = useState(unit.unit_number || '');
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await unitsService.updateUnit(unit.id, { unit_number: unitNum, market_rent: parseFloat(rent) || 0 });
            setIsEditing(false);
            onRefresh();
        } catch (e) { alert(e.message || 'Failed to update unit'); }
        finally { setSaving(false); }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Delete unit #${unit.unit_number}?`)) return;
        setDeleting(true);
        try { await unitsService.deleteUnit(unit.id); onRefresh(); }
        catch (e) { alert(e.message || 'Failed to delete unit'); }
        finally { setDeleting(false); }
    };

    if (isEditing) return (
        <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-primary-50/50 border border-primary-200 rounded-xl">
            <input value={unitNum} onChange={e => setUnitNum(e.target.value)} placeholder="Unit #"
                className="w-16 text-xs font-bold border border-gray-300 rounded-lg px-2 py-1 bg-white focus:outline-none focus:border-primary-500" />
            <div className="flex items-center gap-1 text-xs text-gray-500">
                $<input type="number" value={rent} onChange={e => setRent(e.target.value)} placeholder="Rent"
                    className="w-20 text-xs font-bold border border-gray-300 rounded-lg px-2 py-1 bg-white text-emerald-700 focus:outline-none focus:border-primary-500" />/mo
            </div>
            <div className="ml-auto flex items-center gap-1">
                <button onClick={handleSave} disabled={saving} className="p-1.5 text-emerald-600 hover:text-emerald-700 rounded-lg hover:bg-emerald-50">
                    {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                </button>
                <button onClick={() => setIsEditing(false)} className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                    <X className="h-4 w-4" />
                </button>
            </div>
        </div>
    );

    return (
        <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-white border border-gray-100 rounded-xl group hover:border-gray-300 transition-colors">
            <div className="flex items-center gap-2 min-w-0">
                <Home className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                <span className="text-xs font-bold text-gray-800 shrink-0">#{unit.unit_number}</span>
                <span className="text-[10px] text-gray-400 truncate">
                    {unit.bedrooms}bd · {unit.bathrooms}ba{unit.sq_ft ? ` · ${unit.sq_ft} sqft` : ''}
                </span>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <span className="text-xs font-bold text-emerald-600">${Number(unit.market_rent || 0).toLocaleString()}/mo</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wide
                    ${unit.status === 'occupied' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      unit.status === 'vacant' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      'bg-gray-50 text-gray-600 border-gray-200'}`}>
                    {unit.status || 'Vacant'}
                </span>
                <button onClick={() => setIsEditing(true)} title="Edit Unit"
                    className="p-1.5 text-gray-500 hover:text-primary-600 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity rounded-lg hover:bg-gray-100">
                    <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button onClick={handleDelete} disabled={deleting} title="Delete Unit"
                    className="p-1.5 text-gray-500 hover:text-red-600 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity rounded-lg hover:bg-red-50">
                    {deleting ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                </button>
            </div>
        </div>
    );
};

// ─── Add-unit form ────────────────────────────────────────────────────────────
const AddUnitForm = ({ floorId, floorNumber, buildingId, propertyId, onAdded, onCancel }) => {
    const [form, setForm] = useState({ unit_number: '', market_rent: '', bedrooms: 1, bathrooms: 1, sq_ft: '' });
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState(null);

    const handleSave = async () => {
        if (!form.unit_number.trim()) { setErr('Unit number is required'); return; }
        setSaving(true); setErr(null);
        try {
            await unitsService.bulkCreateUnits(propertyId, {
                explicitUnits: [{
                    unit_number: form.unit_number.trim(),
                    floor_id: floorId,
                    floor_number: floorNumber,
                    building_id: buildingId,
                    market_rent: parseFloat(form.market_rent) || 1800,
                    bedrooms: parseInt(form.bedrooms) || 1,
                    bathrooms: parseFloat(form.bathrooms) || 1,
                    sq_ft: form.sq_ft ? parseInt(form.sq_ft) : null,
                }]
            });
            onAdded();
        } catch (e) { setErr(e.message); }
        finally { setSaving(false); }
    };

    return (
        <div className="mt-2 p-3 bg-primary-50 rounded-xl border border-primary-200 space-y-2">
            {err && <p className="text-xs text-red-600">{err}</p>}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                    { label: 'Unit #', key: 'unit_number', type: 'text', placeholder: 'e.g. 101' },
                    { label: 'Rent ($)', key: 'market_rent', type: 'number', placeholder: '1800' },
                    { label: 'Sq Ft', key: 'sq_ft', type: 'number', placeholder: 'optional' },
                ].map(({ label, key, type, placeholder }) => (
                    <div key={key}>
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-0.5 block">{label}</label>
                        <input type={type} value={form[key]} placeholder={placeholder}
                            onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                            className="w-full text-xs border border-gray-300 rounded-lg px-2 py-1.5 focus:border-primary-500 focus:outline-none" />
                    </div>
                ))}
                <div>
                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-0.5 block">Beds</label>
                    <select value={form.bedrooms} onChange={e => setForm(p => ({ ...p, bedrooms: e.target.value }))}
                        className="w-full text-xs border border-gray-300 rounded-lg px-2 py-1.5 focus:border-primary-500 focus:outline-none">
                        {[0, 1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n === 0 ? 'Studio' : n}</option>)}
                    </select>
                </div>
                <div>
                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-0.5 block">Baths</label>
                    <select value={form.bathrooms} onChange={e => setForm(p => ({ ...p, bathrooms: e.target.value }))}
                        className="w-full text-xs border border-gray-300 rounded-lg px-2 py-1.5 focus:border-primary-500 focus:outline-none">
                        {[1, 1.5, 2, 2.5, 3].map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                </div>
            </div>
            <div className="flex items-center gap-2 pt-1">
                <Button size="sm" onClick={handleSave} disabled={saving}>
                    {saving ? <RefreshCw className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Plus className="h-3.5 w-3.5 mr-1" />}
                    Add Unit
                </Button>
                <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
            </div>
        </div>
    );
};

// ─── Floor row ────────────────────────────────────────────────────────────────
const FloorRow = ({ floor, building, propertyId, onRefresh }) => {
    const [expanded, setExpanded] = useState(true);
    const [addingUnit, setAddingUnit] = useState(false);
    const [deletingFloor, setDeletingFloor] = useState(false);

    const handleDeleteFloor = async (e) => {
        e.stopPropagation();
        const unitCount = (floor.units || []).length;
        const msg = unitCount > 0
            ? `Delete "${floor.floor_number}" and unassign its ${unitCount} unit(s)?`
            : `Delete "${floor.floor_number}"?`;
        if (!window.confirm(msg)) return;
        setDeletingFloor(true);
        try {
            await buildingsService.deleteBuildingFloor(building.id, floor.id);
            onRefresh();
        } catch (err) { alert(err.message || 'Failed to delete floor'); }
        finally { setDeletingFloor(false); }
    };

    const handleRenameFloor = async (newName) => {
        try {
            await floorsService.updateFloor(floor.id, { floor_number: newName });
            onRefresh();
        } catch (err) { alert(err.message || 'Failed to rename floor'); }
    };

    return (
        <div className="border border-gray-200 rounded-xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => setExpanded(p => !p)}>
                <div className="flex items-center gap-2 min-w-0">
                    {expanded ? <ChevronDown className="h-4 w-4 text-gray-400 shrink-0" /> : <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />}
                    <Layers className="h-4 w-4 text-primary-500 shrink-0" />
                    {floor.isUnassigned ? (
                        <span className="text-xs font-bold text-amber-700">Unassigned Units</span>
                    ) : (
                        <div onClick={e => e.stopPropagation()}>
                            <InlineEdit value={floor.floor_number} onSave={handleRenameFloor} />
                        </div>
                    )}
                    <span className="text-[10px] px-1.5 py-0.5 bg-white border border-gray-200 rounded-full text-gray-500 font-semibold shrink-0">
                        {(floor.units || []).length} unit{(floor.units || []).length !== 1 ? 's' : ''}
                    </span>
                </div>
                <div className="flex items-center gap-2 ml-auto sm:ml-0">
                    <button onClick={e => { e.stopPropagation(); setAddingUnit(p => !p); setExpanded(true); }}
                        className="text-xs font-bold text-primary-700 bg-white sm:bg-transparent border border-primary-200 sm:border-transparent hover:text-primary-800 flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-primary-50 transition-colors">
                        <Plus className="h-3.5 w-3.5" /> Add Unit
                    </button>
                    {!floor.isUnassigned && (
                        <button onClick={handleDeleteFloor} disabled={deletingFloor}
                            className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors" title="Delete Floor">
                            {deletingFloor ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        </button>
                    )}
                </div>
            </div>
            {expanded && (
                <div className="p-3 space-y-2">
                    {(floor.units || []).length === 0 && !addingUnit && (
                        <p className="text-[11px] text-gray-400 text-center py-2">No units on this floor yet. Click "Add Unit" above.</p>
                    )}
                    {(floor.units || []).map(unit => (
                        <UnitRowItem key={unit.id} unit={unit} onRefresh={onRefresh} />
                    ))}
                    {addingUnit && (
                        <AddUnitForm floorId={floor.isUnassigned ? null : floor.id} floorNumber={floor.isUnassigned ? '1' : floor.floor_number}
                            buildingId={building.id} propertyId={propertyId}
                            onAdded={() => { setAddingUnit(false); onRefresh(); }}
                            onCancel={() => setAddingUnit(false)} />
                    )}
                </div>
            )}
        </div>
    );
};

// ─── Building panel ───────────────────────────────────────────────────────────
const BuildingPanel = ({ building, propertyId, onRefresh: onParentRefresh }) => {
    const [floors, setFloors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState(null);
    const [addingFloor, setAddingFloor] = useState(false);
    const [newFloorName, setNewFloorName] = useState('');
    const [savingFloor, setSavingFloor] = useState(false);
    const [deletingBuilding, setDeletingBuilding] = useState(false);

    const loadFloors = async () => {
        setLoading(true);
        setErr(null);
        try {
            const [floorsData, unitsData] = await Promise.all([
                buildingsService.getBuildingFloors(building.id),
                buildingsService.getBuildingUnits(building.id)
            ]);
            const floorMap = {};
            const floorByName = {};
            (floorsData || []).forEach(f => {
                floorMap[f.id] = { ...f, units: [] };
                if (f.floor_number) floorByName[String(f.floor_number).toLowerCase().trim()] = f.id;
            });
            const unassignedUnits = [];
            (unitsData || []).forEach(u => {
                if (u.floor_id && floorMap[u.floor_id]) {
                    floorMap[u.floor_id].units.push(u);
                } else if (u.floor_number && floorByName[String(u.floor_number).toLowerCase().trim()]) {
                    floorMap[floorByName[String(u.floor_number).toLowerCase().trim()]].units.push(u);
                } else {
                    unassignedUnits.push(u);
                }
            });
            const resultFloors = Object.values(floorMap);
            if (unassignedUnits.length > 0) {
                resultFloors.push({
                    id: 'unassigned',
                    floor_number: 'Unassigned Units',
                    units: unassignedUnits,
                    isUnassigned: true
                });
            }
            setFloors(resultFloors);
        } catch (e) {
            console.error('BuildingPanel error:', e);
            setErr(e.message || 'Failed to load floors');
        } finally { setLoading(false); }
    };

    useEffect(() => { loadFloors(); }, [building.id]);

    const handleAddFloor = async () => {
        if (!newFloorName.trim()) return;
        setSavingFloor(true);
        try {
            await buildingsService.createBuildingFloor(building.id, { floor_number: newFloorName.trim() });
            setNewFloorName('');
            setAddingFloor(false);
            loadFloors();
        } catch (e) { alert(e.message || 'Failed to create floor'); }
        finally { setSavingFloor(false); }
    };

    const handleDeleteBuilding = async () => {
        if (!window.confirm(`Delete building "${building.name}" and all its floors/units?`)) return;
        setDeletingBuilding(true);
        try { await buildingsService.deleteBuilding(building.id); onParentRefresh(); }
        catch (e) { alert(e.message || 'Failed to delete building'); }
        finally { setDeletingBuilding(false); }
    };

    return (
        <div className="border border-gray-200 rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 sm:px-4 py-3 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
                <div className="flex items-center gap-2 min-w-0">
                    <Building2 className="h-4 w-4 text-primary-600 shrink-0" />
                    <InlineEdit value={building.name}
                        onSave={async name => { await buildingsService.updateBuilding(building.id, { name }); onParentRefresh(); }} />
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-primary-50 text-primary-700 border border-primary-100 rounded-full shrink-0">
                        {floors.length} floor{floors.length !== 1 ? 's' : ''}
                    </span>
                </div>
                <div className="flex items-center gap-2 ml-auto sm:ml-0">
                    <button onClick={() => setAddingFloor(p => !p)}
                        className="text-xs font-bold text-primary-700 bg-white sm:bg-transparent border border-primary-200 sm:border-transparent hover:text-primary-800 flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-primary-50 transition-colors">
                        <Plus className="h-3.5 w-3.5" /> Add Floor
                    </button>
                    <button onClick={handleDeleteBuilding} disabled={deletingBuilding} title="Delete Building"
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors">
                        {deletingBuilding ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                </div>
            </div>

            {/* Add floor form */}
            {addingFloor && (
                <div className="px-3.5 sm:px-4 py-3 bg-primary-50/60 border-b border-primary-100 flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <Layers className="h-4 w-4 text-primary-500 shrink-0" />
                    <input autoFocus value={newFloorName} onChange={e => setNewFloorName(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') handleAddFloor(); if (e.key === 'Escape') setAddingFloor(false); }}
                        placeholder="e.g. Floor 4 or Penthouse"
                        className="flex-1 min-w-[150px] text-xs border border-primary-300 rounded-lg px-2.5 py-2 focus:outline-none focus:border-primary-500 bg-white" />
                    <div className="flex items-center gap-1.5 w-full sm:w-auto">
                        <Button size="sm" onClick={handleAddFloor} disabled={savingFloor} className="flex-1 sm:flex-initial text-xs">
                            {savingFloor ? <RefreshCw className="h-3.5 w-3.5 animate-spin mr-1" /> : null}
                            Add Floor
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setAddingFloor(false)} className="flex-1 sm:flex-initial text-xs">Cancel</Button>
                    </div>
                </div>
            )}

            {/* Floor list */}
            <div className="p-4 space-y-3">
                {err && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                        <AlertCircle className="h-4 w-4 shrink-0" />{err}
                    </div>
                )}
                {loading ? (
                    <div className="flex items-center justify-center py-6">
                        <RefreshCw className="h-5 w-5 animate-spin text-primary-400" />
                        <span className="ml-2 text-xs text-gray-500">Loading floors...</span>
                    </div>
                ) : floors.length === 0 ? (
                    <div className="text-center py-6">
                        <Layers className="h-8 w-8 mx-auto text-gray-300 mb-2" />
                        <p className="text-xs text-gray-500">No floors yet. Click "Add Floor" above to start.</p>
                    </div>
                ) : (
                    floors.map(floor => (
                        <FloorRow key={floor.id} floor={floor} building={building} propertyId={propertyId} onRefresh={loadFloors} />
                    ))
                )}
            </div>
        </div>
    );
};

// ─── Main Modal ───────────────────────────────────────────────────────────────
const MultiUnitEditModal = ({ isOpen, onClose, property, onSaved }) => {
    const [activeTab, setActiveTab] = useState('details');
    const [buildings, setBuildings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [savingInfo, setSavingInfo] = useState(false);
    const [addingBuilding, setAddingBuilding] = useState(false);
    const [newBuildingName, setNewBuildingName] = useState('');
    const [savingBuilding, setSavingBuilding] = useState(false);

    const [info, setInfo] = useState({
        title: '',
        street_address: '',
        city: '',
        province: 'NL',
        postal_code: '',
        rent: '',
        description: '',
        year_built: '',
        parking_type: 'none',
        furnishing_status: 'unfurnished',
        rental_strategy: 'whole_unit',
        utilities: { electricity: 'tenant', water: 'tenant', heat: 'tenant', internet: 'tenant', garbage: 'tenant' },
        safety_features: { smoke_alarm: false, co_detector: false }
    });

    const loadData = async () => {
        if (!property?.id) return;
        setLoading(true);
        setError(null);
        try {
            const [fullProp, bldgs] = await Promise.all([
                propertiesService.getProperty(property.id).catch(() => null),
                buildingsService.getBuildingsForProperty(property.id).catch(() => [])
            ]);
            const p = fullProp || property;
            setInfo({
                title: p.title || '',
                street_address: p.street_address || (p.address ? p.address.split(',')[0].trim() : ''),
                city: p.city || '',
                province: p.province || 'NL',
                postal_code: p.postal_code || '',
                rent: p.rent || '',
                description: p.description || '',
                year_built: p.year_built || '',
                parking_type: p.parking_type || 'none',
                furnishing_status: p.furnishing_status || 'unfurnished',
                rental_strategy: p.rental_strategy || 'whole_unit',
                utilities: (p.utilities && Object.keys(p.utilities).length > 0) ? p.utilities
                    : { electricity: 'tenant', water: 'tenant', heat: 'tenant', internet: 'tenant', garbage: 'tenant' },
                safety_features: p.safety_features || { smoke_alarm: false, co_detector: false }
            });
            setBuildings(bldgs || []);
        } catch (e) {
            setError(e.message || 'Failed to load complex data');
        } finally { setLoading(false); }
    };

    useEffect(() => {
        if (isOpen && property?.id) { loadData(); setSaveSuccess(false); }
    }, [isOpen, property?.id]);

    const handleSaveInfo = async () => {
        setSavingInfo(true); setError(null);
        try {
            const fullAddress = [info.street_address, info.city, info.province, info.postal_code].filter(Boolean).join(', ');
            const payload = { ...info, address: fullAddress, rent: info.rent ? parseFloat(info.rent) : null, year_built: info.year_built ? parseInt(info.year_built) : null };
            const updated = await propertiesService.updateProperty({ id: property.id, propertyData: payload });
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 2500);
            onSaved?.(updated);
        } catch (e) { setError(e.message || 'Failed to save complex info'); }
        finally { setSavingInfo(false); }
    };

    const handleAddBuilding = async () => {
        if (!newBuildingName.trim()) return;
        setSavingBuilding(true);
        try {
            await buildingsService.createBuilding(property.id, { name: newBuildingName.trim() });
            setNewBuildingName('');
            setAddingBuilding(false);
            await loadData();
        } catch (e) { alert(e.message || 'Failed to create building'); }
        finally { setSavingBuilding(false); }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}
            title={<div className="flex items-center gap-2"><Building2 className="h-5 w-5 text-primary-600 shrink-0" /><span className="truncate">Edit Complex: {info.title || property?.title}</span></div>}
            maxWidth="max-w-3xl"
            fullScreenOnMobile={true}>
            <div className="space-y-4 sm:space-y-5">
                {/* Tabs */}
                <div className="flex border-b border-gray-200">
                    {[
                        { 
                            key: 'details', 
                            icon: <Home className="h-4 w-4 shrink-0" />, 
                            label: 'Complex Profile & Specs',
                            mobileLabel: 'Profile & Specs'
                        },
                        { 
                            key: 'structure', 
                            icon: <Layers className="h-4 w-4 shrink-0" />, 
                            label: 'Buildings, Floors & Units',
                            mobileLabel: 'Floors & Units',
                            badge: buildings.length > 0 ? buildings.length : null 
                        }
                    ].map(tab => (
                        <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                            className={`pb-3 px-3 sm:px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 sm:gap-2 flex-1 sm:flex-initial justify-center sm:justify-start
                                ${activeTab === tab.key ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>
                            {tab.icon}
                            <span className="hidden sm:inline">{tab.label}</span>
                            <span className="sm:hidden">{tab.mobileLabel}</span>
                            {tab.badge && <span className="ml-1 text-[10px] px-1.5 bg-gray-100 text-gray-600 rounded-full">{tab.badge}</span>}
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                        <AlertCircle className="h-4 w-4 shrink-0" />{error}
                    </div>
                )}

                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <RefreshCw className="h-6 w-6 animate-spin text-primary-500" />
                        <span className="ml-2 text-xs font-semibold text-gray-500">Loading saved complex info...</span>
                    </div>
                ) : activeTab === 'details' ? (
                    /* ── TAB 1: PROFILE & SPECS ─────────────────────────────── */
                    <div className="space-y-5">
                        {saveSuccess && (
                            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-700 flex items-center gap-2">
                                <Check className="h-4 w-4 text-emerald-600" />Complex information updated successfully!
                            </div>
                        )}

                        {/* Location */}
                        <div className="p-4 bg-gray-50/80 rounded-2xl border border-gray-200 space-y-3">
                            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                                <Home className="h-3.5 w-3.5 text-primary-600" />Basic & Location Information
                            </h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="sm:col-span-2">
                                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Complex Name</label>
                                    <input value={info.title} onChange={e => setInfo(p => ({ ...p, title: e.target.value }))}
                                        placeholder="e.g. Skyline Towers"
                                        className="w-full text-xs font-medium border border-gray-300 rounded-xl px-3 py-2 focus:border-primary-500 focus:outline-none bg-white" />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Street Address</label>
                                    <input value={info.street_address} onChange={e => setInfo(p => ({ ...p, street_address: e.target.value }))}
                                        placeholder="e.g. 123 Main Street"
                                        className="w-full text-xs font-medium border border-gray-300 rounded-xl px-3 py-2 focus:border-primary-500 focus:outline-none bg-white" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Province</label>
                                    <select value={info.province} onChange={e => setInfo(p => ({ ...p, province: e.target.value, city: '' }))}
                                        className="w-full text-xs font-medium border border-gray-300 rounded-xl px-3 py-2 focus:border-primary-500 focus:outline-none bg-white">
                                        {['NL','ON','BC','AB','QC','NS','NB','MB','SK','PE','NT','YT','NU'].map(pr => <option key={pr} value={pr}>{pr}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">City</label>
                                    <input value={info.city} onChange={e => setInfo(p => ({ ...p, city: e.target.value }))}
                                        placeholder="e.g. St. John's"
                                        className="w-full text-xs font-medium border border-gray-300 rounded-xl px-3 py-2 focus:border-primary-500 focus:outline-none bg-white" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Postal Code</label>
                                    <input value={info.postal_code} onChange={e => setInfo(p => ({ ...p, postal_code: e.target.value.toUpperCase() }))}
                                        placeholder="e.g. A1A 1A1"
                                        className="w-full text-xs font-medium border border-gray-300 rounded-xl px-3 py-2 focus:border-primary-500 focus:outline-none bg-white" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Base / Starting Rent ($/mo)</label>
                                    <input type="number" value={info.rent} onChange={e => setInfo(p => ({ ...p, rent: e.target.value }))}
                                        placeholder="e.g. 1800"
                                        className="w-full text-xs font-semibold text-emerald-700 border border-gray-300 rounded-xl px-3 py-2 focus:border-primary-500 focus:outline-none bg-white" />
                                </div>
                            </div>
                        </div>

                        {/* Specs */}
                        <div className="p-4 bg-gray-50/80 rounded-2xl border border-gray-200 space-y-3">
                            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Specifications & Features</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Year Built</label>
                                    <input type="number" value={info.year_built} onChange={e => setInfo(p => ({ ...p, year_built: e.target.value }))}
                                        placeholder="e.g. 2020"
                                        className="w-full text-xs font-medium border border-gray-300 rounded-xl px-3 py-2 focus:border-primary-500 focus:outline-none bg-white" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Parking</label>
                                    <select value={info.parking_type} onChange={e => setInfo(p => ({ ...p, parking_type: e.target.value }))}
                                        className="w-full text-xs font-medium border border-gray-300 rounded-xl px-3 py-2 focus:border-primary-500 focus:outline-none bg-white">
                                        <option value="none">None</option>
                                        <option value="driveway">Driveway</option>
                                        <option value="garage">Garage</option>
                                        <option value="underground">Underground</option>
                                        <option value="surface">Surface Lot</option>
                                        <option value="street">Street Permit</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Furnishing</label>
                                    <select value={info.furnishing_status} onChange={e => setInfo(p => ({ ...p, furnishing_status: e.target.value }))}
                                        className="w-full text-xs font-medium border border-gray-300 rounded-xl px-3 py-2 focus:border-primary-500 focus:outline-none bg-white">
                                        <option value="unfurnished">Unfurnished</option>
                                        <option value="furnished">Furnished</option>
                                        <option value="semi-furnished">Semi-Furnished</option>
                                    </select>
                                </div>
                            </div>
                            {/* Utilities */}
                            <div className="pt-2">
                                <label className="text-[10px] font-bold uppercase text-gray-500 mb-2 block">Utilities</label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                    {[
                                        { key: 'heat', label: 'Heat' },
                                        { key: 'electricity', label: 'Electricity' },
                                        { key: 'water', label: 'Water' },
                                        { key: 'internet', label: 'Internet' }
                                    ].map(({ key, label }) => {
                                        const isIncluded = info.utilities?.[key] === 'included' || info.utilities?.[key] === 'landlord';
                                        return (
                                            <button key={key} type="button"
                                                onClick={() => setInfo(p => ({ ...p, utilities: { ...p.utilities, [key]: isIncluded ? 'tenant' : 'included' } }))}
                                                className={`px-3 py-2 rounded-xl text-xs font-bold border text-left transition-all ${isIncluded ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                                                <div className="flex items-center justify-between">
                                                    <span>{label}</span>
                                                    <span className={`text-[9px] px-1.5 rounded-full uppercase font-bold ${isIncluded ? 'bg-emerald-200/60 text-emerald-900' : 'bg-gray-100 text-gray-500'}`}>
                                                        {isIncluded ? 'Included' : 'Tenant'}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            {/* Safety */}
                            <div className="pt-2 flex items-center gap-6">
                                {[{ key: 'smoke_alarm', label: 'Smoke Alarm' }, { key: 'co_detector', label: 'CO Detector' }].map(({ key, label }) => (
                                    <label key={key} className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
                                        <input type="checkbox" checked={!!info.safety_features?.[key]}
                                            onChange={e => setInfo(p => ({ ...p, safety_features: { ...p.safety_features, [key]: e.target.checked } }))}
                                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 h-4 w-4" />
                                        {label}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Description & Amenities</label>
                            <textarea rows={3} value={info.description} onChange={e => setInfo(p => ({ ...p, description: e.target.value }))}
                                placeholder="Describe the complex, amenities (gym, pool, lounge), parking guidelines, etc."
                                className="w-full text-xs border border-gray-300 rounded-xl p-3 focus:border-primary-500 focus:outline-none bg-white" />
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-gray-100">
                            <span className="text-[11px] text-gray-400">All changes save directly to the complex profile.</span>
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <Button variant="ghost" size="sm" onClick={onClose} className="flex-1 sm:flex-initial">Cancel</Button>
                                <Button size="sm" onClick={handleSaveInfo} disabled={savingInfo} className="flex-1 sm:flex-initial">
                                    {savingInfo ? <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" /> : <Save className="h-3.5 w-3.5 mr-1.5" />}
                                    Save Complex Info
                                </Button>
                            </div>
                        </div>
                    </div>
                ) : (
                    /* ── TAB 2: STRUCTURE ───────────────────────────────────── */
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <p className="text-xs text-gray-500">Manage buildings, add floors, or edit units with specific rents.</p>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold px-2 py-0.5 bg-primary-50 text-primary-700 border border-primary-200 rounded-full">
                                    {buildings.length} Building{buildings.length !== 1 ? 's' : ''}
                                </span>
                                <button onClick={() => setAddingBuilding(p => !p)}
                                    className="text-[10px] font-bold text-primary-600 hover:text-primary-800 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-primary-50 border border-primary-200">
                                    <Plus className="h-3 w-3" /> Add Building
                                </button>
                            </div>
                        </div>

                        {addingBuilding && (
                            <div className="flex items-center gap-2 p-3 bg-primary-50/60 border border-primary-200 rounded-xl">
                                <Building2 className="h-4 w-4 text-primary-500 shrink-0" />
                                <input autoFocus value={newBuildingName} onChange={e => setNewBuildingName(e.target.value)}
                                    onKeyDown={e => { if (e.key === 'Enter') handleAddBuilding(); if (e.key === 'Escape') setAddingBuilding(false); }}
                                    placeholder="e.g. Building A or Tower 1"
                                    className="flex-1 text-xs border border-primary-300 rounded-lg px-2 py-1.5 focus:outline-none focus:border-primary-500" />
                                <Button size="sm" onClick={handleAddBuilding} disabled={savingBuilding}>
                                    {savingBuilding ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : 'Add'}
                                </Button>
                                <Button size="sm" variant="ghost" onClick={() => setAddingBuilding(false)}>Cancel</Button>
                            </div>
                        )}

                        {buildings.length === 0 && !addingBuilding ? (
                            <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                <Building2 className="h-10 w-10 mx-auto text-gray-300 mb-2" />
                                <p className="text-sm font-bold text-gray-700">No buildings found</p>
                                <p className="text-xs text-gray-500 mt-1 mb-4">Add a building to start managing floors and units.</p>
                                <Button size="sm" onClick={() => setAddingBuilding(true)}>
                                    <Plus className="h-3.5 w-3.5 mr-1" /> Add First Building
                                </Button>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {buildings.map(bldg => (
                                    <BuildingPanel key={bldg.id} building={bldg} propertyId={property.id} onRefresh={loadData} />
                                ))}
                            </div>
                        )}

                        <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700">
                            <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
                            <span><strong>Pro tip:</strong> Click any building or floor name to rename it inline. Use "Add Unit" per floor to set individual rents.</span>
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default MultiUnitEditModal;
