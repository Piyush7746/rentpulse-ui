import React, { useState, useMemo } from 'react';
import { 
    Building2, Layers, Grid, CheckCircle2, ChevronRight, ChevronLeft, 
    Plus, Trash2, Edit2, AlertCircle, Sparkles, Home, DollarSign, Bed, Bath, ArrowRight 
} from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import Input, { Select } from '../Common/Input';
import { CITIES_BY_PROVINCE } from '../../constants/cities';
import { VALIDATION_LIMITS } from '../../constants/validation';
import { buildingsService } from '../../backend/services/buildings';
import { unitsService } from '../../backend/services/units';

const STEPS = [
    { id: 1, label: 'Property Info', icon: Home },
    { id: 2, label: 'Buildings', icon: Building2 },
    { id: 3, label: 'Floors', icon: Layers },
    { id: 4, label: 'Unit Grid', icon: Grid },
    { id: 5, label: 'Review & Create', icon: CheckCircle2 }
];

const ApartmentSetupWizard = ({ onComplete, onCancel, userId }) => {
    const [currentStep, setCurrentStep] = useState(1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);

    // Step 1: Property Info
    const [propertyInfo, setPropertyInfo] = useState({
        title: '',
        street_address: '',
        city: '',
        province: 'NL',
        postal_code: '',
        type: 'apartment_building',
        property_structure: 'multi-unit',
        rental_strategy: 'whole_unit',
        default_rent: 1800,
        description: ''
    });

    // Step 2: Buildings Setup
    const [buildings, setBuildings] = useState([
        { id: 'bldg-1', name: 'Main Building', floorsCount: 4, unitsPerFloor: 10 }
    ]);

    // Step 3: Floor custom names mapped by building id
    const [floorConfigs, setFloorConfigs] = useState({
        'bldg-1': [
            { floorNumber: '1', name: 'Floor 1', unitsCount: 10 },
            { floorNumber: '2', name: 'Floor 2', unitsCount: 10 },
            { floorNumber: '3', name: 'Floor 3', unitsCount: 10 },
            { floorNumber: '4', name: 'Floor 4', unitsCount: 10 }
        ]
    });

    // Step 4: Unit defaults & generated preview list
    const [unitDefaults, setUnitDefaults] = useState({
        bedrooms: 2,
        bathrooms: 1,
        sq_ft: 850,
        default_rent: 1800
    });

    const [generatedUnits, setGeneratedUnits] = useState([]);
    const [selectedFloorFilter, setSelectedFloorFilter] = useState('all');
    const [justRegenerated, setJustRegenerated] = useState(false);

    const handleRegenerate = () => {
        generateUnitsPreview();
        setJustRegenerated(true);
        setTimeout(() => setJustRegenerated(false), 1500);
    };

    // Handle Property Info Change
    const handlePropertyChange = (e) => {
        const { name, value } = e.target;
        setPropertyInfo(prev => ({
            ...prev,
            [name]: value,
            ...(name === 'province' ? { city: '' } : {})
        }));
    };

    // Building Management
    const addBuilding = () => {
        const nextNum = buildings.length + 1;
        const newId = `bldg-${Date.now()}`;
        const newBuilding = {
            id: newId,
            name: `Building ${String.fromCharCode(64 + nextNum)}`,
            floorsCount: 4,
            unitsPerFloor: 10
        };
        setBuildings(prev => [...prev, newBuilding]);

        // Setup default floors for this building
        const newFloors = Array.from({ length: 4 }, (_, i) => ({
            floorNumber: String(i + 1),
            name: `Floor ${i + 1}`,
            unitsCount: 10
        }));
        setFloorConfigs(prev => ({ ...prev, [newId]: newFloors }));
    };

    const removeBuilding = (id) => {
        if (buildings.length === 1) return;
        setBuildings(prev => prev.filter(b => b.id !== id));
        setFloorConfigs(prev => {
            const next = { ...prev };
            delete next[id];
            return next;
        });
    };

    const updateBuilding = (id, field, value) => {
        setBuildings(prev => prev.map(b => {
            if (b.id !== id) return b;
            const updated = { ...b, [field]: value };
            if (field === 'floorsCount') {
                const count = Math.max(1, parseInt(value) || 1);
                // Adjust floor configs
                setFloorConfigs(current => {
                    const existing = current[id] || [];
                    const adjusted = Array.from({ length: count }, (_, i) => {
                        return existing[i] || {
                            floorNumber: String(i + 1),
                            name: i === 0 && count > 1 ? 'Ground Floor' : `Floor ${i + 1}`,
                            unitsCount: b.unitsPerFloor || 10
                        };
                    });
                    return { ...current, [id]: adjusted };
                });
                setGeneratedUnits([]);
            } else if (field === 'unitsPerFloor') {
                // Update the unitsCount for all existing floors in this building
                const newUnitsPerFloor = parseInt(value) || 10;
                setFloorConfigs(current => {
                    const existing = current[id] || [];
                    const adjusted = existing.map(f => ({
                        ...f,
                        unitsCount: newUnitsPerFloor
                    }));
                    return { ...current, [id]: adjusted };
                });
                setGeneratedUnits([]);
            }
            return updated;
        }));
    };

    // Update specific floor name
    const updateFloorName = (bldgId, index, newName) => {
        setFloorConfigs(prev => ({
            ...prev,
            [bldgId]: prev[bldgId].map((f, i) => i === index ? { ...f, name: newName } : f)
        }));
    };

    // Update specific floor units count
    const updateFloorUnitsCount = (bldgId, index, newCount) => {
        setFloorConfigs(prev => ({
            ...prev,
            [bldgId]: prev[bldgId].map((f, i) => i === index ? { ...f, unitsCount: newCount } : f)
        }));
        setGeneratedUnits([]);
    };

    // Generate Units automatically
    const generateUnitsPreview = () => {
        const units = [];
        buildings.forEach(bldg => {
            const floors = floorConfigs[bldg.id] || [];
            floors.forEach((floor, fIndex) => {
                const floorNum = fIndex + 1;
                const count = floor.unitsCount !== undefined ? floor.unitsCount : (bldg.unitsPerFloor || 10);

                for (let u = 1; u <= count; u++) {
                    const unitSuffix = u < 10 ? `0${u}` : `${u}`;
                    const unitNumber = `${floorNum}${unitSuffix}`;
                    units.push({
                        tempId: `${bldg.id}-${floor.floorNumber}-${u}-${Date.now()}`,
                        buildingId: bldg.id,
                        buildingName: bldg.name,
                        floorNumber: floor.floorNumber,
                        floorName: floor.name,
                        unit_number: unitNumber,
                        bedrooms: unitDefaults.bedrooms,
                        bathrooms: unitDefaults.bathrooms,
                        sq_ft: unitDefaults.sq_ft,
                        market_rent: unitDefaults.default_rent || propertyInfo.default_rent || 1800,
                        status: 'vacant'
                    });
                }
            });
        });

        setGeneratedUnits(units);
    };

    // Edit individual unit in preview
    const updateUnitInPreview = (tempId, field, value) => {
        setGeneratedUnits(prev => prev.map(u => u.tempId === tempId ? { ...u, [field]: value } : u));
    };

    // Delete unit from preview
    const deleteUnitFromPreview = (tempId) => {
        setGeneratedUnits(prev => prev.filter(u => u.tempId !== tempId));
    };

    // Add extra custom unit
    const addCustomUnit = () => {
        const firstBldg = buildings[0];
        const newUnit = {
            tempId: `custom-${Date.now()}`,
            buildingId: firstBldg?.id || 'bldg-1',
            buildingName: firstBldg?.name || 'Main Building',
            floorNumber: '1',
            floorName: 'Floor 1',
            unit_number: `Unit-${generatedUnits.length + 1}`,
            bedrooms: unitDefaults.bedrooms,
            bathrooms: unitDefaults.bathrooms,
            sq_ft: unitDefaults.sq_ft,
            market_rent: unitDefaults.default_rent || 1800,
            status: 'vacant'
        };
        setGeneratedUnits(prev => [...prev, newUnit]);
    };

    // Total counts summary
    const summary = useMemo(() => {
        const totalBuildings = buildings.length;
        const totalFloors = Object.values(floorConfigs).reduce((acc, floors) => acc + floors.length, 0);
        const totalUnits = generatedUnits.length;
        const totalEstimatedRent = generatedUnits.reduce((acc, u) => acc + Number(u.market_rent || 0), 0);
        return { totalBuildings, totalFloors, totalUnits, totalEstimatedRent };
    }, [buildings, floorConfigs, generatedUnits]);

    // Validation per step
    const canProceed = () => {
        if (currentStep === 1) {
            return propertyInfo.title.trim() && propertyInfo.street_address.trim() && propertyInfo.city.trim();
        }
        if (currentStep === 2) {
            return buildings.length > 0 && buildings.every(b => b.name.trim() && b.floorsCount > 0);
        }
        if (currentStep === 3) {
            return true;
        }
        if (currentStep === 4) {
            return generatedUnits.length > 0;
        }
        return true;
    };

    const handleNext = () => {
        if (currentStep === 3 && generatedUnits.length === 0) {
            generateUnitsPreview();
        }
        if (currentStep < 5) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(prev => prev - 1);
        }
    };

    // Final Submission: Atomic creation flow
    const handleFinalSubmit = async () => {
        setIsSubmitting(true);
        setError(null);

        try {
            // 1. Create Property
            const propertyPayload = {
                title: propertyInfo.title,
                address: `${propertyInfo.street_address}, ${propertyInfo.city}, ${propertyInfo.province} ${propertyInfo.postal_code}`.trim(),
                street_address: propertyInfo.street_address,
                city: propertyInfo.city,
                province: propertyInfo.province,
                postal_code: propertyInfo.postal_code,
                type: 'apartment_building',
                property_structure: 'multi-unit',
                rental_strategy: propertyInfo.rental_strategy,
                units_count: generatedUnits.length,
                rent: propertyInfo.default_rent || 1800,
                description: propertyInfo.description,
                is_available: true
            };

            const createdProperty = await onComplete(propertyPayload, { isMultiUnit: true });
            const propertyId = createdProperty?.id;

            if (!propertyId) {
                throw new Error('Property creation failed: No property ID returned');
            }

            // 2. Create Buildings and Floors
            const buildingIdMap = {};
            const floorIdMap = {};

            for (const bldg of buildings) {
                const createdBldg = await buildingsService.createBuilding(propertyId, {
                    name: bldg.name,
                    address: propertyInfo.street_address
                });
                buildingIdMap[bldg.id] = createdBldg.id;

                const floors = floorConfigs[bldg.id] || [];
                for (const fl of floors) {
                    const createdFloor = await buildingsService.createBuildingFloor(createdBldg.id, {
                        floor_number: fl.name || fl.floorNumber
                    });
                    floorIdMap[`${bldg.id}-${fl.floorNumber}`] = createdFloor.id;
                }
            }

            // 3. Bulk Create Units with Building & Floor Associations
            const explicitUnits = generatedUnits.map(u => ({
                unit_number: u.unit_number,
                building_id: buildingIdMap[u.buildingId] || null,
                floor_id: floorIdMap[`${u.buildingId}-${u.floorNumber}`] || null,
                floor_number: u.floorName || u.floorNumber,
                bedrooms: Number(u.bedrooms) || 1,
                bathrooms: Number(u.bathrooms) || 1,
                sq_ft: Number(u.sq_ft) || null,
                market_rent: Number(u.market_rent) || 1800,
                status: u.status || 'vacant'
            }));

            await unitsService.bulkCreateUnits(propertyId, { explicitUnits });

        } catch (err) {
            console.error('Apartment Setup Wizard Error:', err);
            setError(err.message || 'Failed to complete apartment setup');
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={true}
            onClose={onCancel}
            title="Multi-Unit Apartment Setup Wizard"
            maxWidth="max-w-5xl"
            footer={
                <div className="flex items-center justify-between w-full">
                    <div>
                        {currentStep > 1 && (
                            <Button variant="ghost" onClick={handleBack} disabled={isSubmitting}>
                                <ChevronLeft className="h-4 w-4 mr-1" />
                                Back
                            </Button>
                        )}
                    </div>
                    <div className="flex items-center gap-3">
                        <Button variant="ghost" onClick={onCancel} disabled={isSubmitting}>
                            Cancel
                        </Button>
                        {currentStep < 5 ? (
                            <Button onClick={handleNext} disabled={!canProceed()}>
                                Next Step
                                <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                        ) : (
                            <Button onClick={handleFinalSubmit} isLoading={isSubmitting}>
                                <Sparkles className="h-4 w-4 mr-2" />
                                {isSubmitting ? 'Creating Complex...' : `Create ${summary.totalUnits}-Unit Complex`}
                            </Button>
                        )}
                    </div>
                </div>
            }
        >
            <div className="space-y-6">
                {/* Step Indicators */}
                <div className="grid grid-cols-5 gap-2 border-b border-gray-100 pb-5">
                    {STEPS.map((step) => {
                        const Icon = step.icon;
                        const isCompleted = currentStep > step.id;
                        const isCurrent = currentStep === step.id;
                        return (
                            <div 
                                key={step.id}
                                className={`flex flex-col items-center text-center p-2 rounded-xl transition-all ${
                                    isCurrent ? 'bg-primary-50/80 text-primary-700 font-bold' : 
                                    isCompleted ? 'text-emerald-600' : 'text-gray-400'
                                }`}
                            >
                                <div className={`h-8 w-8 rounded-full flex items-center justify-center mb-1 transition-all ${
                                    isCurrent ? 'bg-primary-600 text-white shadow-md shadow-green-900/20' : 
                                    isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-400'
                                }`}>
                                    <Icon className="h-4 w-4" />
                                </div>
                                <span className="text-xs">{step.label}</span>
                            </div>
                        );
                    })}
                </div>

                {error && (
                    <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* STEP 1: Property Information */}
                {currentStep === 1 && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                        <div>
                            <h3 className="text-base font-bold text-gray-900">Property Overview</h3>
                            <p className="text-xs text-gray-500">Provide the core identity and address for this multi-unit property.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <Input
                                    label="Apartment Complex Name *"
                                    name="title"
                                    placeholder="e.g. Grandview Heights Residences"
                                    value={propertyInfo.title}
                                    onChange={handlePropertyChange}
                                />
                            </div>

                            <div className="md:col-span-2">
                                <Input
                                    label="Street Address *"
                                    name="street_address"
                                    placeholder="e.g. 100 Waterfront Drive"
                                    value={propertyInfo.street_address}
                                    onChange={handlePropertyChange}
                                />
                            </div>

                            <div>
                                <Select
                                    label="Province *"
                                    name="province"
                                    value={propertyInfo.province}
                                    onChange={handlePropertyChange}
                                >
                                    {Object.keys(CITIES_BY_PROVINCE).map(prov => (
                                        <option key={prov} value={prov}>{prov}</option>
                                    ))}
                                </Select>
                            </div>

                            <div>
                                <Select
                                    label="City *"
                                    name="city"
                                    value={propertyInfo.city}
                                    onChange={handlePropertyChange}
                                >
                                    <option value="">Select City</option>
                                    {(CITIES_BY_PROVINCE[propertyInfo.province] || []).map(city => (
                                        <option key={city} value={city}>{city}</option>
                                    ))}
                                </Select>
                            </div>

                            <div>
                                <Input
                                    label="Postal Code"
                                    name="postal_code"
                                    placeholder="e.g. A1B 2C3"
                                    value={propertyInfo.postal_code}
                                    onChange={handlePropertyChange}
                                />
                            </div>

                            <div>
                                <Input
                                    label="Average Market Rent per Unit ($)"
                                    name="default_rent"
                                    type="number"
                                    placeholder="1800"
                                    value={propertyInfo.default_rent}
                                    onChange={handlePropertyChange}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 2: Buildings Setup */}
                {currentStep === 2 && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">Building Structures</h3>
                                <p className="text-xs text-gray-500">Configure whether your property has a single tower or multiple buildings.</p>
                            </div>
                            <Button size="sm" variant="outline" onClick={addBuilding}>
                                <Plus className="h-4 w-4 mr-1.5" />
                                Add Building
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {buildings.map((bldg, idx) => (
                                <div key={bldg.id} className="p-4 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="p-2 bg-primary-50 rounded-xl text-primary-600">
                                                <Building2 className="h-4 w-4" />
                                            </div>
                                            <span className="font-bold text-sm text-gray-900">Building #{idx + 1}</span>
                                        </div>
                                        {buildings.length > 1 && (
                                            <button 
                                                type="button"
                                                onClick={() => removeBuilding(bldg.id)}
                                                className="text-gray-400 hover:text-red-600 transition-colors"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>

                                    <Input
                                        label="Building Name *"
                                        value={bldg.name}
                                        placeholder="e.g. North Tower"
                                        onChange={(e) => updateBuilding(bldg.id, 'name', e.target.value)}
                                    />

                                    <div className="grid grid-cols-2 gap-3">
                                        <Input
                                            label="Number of Floors"
                                            type="number"
                                            min="1"
                                            max="100"
                                            value={bldg.floorsCount}
                                            onChange={(e) => updateBuilding(bldg.id, 'floorsCount', e.target.value)}
                                        />
                                        <Input
                                            label="Units per Floor"
                                            type="number"
                                            min="1"
                                            max="50"
                                            value={bldg.unitsPerFloor}
                                            onChange={(e) => updateBuilding(bldg.id, 'unitsPerFloor', parseInt(e.target.value) || 1)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* STEP 3: Floor Setup */}
                {currentStep === 3 && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                        <div>
                            <h3 className="text-base font-bold text-gray-900">Floor Level Customization</h3>
                            <p className="text-xs text-gray-500">Customize labels for floors (e.g. Ground, Penthouse, Basement) and units per floor.</p>
                        </div>

                        {buildings.map(bldg => {
                            const floors = floorConfigs[bldg.id] || [];
                            return (
                                <div key={bldg.id} className="p-4 bg-gray-50/70 rounded-2xl border border-gray-200 space-y-3">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="h-4 w-4 text-primary-600" />
                                        <h4 className="font-bold text-sm text-gray-800">{bldg.name} ({floors.length} Floors)</h4>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-64 overflow-y-auto p-1">
                                        {floors.map((fl, fIdx) => (
                                            <div key={fIdx} className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-2xs space-y-2">
                                                <div>
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Level {fIdx + 1} Label</span>
                                                    <input
                                                        type="text"
                                                        value={fl.name}
                                                        onChange={(e) => updateFloorName(bldg.id, fIdx, e.target.value)}
                                                        className="w-full text-xs font-semibold text-gray-800 border-0 border-b border-gray-200 focus:border-primary-500 focus:ring-0 p-0.5 mt-0.5"
                                                    />
                                                </div>
                                                <div className="flex items-center justify-between gap-1 pt-1 border-t border-gray-100">
                                                    <span className="text-[10px] text-gray-500 font-medium">Units:</span>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        max="50"
                                                        value={fl.unitsCount !== undefined ? fl.unitsCount : (bldg.unitsPerFloor || 10)}
                                                        onChange={(e) => updateFloorUnitsCount(bldg.id, fIdx, Math.max(0, parseInt(e.target.value) || 0))}
                                                        className="w-14 px-1.5 py-0.5 border border-gray-200 rounded text-xs font-bold text-center text-primary-700 focus:border-primary-500 focus:outline-none"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* STEP 4: Unit Grid & Irregular Layouts */}
                {currentStep === 4 && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h3 className="text-base font-bold text-gray-900">Unit Preview & Customization ({generatedUnits.length} Units)</h3>
                                <p className="text-xs text-gray-500">Fine-tune individual units, rent, or irregular floor layouts before creating.</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button size="sm" variant="outline" onClick={handleRegenerate}>
                                    <Sparkles className={`h-3.5 w-3.5 mr-1 ${justRegenerated ? 'text-emerald-600 animate-spin' : ''}`} />
                                    {justRegenerated ? 'Regenerated!' : 'Regenerate'}
                                </Button>
                                <Button size="sm" onClick={addCustomUnit}>
                                    <Plus className="h-3.5 w-3.5 mr-1" />
                                    Add Unit
                                </Button>
                            </div>
                        </div>

                        {/* Defaults Bar */}
                        <div className="p-3 bg-gradient-to-r from-primary-50/60 to-emerald-50/60 rounded-xl border border-primary-100 flex flex-wrap items-center gap-4 text-xs">
                            <span className="font-bold text-primary-900">Default Specs:</span>
                            <div className="flex items-center gap-1.5">
                                <Bed className="h-3.5 w-3.5 text-primary-600" />
                                <span>{unitDefaults.bedrooms} Bed</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Bath className="h-3.5 w-3.5 text-primary-600" />
                                <span>{unitDefaults.bathrooms} Bath</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <DollarSign className="h-3.5 w-3.5 text-primary-600" />
                                <span>${unitDefaults.default_rent}/mo</span>
                            </div>
                        </div>

                        {/* Generated Units Table */}
                        <div className="border border-gray-200 rounded-2xl overflow-hidden max-h-80 overflow-y-auto">
                            <table className="min-w-full divide-y divide-gray-200 text-xs">
                                <thead className="bg-gray-50 sticky top-0 z-10">
                                    <tr>
                                        <th className="px-3 py-2.5 text-left font-bold text-gray-600">Unit #</th>
                                        <th className="px-3 py-2.5 text-left font-bold text-gray-600">Building</th>
                                        <th className="px-3 py-2.5 text-left font-bold text-gray-600">Floor</th>
                                        <th className="px-3 py-2.5 text-left font-bold text-gray-600">Beds</th>
                                        <th className="px-3 py-2.5 text-left font-bold text-gray-600">Baths</th>
                                        <th className="px-3 py-2.5 text-left font-bold text-gray-600">Rent ($)</th>
                                        <th className="px-3 py-2.5 text-right font-bold text-gray-600">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 bg-white">
                                    {generatedUnits.map((unit) => (
                                        <tr key={unit.tempId} className="hover:bg-gray-50/80 transition-colors">
                                            <td className="px-3 py-2 font-bold text-gray-900">
                                                <input
                                                    type="text"
                                                    value={unit.unit_number}
                                                    onChange={(e) => updateUnitInPreview(unit.tempId, 'unit_number', e.target.value)}
                                                    className="w-20 px-1.5 py-0.5 border border-gray-200 rounded-md text-xs font-bold"
                                                />
                                            </td>
                                            <td className="px-3 py-2 text-gray-600">{unit.buildingName}</td>
                                            <td className="px-3 py-2 text-gray-600">{unit.floorName || `Floor ${unit.floorNumber}`}</td>
                                            <td className="px-3 py-2">
                                                <input
                                                    type="number"
                                                    value={unit.bedrooms}
                                                    onChange={(e) => updateUnitInPreview(unit.tempId, 'bedrooms', parseInt(e.target.value) || 1)}
                                                    className="w-12 px-1.5 py-0.5 border border-gray-200 rounded-md text-xs"
                                                />
                                            </td>
                                            <td className="px-3 py-2">
                                                <input
                                                    type="number"
                                                    value={unit.bathrooms}
                                                    onChange={(e) => updateUnitInPreview(unit.tempId, 'bathrooms', parseFloat(e.target.value) || 1)}
                                                    className="w-12 px-1.5 py-0.5 border border-gray-200 rounded-md text-xs"
                                                />
                                            </td>
                                            <td className="px-3 py-2">
                                                <input
                                                    type="number"
                                                    value={unit.market_rent}
                                                    onChange={(e) => updateUnitInPreview(unit.tempId, 'market_rent', parseFloat(e.target.value) || 0)}
                                                    className="w-20 px-1.5 py-0.5 border border-gray-200 rounded-md text-xs font-semibold text-emerald-700"
                                                />
                                            </td>
                                            <td className="px-3 py-2 text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => deleteUnitFromPreview(unit.tempId)}
                                                    className="text-gray-400 hover:text-red-600 transition-colors p-1"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* STEP 5: Final Review */}
                {currentStep === 5 && (
                    <div className="space-y-6 animate-in fade-in duration-200">
                        <div>
                            <h3 className="text-base font-bold text-gray-900">Review & Confirm Setup</h3>
                            <p className="text-xs text-gray-500">Everything is ready. Confirm details below to initialize the apartment complex.</p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="p-4 bg-gradient-to-br from-primary-50/50 to-white rounded-2xl border border-primary-100">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-primary-600">Buildings</span>
                                <p className="text-2xl font-black text-primary-900 mt-1">{summary.totalBuildings}</p>
                            </div>
                            <div className="p-4 bg-gradient-to-br from-blue-50/50 to-white rounded-2xl border border-blue-100">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Floors</span>
                                <p className="text-2xl font-black text-blue-900 mt-1">{summary.totalFloors}</p>
                            </div>
                            <div className="p-4 bg-gradient-to-br from-emerald-50/50 to-white rounded-2xl border border-emerald-100">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Total Units</span>
                                <p className="text-2xl font-black text-emerald-900 mt-1">{summary.totalUnits}</p>
                            </div>
                            <div className="p-4 bg-gradient-to-br from-purple-50/50 to-white rounded-2xl border border-purple-100">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">Est. Revenue</span>
                                <p className="text-2xl font-black text-purple-900 mt-1">${summary.totalEstimatedRent.toLocaleString()}<span className="text-xs font-normal text-gray-400">/mo</span></p>
                            </div>
                        </div>

                        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2 text-xs">
                            <div className="flex justify-between py-1 border-b border-gray-200">
                                <span className="text-gray-500 font-medium">Property Name:</span>
                                <span className="font-bold text-gray-900">{propertyInfo.title}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-200">
                                <span className="text-gray-500 font-medium">Address:</span>
                                <span className="font-bold text-gray-900">{propertyInfo.street_address}, {propertyInfo.city}, {propertyInfo.province}</span>
                            </div>
                            <div className="flex justify-between py-1">
                                <span className="text-gray-500 font-medium">Buildings:</span>
                                <span className="font-bold text-gray-900">{buildings.map(b => b.name).join(', ')}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default ApartmentSetupWizard;
