import React, { useState } from 'react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { inspectionsService } from '../../backend/services/inspections';
import { maintenanceService } from '../../backend/services/maintenance';

const DamageFormModal = ({ isOpen, onClose, inspectionId, unitId, item, onSaved, user }) => {
    const [formData, setFormData] = useState({
        description: item ? `Issue with ${item.label} in ${item.section}` : '',
        severity: 'minor',
        createMaintenance: true,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            let maintenanceRequestId = null;

            // 1. Create Maintenance Request if selected
            if (formData.createMaintenance && unitId && user) {
                const mrPayload = {
                    title: `Inspection Finding: ${item ? item.label : 'General Issue'}`,
                    description: formData.description,
                    priority: formData.severity === 'major' ? 'high' : formData.severity === 'moderate' ? 'medium' : 'low',
                    category: 'general',
                    unit_id: unitId
                };
                
                const mrResponse = await maintenanceService.createMaintenanceRequest({ 
                    requestData: mrPayload, 
                    userId: user.id 
                });
                
                // Expecting array response from the backend insert
                if (mrResponse && mrResponse.length > 0) {
                    maintenanceRequestId = mrResponse[0].id;
                } else if (mrResponse && mrResponse.id) {
                    maintenanceRequestId = mrResponse.id;
                }
            }

            // 2. Create Damage Record
            await inspectionsService.createDamage(inspectionId, {
                inspection_item_id: item ? item.id : null,
                unit_id: unitId,
                description: formData.description,
                severity: formData.severity,
                maintenance_request_id: maintenanceRequestId
            });

            onSaved();
        } catch (err) {
            setError(err.message || 'Failed to report damage');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Report Issue ${item ? `- ${item.label}` : ''}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">{error}</div>}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description of Issue</label>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        placeholder="Describe the damage or repair needed..."
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
                    <select
                        name="severity"
                        value={formData.severity}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    >
                        <option value="minor">Minor (Cosmetic, wear and tear)</option>
                        <option value="moderate">Moderate (Needs repair soon)</option>
                        <option value="major">Major (Urgent repair, safety hazard)</option>
                    </select>
                </div>

                {unitId && (
                    <div className="flex items-start gap-2 p-3 bg-blue-50 border border-blue-100 rounded-lg mt-4">
                        <input
                            type="checkbox"
                            id="createMaintenance"
                            name="createMaintenance"
                            checked={formData.createMaintenance}
                            onChange={handleChange}
                            className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        <label htmlFor="createMaintenance" className="text-sm text-blue-900">
                            <strong>Create Maintenance Request</strong>
                            <p className="text-xs text-blue-700 mt-0.5">
                                Automatically generate a ticket in the maintenance system for your team to track and resolve this issue.
                            </p>
                        </label>
                    </div>
                )}

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 mt-6">
                    <Button variant="outline" type="button" onClick={onClose} disabled={loading}>Cancel</Button>
                    <Button type="submit" loading={loading} variant="danger">Submit Report</Button>
                </div>
            </form>
        </Modal>
    );
};

export default DamageFormModal;
