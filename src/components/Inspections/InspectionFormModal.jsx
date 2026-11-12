import React, { useState, useEffect } from 'react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { inspectionsService } from '../../backend/services/inspections';
import { unitsService } from '../../backend/services/units';
import { tenantsService } from '../../backend/services/tenants';
import { useAuth } from '../../contexts/AuthContext';

const InspectionFormModal = ({ isOpen, onClose, property, inspection, onSaved }) => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        type: 'routine',
        unit_id: '',
        tenant_id: '',
        scheduled_date: new Date().toISOString().split('T')[0],
        inspector_name: '',
        template_id: '',
        notes: ''
    });

    const [units, setUnits] = useState([]);
    const [tenants, setTenants] = useState([]);
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (isOpen && property?.id) {
            loadDependencies();
        }
    }, [isOpen, property?.id]);

    useEffect(() => {
        if (inspection) {
            setFormData({
                type: inspection.type || 'routine',
                unit_id: inspection.unit_id || '',
                tenant_id: inspection.tenant_id || '',
                scheduled_date: inspection.scheduled_date ? new Date(inspection.scheduled_date).toISOString().split('T')[0] : '',
                inspector_name: inspection.inspector_name || '',
                template_id: inspection.template_id || '',
                notes: inspection.notes || ''
            });
        }
    }, [inspection]);

    const loadDependencies = async () => {
        try {
            const [unitsData, tenantsResult, templatesData] = await Promise.all([
                unitsService.getUnitsForProperty(property.id),
                tenantsService.fetchTenants({ userId: user?.id, limit: 200, searchTerm: '' }),
                inspectionsService.fetchTemplates()
            ]);
            setUnits(unitsData || []);
            // fetchTenants returns { tenants, pagination } or an array
            const tenantsList = Array.isArray(tenantsResult)
                ? tenantsResult
                : (tenantsResult?.tenants || []);
            setTenants(tenantsList);
            setTemplates(templatesData || []);
        } catch (err) {
            console.error('Error loading dependencies', err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            const payload = {
                ...formData,
                property_id: property.id,
                unit_id: formData.unit_id || null,
                tenant_id: formData.tenant_id || null,
                template_id: formData.template_id || null,
                scheduled_date: formData.scheduled_date ? new Date(formData.scheduled_date).toISOString() : null,
            };

            if (inspection?.id) {
                await inspectionsService.updateInspection(inspection.id, payload);
            } else {
                await inspectionsService.createInspection(payload);
            }
            onSaved();
        } catch (err) {
            setError(err.message || 'Failed to save inspection');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title={inspection ? 'Edit Inspection' : 'Schedule Inspection'}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                        <select
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        >
                            <option value="routine">Routine</option>
                            <option value="move_in">Move In</option>
                            <option value="move_out">Move Out</option>
                            <option value="maintenance">Maintenance</option>
                            <option value="safety">Safety</option>
                            <option value="final_turnover">Final Turnover</option>
                            <option value="other">Other</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Scheduled Date</label>
                        <input
                            type="date"
                            name="scheduled_date"
                            value={formData.scheduled_date}
                            onChange={handleChange}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Unit (Optional)</label>
                        <select
                            name="unit_id"
                            value={formData.unit_id}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        >
                            <option value="">General Property</option>
                            {units.map(u => (
                                <option key={u.id} value={u.id}>Unit #{u.unit_number}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tenant (Optional)</label>
                        <select
                            name="tenant_id"
                            value={formData.tenant_id}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        >
                            <option value="">None</option>
                            {tenants.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Checklist Template</label>
                    <select
                        name="template_id"
                        value={formData.template_id}
                        onChange={handleChange}
                        disabled={!!inspection?.id}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm disabled:bg-gray-100"
                    >
                        <option value="">No Template (Blank)</option>
                        {templates.map(t => (
                            <option key={t.id} value={t.id}>{t.name} ({t.type})</option>
                        ))}
                    </select>
                    {!inspection && <p className="text-xs text-gray-500 mt-1">Template determines the checklist items for this inspection.</p>}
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

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                    <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                    <Button variant="outline" type="button" onClick={onClose} disabled={loading}>Cancel</Button>
                    <Button type="submit" loading={loading}>Save Inspection</Button>
                </div>
            </form>
        </Modal>
    );
};

export default InspectionFormModal;
