import React, { useState, useEffect } from 'react';
import { 
    Calendar, Plus, Play, CheckCircle2, Clock, AlertTriangle, 
    AlertCircle, RefreshCw, Edit, Sparkles, Building2, Wrench
} from 'lucide-react';
import { preventiveMaintenanceService } from '../../backend/services/preventiveMaintenance';
import Button from '../Common/Button';
import SlideDrawer from '../Common/SlideDrawer';

const CATEGORIES = [
    { id: 'hvac', label: 'HVAC & Heating' },
    { id: 'elevator', label: 'Elevator & Lift' },
    { id: 'plumbing', label: 'Plumbing & Boilers' },
    { id: 'electrical', label: 'Electrical & Panels' },
    { id: 'cleaning', label: 'Deep Cleaning' },
    { id: 'pest_control', label: 'Pest Control' },
    { id: 'roofing', label: 'Roof & Gutters' },
    { id: 'windows', label: 'Windows & Facade' },
    { id: 'general', label: 'General / Fire Safety' }
];

const PreventiveMaintenanceView = ({ property, onMetricsChange }) => {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [triggeringId, setTriggeringId] = useState(null);

    // Add / Edit State
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category: 'hvac',
        priority: 'medium',
        frequency_days: 180,
        next_due_date: new Date().toISOString().split('T')[0],
        estimated_cost: '',
        notes: ''
    });
    const [submitting, setSubmitting] = useState(false);

    const loadSchedules = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await preventiveMaintenanceService.fetchSchedules({
                propertyId: property?.id
            });
            setSchedules(data || []);
        } catch (err) {
            console.error('Failed to load preventive schedules:', err);
            setError(err.message || 'Failed to load preventive schedules');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSchedules();
    }, [property?.id]);

    const handleOpenAdd = () => {
        setEditingSchedule(null);
        setFormData({
            title: '',
            description: '',
            category: 'hvac',
            priority: 'medium',
            frequency_days: 180,
            next_due_date: new Date().toISOString().split('T')[0],
            estimated_cost: '',
            notes: ''
        });
        setIsDrawerOpen(true);
    };

    const handleOpenEdit = (s) => {
        setEditingSchedule(s);
        setFormData({
            title: s.title || '',
            description: s.description || '',
            category: s.category || 'general',
            priority: s.priority || 'medium',
            frequency_days: s.frequency_days || 180,
            next_due_date: s.next_due_date || '',
            estimated_cost: s.estimated_cost || '',
            notes: s.notes || ''
        });
        setIsDrawerOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim() || !formData.next_due_date) return;
        setSubmitting(true);
        try {
            const submitData = {
                ...formData,
                property_id: property?.id,
                frequency_days: parseInt(formData.frequency_days) || 180,
                estimated_cost: formData.estimated_cost ? parseFloat(formData.estimated_cost) : null
            };

            if (editingSchedule) {
                await preventiveMaintenanceService.updateSchedule(editingSchedule.id, submitData);
            } else {
                await preventiveMaintenanceService.createSchedule(submitData);
            }
            setIsDrawerOpen(false);
            loadSchedules();
            if (onMetricsChange) onMetricsChange();
        } catch (err) {
            alert(err.message || 'Failed to save schedule');
        } finally {
            setSubmitting(false);
        }
    };

    const handleTrigger = async (id) => {
        setTriggeringId(id);
        try {
            const wo = await preventiveMaintenanceService.triggerWorkOrder(id);
            alert(`Work order ${wo.wo_number || ''} generated successfully!`);
            loadSchedules();
            if (onMetricsChange) onMetricsChange();
        } catch (err) {
            alert(err.message || 'Failed to trigger work order');
        } finally {
            setTriggeringId(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Preventive Maintenance Plans</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Set up recurring maintenance intervals (HVAC filters, elevator certifications, roof inspections) to automatically stay compliant.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
                        New Schedule
                    </Button>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* List of Schedules */}
            {loading ? (
                <div className="p-12 text-center text-gray-400 font-medium">
                    Loading schedules...
                </div>
            ) : schedules.length === 0 ? (
                <div className="p-12 text-center bg-white border border-gray-100 rounded-2xl">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <h4 className="text-sm font-bold text-gray-900">No preventive maintenance schedules</h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                        Create recurring maintenance routines to automatically schedule and dispatch work orders before problems arise.
                    </p>
                    <div className="mt-4">
                        <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
                            Create First Schedule
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {schedules.map((s) => {
                        const isOverdue = new Date(s.next_due_date) < new Date();
                        return (
                            <div 
                                key={s.id} 
                                className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs hover:shadow-sm transition-all space-y-4"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-100">
                                                {s.category}
                                            </span>
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                                s.priority === 'high' || s.priority === 'emergency' 
                                                    ? 'bg-red-50 text-red-700 border border-red-100' 
                                                    : 'bg-gray-100 text-gray-700 border border-gray-200'
                                            }`}>
                                                {s.priority}
                                            </span>
                                        </div>
                                        <h4 className="font-bold text-gray-900 text-sm">{s.title}</h4>
                                    </div>
                                    <button 
                                        onClick={() => handleOpenEdit(s)}
                                        className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-900 transition-colors"
                                        title="Edit Schedule"
                                    >
                                        <Edit className="w-4 h-4" />
                                    </button>
                                </div>

                                {s.description && (
                                    <p className="text-xs text-gray-600 line-clamp-2">
                                        {s.description}
                                    </p>
                                )}

                                <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-xl text-xs">
                                    <div>
                                        <span className="text-gray-400 block font-medium">Frequency</span>
                                        <span className="font-bold text-gray-800">Every {s.frequency_days} days</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-400 block font-medium">Next Due Date</span>
                                        <span className={`font-bold flex items-center gap-1 ${isOverdue ? 'text-red-600' : 'text-gray-800'}`}>
                                            <Clock className="w-3 h-3" />
                                            {new Date(s.next_due_date).toLocaleDateString()}
                                            {isOverdue && ' (Due)'}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                                    <div className="text-xs text-gray-500">
                                        {s.last_completed_date ? (
                                            <span>Last: {new Date(s.last_completed_date).toLocaleDateString()}</span>
                                        ) : (
                                            <span className="text-gray-400 italic">Never run yet</span>
                                        )}
                                    </div>
                                    <Button 
                                        variant="primary" 
                                        size="xs" 
                                        icon={Play}
                                        onClick={() => handleTrigger(s.id)}
                                        disabled={triggeringId === s.id}
                                        isLoading={triggeringId === s.id}
                                    >
                                        Generate Work Order Now
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Add / Edit SlideDrawer */}
            <SlideDrawer 
                isOpen={isDrawerOpen} 
                onClose={() => setIsDrawerOpen(false)} 
                title={editingSchedule ? 'Edit Schedule' : 'New Preventive Schedule'}
                width="max-w-md"
            >
                <form onSubmit={handleSubmit} className="p-6 h-full flex flex-col bg-gray-50">
                    <div className="flex-1 space-y-4 overflow-y-auto pr-1">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Title *</label>
                            <input 
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                placeholder="e.g. Semi-Annual HVAC Filter Replacement"
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Description</label>
                            <textarea 
                                rows={3}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Inspection checklist, required filter sizes, unit access details..."
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
                                <select 
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                                >
                                    {CATEGORIES.map(c => (
                                        <option key={c.id} value={c.id}>{c.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Priority</label>
                                <select 
                                    value={formData.priority}
                                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                    <option value="emergency">Emergency</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Recurrence (Days)</label>
                                <input 
                                    type="number"
                                    min={1}
                                    value={formData.frequency_days}
                                    onChange={(e) => setFormData({ ...formData, frequency_days: e.target.value })}
                                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Next Due Date *</label>
                                <input 
                                    type="date"
                                    required
                                    value={formData.next_due_date}
                                    onChange={(e) => setFormData({ ...formData, next_due_date: e.target.value })}
                                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Estimated Budget ($)</label>
                            <input 
                                type="number"
                                step="0.01"
                                value={formData.estimated_cost}
                                onChange={(e) => setFormData({ ...formData, estimated_cost: e.target.value })}
                                placeholder="0.00"
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Special Notes</label>
                            <textarea 
                                rows={2}
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Vendor contact info, warranty number..."
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200 mt-4 flex gap-3">
                        <Button 
                            variant="secondary" 
                            className="flex-1" 
                            onClick={() => setIsDrawerOpen(false)} 
                            type="button"
                        >
                            Cancel
                        </Button>
                        <Button 
                            variant="primary" 
                            className="flex-1" 
                            type="submit" 
                            disabled={submitting} 
                            isLoading={submitting}
                        >
                            {editingSchedule ? 'Save Changes' : 'Create Schedule'}
                        </Button>
                    </div>
                </form>
            </SlideDrawer>
        </div>
    );
};

export default PreventiveMaintenanceView;
