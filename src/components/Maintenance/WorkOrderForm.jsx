import React, { useState, useEffect } from 'react';
import { Wrench, AlertCircle, MapPin, Tag, Clock } from 'lucide-react';
import Button from '../Common/Button';
import SlideDrawer from '../Common/SlideDrawer';
import { workOrdersService } from '../../backend/services/workOrders';
import { unitsService } from '../../backend/services/units';

const CATEGORY_OPTIONS = [
    { value: 'general', label: 'General Maintenance' },
    { value: 'plumbing', label: 'Plumbing & Pipes' },
    { value: 'electrical', label: 'Electrical & Lighting' },
    { value: 'hvac', label: 'HVAC & Heating' },
    { value: 'appliance', label: 'Appliance Repair' },
    { value: 'locks_doors', label: 'Locks & Doors' },
    { value: 'windows', label: 'Windows & Glass' },
    { value: 'pest_control', label: 'Pest Control' },
    { value: 'cleaning', label: 'Cleaning' },
    { value: 'structural', label: 'Structural' },
    { value: 'other', label: 'Other' }
];

const PRIORITY_OPTIONS = [
    { value: 'low', label: 'Low', time: '72 hours SLA' },
    { value: 'medium', label: 'Medium', time: '24 hours SLA' },
    { value: 'high', label: 'High', time: '4 hours SLA' },
    { value: 'emergency', label: 'Emergency', time: '1 hour SLA' }
];

const WorkOrderForm = ({ isOpen, onClose, onSuccess, property, initialData }) => {
    const [loading, setLoading] = useState(false);
    const [units, setUnits] = useState([]);
    
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'medium',
        category: 'general',
        location_type: 'unit',
        unit_id: '',
        building_id: '',
        permission_to_enter: true,
        preferred_time: '',
        estimated_cost: '',
        ...initialData
    });

    useEffect(() => {
        if (isOpen && property?.id) {
            unitsService.getUnitsForProperty(property.id)
                .then(res => setUnits(res || []))
                .catch(err => console.error("Failed to load units", err));
        }
    }, [isOpen, property]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const submitData = {
                ...formData,
                property_id: property?.id,
                estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : null
            };
            
            if (submitData.location_type === 'unit' && submitData.unit_id) {
                const selectedUnit = units.find(u => u.id === submitData.unit_id);
                if (selectedUnit) {
                    submitData.building_id = selectedUnit.building_id;
                    submitData.tenant_id = selectedUnit.tenant_id;
                }
            } else {
                submitData.unit_id = null;
            }

            await workOrdersService.createWorkOrder(submitData);
            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            alert(error.message || 'Failed to create work order');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    return (
        <SlideDrawer 
            isOpen={isOpen} 
            onClose={onClose} 
            title="Create New Work Order" 
            subtitle={property?.title ? `Property: ${property.title}` : 'Dispatch a maintenance task'}
            width="max-w-lg"
        >
            <form onSubmit={handleSubmit} className="flex flex-col h-full">
                <div className="flex-1 p-6 space-y-5 overflow-y-auto">
                    {/* Title */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                            Issue Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="title"
                            required
                            value={formData.title}
                            onChange={handleChange}
                            className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-sm text-gray-900 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all shadow-2xs"
                            placeholder="e.g., Master Bathroom Sink Clogged"
                        />
                    </div>

                    {/* Location Selection */}
                    <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
                        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-700">
                            <MapPin className="w-3.5 h-3.5 text-primary-600" />
                            Location
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, location_type: 'unit' }))}
                                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                                    formData.location_type === 'unit'
                                        ? 'bg-primary-50 border-primary-300 text-primary-700 shadow-2xs'
                                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                Specific Unit
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData(prev => ({ ...prev, location_type: 'common_area', unit_id: '' }))}
                                className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all text-center ${
                                    formData.location_type === 'common_area'
                                        ? 'bg-primary-50 border-primary-300 text-primary-700 shadow-2xs'
                                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                                }`}
                            >
                                Common Area / Building
                            </button>
                        </div>

                        {formData.location_type === 'unit' && (
                            <div className="pt-2">
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Select Unit <span className="text-red-500">*</span></label>
                                <select
                                    name="unit_id"
                                    value={formData.unit_id}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none"
                                >
                                    <option value="">Choose a unit...</option>
                                    {units.map(u => (
                                        <option key={u.id} value={u.id}>
                                            Unit {u.unit_number} {u.tenant_name ? `· ${u.tenant_name}` : '· (Vacant)'}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    {/* Category & Priority Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                                Category
                            </label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none shadow-2xs"
                            >
                                {CATEGORY_OPTIONS.map(c => (
                                    <option key={c.value} value={c.value}>{c.label}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                                Priority / SLA
                            </label>
                            <select
                                name="priority"
                                value={formData.priority}
                                onChange={handleChange}
                                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none shadow-2xs font-semibold"
                            >
                                {PRIORITY_OPTIONS.map(p => (
                                    <option key={p.value} value={p.value}>
                                        {p.label} ({p.time})
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                            Description / Work Details
                        </label>
                        <textarea
                            name="description"
                            rows={3}
                            value={formData.description}
                            onChange={handleChange}
                            className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none resize-none shadow-2xs"
                            placeholder="Detail the issue, tenant comments, required tools or access instructions..."
                        />
                    </div>

                    {/* Estimated Budget & Entry Permissions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                                Estimated Cost ($)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                name="estimated_cost"
                                value={formData.estimated_cost}
                                onChange={handleChange}
                                placeholder="0.00"
                                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none shadow-2xs"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                                Preferred Window
                            </label>
                            <input
                                type="text"
                                name="preferred_time"
                                value={formData.preferred_time}
                                onChange={handleChange}
                                placeholder="e.g., Morning (9am - 12pm)"
                                className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-primary-500 outline-none shadow-2xs"
                            />
                        </div>
                    </div>

                    {/* Permission to enter checkbox */}
                    <div className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
                        <label className="flex items-center gap-2.5 text-xs font-semibold text-gray-800 cursor-pointer">
                            <input
                                type="checkbox"
                                name="permission_to_enter"
                                checked={formData.permission_to_enter}
                                onChange={handleChange}
                                className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                            />
                            Permission given to enter unit if tenant is absent
                        </label>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-end gap-3 flex-shrink-0">
                    <Button variant="secondary" size="sm" onClick={onClose} type="button">
                        Cancel
                    </Button>
                    <Button variant="primary" size="sm" type="submit" disabled={loading} isLoading={loading}>
                        Create Work Order
                    </Button>
                </div>
            </form>
        </SlideDrawer>
    );
};

export default WorkOrderForm;
