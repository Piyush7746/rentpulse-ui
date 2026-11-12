import React, { useState, useEffect } from 'react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { inspectionsService } from '../../backend/services/inspections';
import { unitsService } from '../../backend/services/units';

const BulkScheduleModal = ({ isOpen, onClose, property, onSaved }) => {
    const [units, setUnits] = useState([]);
    const [templates, setTemplates] = useState([]);
    
    const [selectedUnits, setSelectedUnits] = useState([]);
    const [formData, setFormData] = useState({
        type: 'routine',
        inspector_name: '',
        template_id: '',
        scheduled_date_start: new Date().toISOString().split('T')[0],
        scheduled_date_end: '',
        notes: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen && property?.id) {
            loadDependencies();
        }
    }, [isOpen, property?.id]);

    const loadDependencies = async () => {
        try {
            const [unitsData, templatesData] = await Promise.all([
                unitsService.getUnitsForProperty(property.id),
                inspectionsService.fetchTemplates()
            ]);
            // Exclude inactive units
            const activeUnits = (unitsData || []).filter(u => u.status !== 'inactive');
            setUnits(activeUnits);
            setTemplates(templatesData || []);
        } catch (err) {
            console.error(err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedUnits(units.map(u => u.id));
        } else {
            setSelectedUnits([]);
        }
    };

    const handleSelectUnit = (unitId) => {
        setSelectedUnits(prev => 
            prev.includes(unitId) ? prev.filter(id => id !== unitId) : [...prev, unitId]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (selectedUnits.length === 0) {
            setError('Please select at least one unit');
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const payload = {
                property_id: property.id,
                unit_ids: selectedUnits,
                type: formData.type,
                inspector_name: formData.inspector_name || null,
                template_id: formData.template_id || null,
                scheduled_date_start: formData.scheduled_date_start || null,
                scheduled_date_end: formData.scheduled_date_end || null,
                notes: formData.notes || null,
            };

            await inspectionsService.bulkSchedule(payload);
            onSaved();
        } catch (err) {
            setError(err.message || 'Failed to schedule bulk inspections');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Bulk Schedule Inspections" size="3xl">
            <form onSubmit={handleSubmit} className="space-y-6">
                {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Inspection Type</label>
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        >
                            <option value="routine">Routine</option>
                            <option value="safety">Safety</option>
                            <option value="maintenance">Maintenance</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Checklist Template</label>
                        <select
                            name="template_id"
                            value={formData.template_id}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        >
                            <option value="">No Template (Blank)</option>
                            {templates.map(t => (
                                <option key={t.id} value={t.id}>{t.name} ({t.type})</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                        <input
                            type="date"
                            name="scheduled_date_start"
                            value={formData.scheduled_date_start}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">End Date (Optional)</label>
                        <input
                            type="date"
                            name="scheduled_date_end"
                            value={formData.scheduled_date_end}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        />
                        <p className="text-xs text-gray-500 mt-1">If provided, inspections will be spaced evenly between Start and End dates.</p>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Inspector Name</label>
                    <input
                        type="text"
                        name="inspector_name"
                        value={formData.inspector_name}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        placeholder="e.g. John Smith"
                    />
                </div>

                {/* Unit Selection */}
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                    <div className="bg-gray-50 p-3 border-b border-gray-200 flex justify-between items-center">
                        <div>
                            <h4 className="font-bold text-gray-800">Select Units ({selectedUnits.length}/{units.length})</h4>
                            <p className="text-xs text-gray-500">Select units to schedule inspections for.</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="selectAll"
                                checked={selectedUnits.length === units.length && units.length > 0}
                                onChange={handleSelectAll}
                                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                            />
                            <label htmlFor="selectAll" className="text-sm font-medium text-gray-700">Select All</label>
                        </div>
                    </div>
                    <div className="p-3 max-h-60 overflow-y-auto bg-white">
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                            {units.map(unit => (
                                <label 
                                    key={unit.id} 
                                    className={`flex items-center justify-center p-2 rounded-lg border cursor-pointer transition-colors ${selectedUnits.includes(unit.id) ? 'bg-primary-50 border-primary-500 text-primary-700' : 'bg-white border-gray-200 hover:border-gray-300'}`}
                                >
                                    <input 
                                        type="checkbox" 
                                        className="hidden"
                                        checked={selectedUnits.includes(unit.id)}
                                        onChange={() => handleSelectUnit(unit.id)}
                                    />
                                    <span className="font-bold text-sm">#{unit.unit_number}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                    <Button variant="outline" type="button" onClick={onClose} disabled={loading}>Cancel</Button>
                    <Button type="submit" loading={loading}>Schedule {selectedUnits.length} Inspections</Button>
                </div>
            </form>
        </Modal>
    );
};

export default BulkScheduleModal;
