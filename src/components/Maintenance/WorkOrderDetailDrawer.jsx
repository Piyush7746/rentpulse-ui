import React, { useState, useEffect } from 'react';
import { 
    X, Clock, Calendar, CheckCircle2, User, Truck, 
    MessageSquare, DollarSign, PenTool, ArrowRight, 
    Plus, Trash2, Tag, ShieldCheck, Wrench, AlertCircle, MapPin, Check
} from 'lucide-react';
import { workOrdersService } from '../../backend/services/workOrders';
import { vendorsService } from '../../backend/services/vendors';
import Button from '../Common/Button';
import SlideDrawer from '../Common/SlideDrawer';

const STATUS_CONFIGS = {
    'Submitted': { label: 'Submitted', bg: 'bg-purple-50 text-purple-700 border-purple-200' },
    'Triaged': { label: 'Triaged', bg: 'bg-purple-100 text-purple-800 border-purple-300' },
    'Assigned': { label: 'Assigned', bg: 'bg-blue-50 text-blue-700 border-blue-200' },
    'In Progress': { label: 'In Progress', bg: 'bg-amber-50 text-amber-700 border-amber-200' },
    'Waiting for Parts': { label: 'Waiting (Parts)', bg: 'bg-orange-50 text-orange-700 border-orange-200' },
    'Waiting for Vendor': { label: 'Waiting (Vendor)', bg: 'bg-orange-50 text-orange-700 border-orange-200' },
    'Completed': { label: 'Completed', bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    'Closed': { label: 'Closed', bg: 'bg-gray-100 text-gray-700 border-gray-200' }
};

const WorkOrderDetailDrawer = ({ workOrderId, onClose, onUpdate }) => {
    const [wo, setWo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [technicians, setTechnicians] = useState([]);
    const [vendors, setVendors] = useState([]);

    // UI Panels
    const [activeSection, setActiveSection] = useState(null); // 'assign' | 'part' | 'time' | 'complete' | null

    // Forms State
    const [selectedTech, setSelectedTech] = useState('');
    const [selectedVendor, setSelectedVendor] = useState('');
    const [vendorCost, setVendorCost] = useState('');

    const [partName, setPartName] = useState('');
    const [partQty, setPartQty] = useState('1');
    const [partUnitCost, setPartUnitCost] = useState('0');

    const [timeHours, setTimeHours] = useState('1');
    const [timeRate, setTimeRate] = useState('45');
    const [timeNotes, setTimeNotes] = useState('');

    const [completionNote, setCompletionNote] = useState('');
    const [finalActualCost, setFinalActualCost] = useState('');
    const [createExpenseRecord, setCreateExpenseRecord] = useState(false);

    const [newComment, setNewComment] = useState('');
    const [isInternalComment, setIsInternalComment] = useState(true);

    const loadData = async () => {
        try {
            const data = await workOrdersService.fetchWorkOrderById(workOrderId);
            setWo(data);
            setFinalActualCost(data.cost_summary?.total ? data.cost_summary.total.toString() : '');
        } catch (e) {
            console.error('Failed to load WO details:', e);
        } finally {
            setLoading(false);
        }
    };

    const loadAssignees = async () => {
        try {
            const [techs, vends] = await Promise.all([
                workOrdersService.fetchTechnicians(),
                vendorsService.fetchVendors({ status: 'active' })
            ]);
            setTechnicians(techs || []);
            setVendors(vends || []);
        } catch (e) {
            console.error('Failed to load assignees:', e);
        }
    };

    useEffect(() => {
        if (workOrderId) {
            loadData();
            loadAssignees();
        }
    }, [workOrderId]);

    const handleStatusChange = async (newStatus) => {
        try {
            await workOrdersService.updateStatus(workOrderId, newStatus);
            onUpdate();
            loadData();
        } catch (e) {
            alert(e.message || 'Failed to update status');
        }
    };

    const handleAssign = async (e) => {
        e.preventDefault();
        try {
            await workOrdersService.assign(workOrderId, {
                assigned_to: selectedTech || null,
                vendor_id: selectedVendor || null,
                vendor_estimated_cost: vendorCost ? parseFloat(vendorCost) : null
            });
            setActiveSection(null);
            onUpdate();
            loadData();
        } catch (e) {
            alert(e.message || 'Failed to assign work order');
        }
    };

    const handleAddPart = async (e) => {
        e.preventDefault();
        if (!partName.trim()) return;
        try {
            await workOrdersService.addPart(workOrderId, {
                part_name: partName,
                quantity: parseFloat(partQty) || 1,
                unit_cost: parseFloat(partUnitCost) || 0
            });
            setPartName('');
            setPartQty('1');
            setPartUnitCost('0');
            setActiveSection(null);
            loadData();
        } catch (e) {
            alert('Failed to add part');
        }
    };

    const handleAddTime = async (e) => {
        e.preventDefault();
        try {
            await workOrdersService.addTime(workOrderId, {
                hours: parseFloat(timeHours) || 0,
                hourly_rate: parseFloat(timeRate) || 0,
                notes: timeNotes
            });
            setTimeHours('1');
            setTimeNotes('');
            setActiveSection(null);
            loadData();
        } catch (e) {
            alert('Failed to add time entry');
        }
    };

    const handleComplete = async (e) => {
        e.preventDefault();
        try {
            await workOrdersService.complete(workOrderId, {
                completion_note: completionNote,
                actual_cost: finalActualCost ? parseFloat(finalActualCost) : null,
                create_expense: createExpenseRecord
            });
            setActiveSection(null);
            onUpdate();
            loadData();
        } catch (e) {
            alert(e.message || 'Failed to complete work order');
        }
    };

    const handleAddComment = async () => {
        if (!newComment.trim()) return;
        try {
            await workOrdersService.addComment(workOrderId, {
                body: newComment,
                is_internal: isInternalComment
            });
            setNewComment('');
            loadData();
        } catch (e) {
            alert('Failed to add comment');
        }
    };

    if (loading || !wo) return null;

    const statusBadge = STATUS_CONFIGS[wo.status] || STATUS_CONFIGS['Submitted'];

    return (
        <SlideDrawer isOpen={!!workOrderId} onClose={onClose} width="max-w-2xl">
            <div className="flex flex-col h-full bg-slate-50/50">
                {/* Unified Header */}
                <div className="p-6 bg-white border-b border-gray-200 flex-shrink-0 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold text-gray-900 bg-gray-100 px-2.5 py-0.5 rounded-md border border-gray-200">
                                    {wo.wo_number}
                                </span>
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${statusBadge.bg}`}>
                                    {statusBadge.label}
                                </span>
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                                    {wo.priority} Priority
                                </span>
                            </div>
                            <h2 className="text-lg font-bold text-gray-900 leading-snug">
                                {wo.title}
                            </h2>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors focus:outline-none flex-shrink-0 -mr-2 -mt-2"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Key Info Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-gray-100 text-xs">
                        <div>
                            <span className="text-gray-400 block font-semibold">Location</span>
                            <span className="font-bold text-gray-900 truncate block mt-0.5">
                                {wo.location_type === 'unit' && wo.unit ? `Unit ${wo.unit.unit_number}` : (wo.building?.name || 'Common Area')}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-400 block font-semibold">Assigned To</span>
                            <span className="font-bold text-gray-900 truncate block mt-0.5">
                                {wo.vendor?.company_name || (wo.assigned_to ? 'Technician' : 'Unassigned')}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-400 block font-semibold">Target SLA Due</span>
                            <span className="font-bold text-gray-900 block mt-0.5">
                                {wo.due_date ? new Date(wo.due_date).toLocaleDateString() : 'None'}
                            </span>
                        </div>
                        <div>
                            <span className="text-gray-400 block font-semibold">Category</span>
                            <span className="font-bold text-gray-900 capitalize block mt-0.5">
                                {wo.category || 'General'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Main Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                    {/* Consistent Action Buttons Bar */}
                    <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs">
                        <div className="flex flex-wrap items-center gap-2">
                            {wo.status === 'Submitted' && (
                                <Button 
                                    variant="primary" 
                                    size="sm" 
                                    icon={Check} 
                                    onClick={() => handleStatusChange('Triaged')}
                                >
                                    Mark Triaged
                                </Button>
                            )}

                            <Button 
                                variant={activeSection === 'assign' ? 'primary' : 'secondary'} 
                                size="sm" 
                                icon={User} 
                                onClick={() => setActiveSection(activeSection === 'assign' ? null : 'assign')}
                            >
                                {wo.assigned_to || wo.vendor_id ? 'Reassign' : 'Assign Tech/Vendor'}
                            </Button>

                            <Button 
                                variant={activeSection === 'part' ? 'primary' : 'secondary'} 
                                size="sm" 
                                icon={Plus} 
                                onClick={() => setActiveSection(activeSection === 'part' ? null : 'part')}
                            >
                                Add Part
                            </Button>

                            <Button 
                                variant={activeSection === 'time' ? 'primary' : 'secondary'} 
                                size="sm" 
                                icon={Clock} 
                                onClick={() => setActiveSection(activeSection === 'time' ? null : 'time')}
                            >
                                Log Hours
                            </Button>

                            {(wo.status === 'Assigned' || wo.status === 'Waiting for Parts' || wo.status === 'Waiting for Vendor') && (
                                <Button 
                                    variant="primary" 
                                    size="sm" 
                                    icon={Wrench} 
                                    onClick={() => handleStatusChange('In Progress')}
                                >
                                    Start Work
                                </Button>
                            )}

                            {wo.status === 'In Progress' && (
                                <Button 
                                    variant="success" 
                                    size="sm" 
                                    icon={CheckCircle2} 
                                    onClick={() => setActiveSection('complete')}
                                >
                                    Complete Order
                                </Button>
                            )}

                            {wo.status === 'Completed' && (
                                <Button 
                                    variant="primary" 
                                    size="sm" 
                                    onClick={() => handleStatusChange('Closed')}
                                >
                                    Close Order
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Inline Assign Form */}
                    {activeSection === 'assign' && (
                        <div className="bg-white p-4 rounded-2xl border border-primary-300 shadow-sm space-y-4 animate-fadeIn">
                            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                <h4 className="font-bold text-xs uppercase tracking-wider text-gray-900">
                                    Assign Technician or Vendor
                                </h4>
                                <button onClick={() => setActiveSection(null)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <form onSubmit={handleAssign} className="space-y-3 text-xs">
                                <div>
                                    <label className="block font-semibold text-gray-700 mb-1">Staff Technician</label>
                                    <select
                                        value={selectedTech}
                                        onChange={(e) => { setSelectedTech(e.target.value); setSelectedVendor(''); }}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                                    >
                                        <option value="">None / External Vendor</option>
                                        {technicians.map(t => (
                                            <option key={t.user_id} value={t.user_id}>{t.name} ({t.role})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="text-center font-bold text-gray-400 text-[10px]">OR</div>
                                <div>
                                    <label className="block font-semibold text-gray-700 mb-1">External Contractor / Vendor</label>
                                    <select
                                        value={selectedVendor}
                                        onChange={(e) => { setSelectedVendor(e.target.value); setSelectedTech(''); }}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                                    >
                                        <option value="">None / Internal Staff</option>
                                        {vendors.map(v => (
                                            <option key={v.id} value={v.id}>{v.company_name} ({v.category})</option>
                                        ))}
                                    </select>
                                </div>
                                {selectedVendor && (
                                    <div>
                                        <label className="block font-semibold text-gray-700 mb-1">Vendor Cost Estimate ($)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={vendorCost}
                                            onChange={(e) => setVendorCost(e.target.value)}
                                            placeholder="0.00"
                                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                                        />
                                    </div>
                                )}
                                <div className="flex justify-end gap-2 pt-2">
                                    <Button variant="secondary" size="xs" onClick={() => setActiveSection(null)} type="button">
                                        Cancel
                                    </Button>
                                    <Button variant="primary" size="xs" type="submit">
                                        Save Assignment
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Inline Add Part Form */}
                    {activeSection === 'part' && (
                        <div className="bg-white p-4 rounded-2xl border border-primary-300 shadow-sm space-y-4 animate-fadeIn">
                            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                <h4 className="font-bold text-xs uppercase tracking-wider text-gray-900">
                                    Add Replacement Part / Material
                                </h4>
                                <button onClick={() => setActiveSection(null)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <form onSubmit={handleAddPart} className="space-y-3 text-xs">
                                <div>
                                    <label className="block font-semibold text-gray-700 mb-1">Part / Material Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={partName}
                                        onChange={(e) => setPartName(e.target.value)}
                                        placeholder="e.g. 1/2-inch Brass Ball Valve"
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-semibold text-gray-700 mb-1">Quantity</label>
                                        <input
                                            type="number"
                                            step="1"
                                            min="1"
                                            value={partQty}
                                            onChange={(e) => setPartQty(e.target.value)}
                                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-gray-700 mb-1">Unit Cost ($)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={partUnitCost}
                                            onChange={(e) => setPartUnitCost(e.target.value)}
                                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end gap-2 pt-2">
                                    <Button variant="secondary" size="xs" onClick={() => setActiveSection(null)} type="button">
                                        Cancel
                                    </Button>
                                    <Button variant="primary" size="xs" type="submit">
                                        Save Part
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Inline Log Time Form */}
                    {activeSection === 'time' && (
                        <div className="bg-white p-4 rounded-2xl border border-primary-300 shadow-sm space-y-4 animate-fadeIn">
                            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                <h4 className="font-bold text-xs uppercase tracking-wider text-gray-900">
                                    Log Labor Hours
                                </h4>
                                <button onClick={() => setActiveSection(null)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <form onSubmit={handleAddTime} className="space-y-3 text-xs">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block font-semibold text-gray-700 mb-1">Hours Worked *</label>
                                        <input
                                            type="number"
                                            step="0.25"
                                            min="0.25"
                                            required
                                            value={timeHours}
                                            onChange={(e) => setTimeHours(e.target.value)}
                                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block font-semibold text-gray-700 mb-1">Hourly Rate ($)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={timeRate}
                                            onChange={(e) => setTimeRate(e.target.value)}
                                            className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block font-semibold text-gray-700 mb-1">Labor Description</label>
                                    <input
                                        type="text"
                                        value={timeNotes}
                                        onChange={(e) => setTimeNotes(e.target.value)}
                                        placeholder="e.g. Diagnostic inspection and cartridge replacement"
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                                    />
                                </div>
                                <div className="flex justify-end gap-2 pt-2">
                                    <Button variant="secondary" size="xs" onClick={() => setActiveSection(null)} type="button">
                                        Cancel
                                    </Button>
                                    <Button variant="primary" size="xs" type="submit">
                                        Save Hours
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Inline Complete Form */}
                    {activeSection === 'complete' && (
                        <div className="bg-white p-4 rounded-2xl border border-emerald-300 shadow-sm space-y-4 animate-fadeIn">
                            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                                <h4 className="font-bold text-xs uppercase tracking-wider text-emerald-900">
                                    Complete Work Order
                                </h4>
                                <button onClick={() => setActiveSection(null)} className="text-gray-400 hover:text-gray-600">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <form onSubmit={handleComplete} className="space-y-3 text-xs">
                                <div>
                                    <label className="block font-semibold text-gray-700 mb-1">Completion Note (Shared with Tenant)</label>
                                    <textarea
                                        rows={2}
                                        value={completionNote}
                                        onChange={(e) => setCompletionNote(e.target.value)}
                                        placeholder="e.g., Repaired fixture, verified proper water pressure and cleaned work area."
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none resize-none"
                                    />
                                </div>
                                <div>
                                    <label className="block font-semibold text-gray-700 mb-1">Final Operational Cost ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={finalActualCost}
                                        onChange={(e) => setFinalActualCost(e.target.value)}
                                        className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl outline-none"
                                    />
                                </div>
                                <label className="flex items-center gap-2 font-semibold text-gray-700 cursor-pointer pt-1">
                                    <input
                                        type="checkbox"
                                        checked={createExpenseRecord}
                                        onChange={(e) => setCreateExpenseRecord(e.target.checked)}
                                        className="rounded text-primary-600 focus:ring-primary-500"
                                    />
                                    Create Unpaid Property Expense record automatically
                                </label>
                                <div className="flex justify-end gap-2 pt-2">
                                    <Button variant="secondary" size="xs" onClick={() => setActiveSection(null)} type="button">
                                        Cancel
                                    </Button>
                                    <Button variant="success" size="xs" type="submit">
                                        Confirm Completion
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Description */}
                    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                            Problem Description
                        </h3>
                        <p className="text-xs text-gray-700 whitespace-pre-wrap leading-relaxed">
                            {wo.description || 'No description provided.'}
                        </p>
                    </div>

                    {/* Materials & Labor Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Parts */}
                        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                                    Parts & Materials
                                </h3>
                                <span className="text-xs font-bold text-gray-900">
                                    ${(wo.cost_summary?.parts || 0).toFixed(2)}
                                </span>
                            </div>
                            <div className="space-y-1.5">
                                {wo.parts?.length === 0 ? (
                                    <p className="text-xs text-gray-400 italic">No parts added.</p>
                                ) : (
                                    wo.parts?.map(p => (
                                        <div key={p.id} className="flex justify-between text-xs py-1 border-b border-gray-50 last:border-0">
                                            <span className="text-gray-700 font-medium">{p.part_name} (x{p.quantity})</span>
                                            <span className="font-semibold text-gray-900">${(p.quantity * p.unit_cost).toFixed(2)}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Labor */}
                        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                                    Labor & Time
                                </h3>
                                <span className="text-xs font-bold text-gray-900">
                                    ${(wo.cost_summary?.labor || 0).toFixed(2)}
                                </span>
                            </div>
                            <div className="space-y-1.5">
                                {wo.time_entries?.length === 0 ? (
                                    <p className="text-xs text-gray-400 italic">No hours logged.</p>
                                ) : (
                                    wo.time_entries?.map(t => (
                                        <div key={t.id} className="flex justify-between text-xs py-1 border-b border-gray-50 last:border-0">
                                            <div>
                                                <span className="text-gray-700 font-medium">{t.hours} hrs @ ${t.hourly_rate}/hr</span>
                                                {t.notes && <p className="text-[10px] text-gray-400">{t.notes}</p>}
                                            </div>
                                            <span className="font-semibold text-gray-900">${(t.hours * t.hourly_rate).toFixed(2)}</span>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Total Cost Summary */}
                    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-2.5">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                            Total Financial Summary
                        </h3>
                        <div className="space-y-1.5 text-xs">
                            <div className="flex justify-between text-gray-600">
                                <span>Materials / Parts:</span>
                                <span className="font-semibold text-gray-900">${(wo.cost_summary?.parts || 0).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Labor / Hours:</span>
                                <span className="font-semibold text-gray-900">${(wo.cost_summary?.labor || 0).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Vendor Costs:</span>
                                <span className="font-semibold text-gray-900">${(wo.cost_summary?.vendor || 0).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-gray-100 text-sm font-bold text-gray-900">
                                <span>Total Cost:</span>
                                <span className="text-primary-600 font-bold">${(wo.cost_summary?.total || 0).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Timeline / Communication */}
                    <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                            Activity Notes & Communication
                        </h3>
                        
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                            {wo.comments?.length === 0 ? (
                                <p className="text-xs text-gray-400 italic">No notes posted yet.</p>
                            ) : (
                                wo.comments?.map(c => (
                                    <div key={c.id} className={`p-3 rounded-xl text-xs space-y-1 ${
                                        c.is_internal 
                                            ? 'bg-amber-50/70 border border-amber-200/60' 
                                            : 'bg-gray-50 border border-gray-200'
                                    }`}>
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-gray-900">{c.author_name || 'Staff Member'}</span>
                                            <span className="text-[10px] text-gray-400">{new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                        </div>
                                        <p className="text-gray-700 leading-relaxed">{c.body}</p>
                                        {c.is_internal && (
                                            <span className="inline-block text-[9px] uppercase font-bold text-amber-700 bg-amber-200/60 px-1.5 py-0.2 rounded">
                                                Internal Note
                                            </span>
                                        )}
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="pt-3 border-t border-gray-100">
                            <div className="rounded-xl border border-gray-200 bg-gray-50 overflow-hidden focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-primary-400">
                                <textarea
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Add an update, tenant note, or internal memo..."
                                    className="w-full text-xs px-3 pt-3 pb-2 bg-transparent outline-none resize-none h-16 block"
                                />
                                <div className="flex justify-between items-center px-3 py-2 border-t border-gray-200 bg-white">
                                    <label className="flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={isInternalComment}
                                            onChange={(e) => setIsInternalComment(e.target.checked)}
                                            className="rounded text-primary-600 focus:ring-primary-500"
                                        />
                                        Internal memo (hide from tenant)
                                    </label>
                                    <Button variant="primary" size="xs" onClick={handleAddComment} disabled={!newComment.trim()}>
                                        Post Update
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SlideDrawer>
    );
};

export default WorkOrderDetailDrawer;
