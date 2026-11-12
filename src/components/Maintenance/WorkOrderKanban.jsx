import React, { useState, useEffect } from 'react';
import { 
    AlertCircle, Wrench, Clock, CheckCircle2, User, Truck, Plus, 
    Search, Filter, LayoutList, Kanban, ChevronRight, ArrowUpDown, MapPin, Tag
} from 'lucide-react';
import { workOrdersService } from '../../backend/services/workOrders';
import Button from '../Common/Button';
import WorkOrderDetailDrawer from './WorkOrderDetailDrawer';
import WorkOrderForm from './WorkOrderForm';

const STATUS_PILLS = [
    { id: 'all', label: 'All Work Orders' },
    { id: 'Submitted', label: 'Submitted' },
    { id: 'Assigned', label: 'Assigned' },
    { id: 'In Progress', label: 'In Progress' },
    { id: 'Waiting for Parts', label: 'Waiting (Parts)' },
    { id: 'Waiting for Vendor', label: 'Waiting (Vendor)' },
    { id: 'Completed', label: 'Completed' },
    { id: 'Closed', label: 'Closed' }
];

const KANBAN_LANES = [
    { id: 'Submitted', label: 'Submitted & Triaged', statuses: ['Submitted', 'Triaged'], dot: 'bg-purple-500' },
    { id: 'Assigned', label: 'Assigned & Scheduled', statuses: ['Assigned'], dot: 'bg-blue-500' },
    { id: 'In Progress', label: 'Active Work', statuses: ['In Progress', 'Waiting for Parts', 'Waiting for Vendor'], dot: 'bg-amber-500' },
    { id: 'Completed', label: 'Completed & Closed', statuses: ['Completed', 'Closed'], dot: 'bg-emerald-500' }
];

const PRIORITY_BADGES = {
    low: 'bg-gray-100 text-gray-700 border-gray-200',
    medium: 'bg-blue-50 text-blue-700 border-blue-200',
    high: 'bg-orange-50 text-orange-700 border-orange-200',
    emergency: 'bg-red-50 text-red-700 border-red-200 animate-pulse'
};

const STATUS_BADGES = {
    'Submitted': 'bg-purple-50 text-purple-700 border-purple-200',
    'Triaged': 'bg-purple-100 text-purple-800 border-purple-300',
    'Assigned': 'bg-blue-50 text-blue-700 border-blue-200',
    'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
    'Waiting for Parts': 'bg-orange-50 text-orange-700 border-orange-200',
    'Waiting for Vendor': 'bg-orange-50 text-orange-700 border-orange-200',
    'Completed': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Closed': 'bg-gray-100 text-gray-600 border-gray-200'
};

const WorkOrderKanban = ({ property, onMetricsChange }) => {
    const [workOrders, setWorkOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState('list'); // 'list' | 'board'
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPriority, setSelectedPriority] = useState('all');
    
    // Drawers
    const [selectedWO, setSelectedWO] = useState(null);
    const [isFormOpen, setIsFormOpen] = useState(false);

    const fetchWorkOrders = async () => {
        setLoading(true);
        try {
            const filters = property?.id ? { propertyId: property.id, limit: 100 } : { limit: 100 };
            const res = await workOrdersService.fetchWorkOrders(filters);
            setWorkOrders(res.data || []);
        } catch (e) {
            console.error('Failed to fetch work orders:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWorkOrders();
    }, [property?.id]);

    const handleUpdate = () => {
        fetchWorkOrders();
        if (onMetricsChange) onMetricsChange();
    };

    // Filtering
    const filteredOrders = workOrders.filter(w => {
        if (selectedStatus !== 'all' && w.status !== selectedStatus) return false;
        if (selectedPriority !== 'all' && w.priority !== selectedPriority) return false;
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            const numMatch = w.wo_number?.toLowerCase().includes(q);
            const titleMatch = w.title?.toLowerCase().includes(q);
            const unitMatch = w.unit?.unit_number?.toLowerCase().includes(q);
            const descMatch = w.description?.toLowerCase().includes(q);
            return numMatch || titleMatch || unitMatch || descMatch;
        }
        return true;
    });

    const renderLocationText = (wo) => {
        if (wo.location_type === 'unit' && wo.unit) {
            return `Unit ${wo.unit.unit_number}`;
        }
        return wo.building?.name || wo.property?.title || 'Common Area';
    };

    return (
        <div className="space-y-4">
            {/* Action Bar & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
                <div className="flex items-center gap-3 flex-1">
                    {/* Search */}
                    <div className="relative flex-1 max-w-md">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search WO #, issue, unit, or description..."
                            className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-900"
                        />
                    </div>

                    {/* Priority Filter */}
                    <select
                        value={selectedPriority}
                        onChange={(e) => setSelectedPriority(e.target.value)}
                        className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-700"
                    >
                        <option value="all">All Priorities</option>
                        <option value="emergency">Emergency</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>
                </div>

                <div className="flex items-center gap-2.5">
                    {/* View Switcher */}
                    <div className="flex items-center p-1 bg-gray-100 rounded-xl border border-gray-200">
                        <button
                            type="button"
                            onClick={() => setViewMode('list')}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                viewMode === 'list' 
                                    ? 'bg-white text-gray-900 shadow-2xs' 
                                    : 'text-gray-500 hover:text-gray-900'
                            }`}
                        >
                            <LayoutList className="w-3.5 h-3.5" />
                            List
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('board')}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                                viewMode === 'board' 
                                    ? 'bg-white text-gray-900 shadow-2xs' 
                                    : 'text-gray-500 hover:text-gray-900'
                            }`}
                        >
                            <Kanban className="w-3.5 h-3.5" />
                            Board
                        </button>
                    </div>

                    <Button 
                        variant="primary" 
                        size="sm" 
                        icon={Plus} 
                        onClick={() => setIsFormOpen(true)}
                    >
                        New Work Order
                    </Button>
                </div>
            </div>

            {/* Filter Pills for List View */}
            {viewMode === 'list' && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                    {STATUS_PILLS.map(pill => {
                        const count = pill.id === 'all' 
                            ? workOrders.length 
                            : workOrders.filter(w => w.status === pill.id).length;
                        const isSelected = selectedStatus === pill.id;

                        return (
                            <button
                                key={pill.id}
                                onClick={() => setSelectedStatus(pill.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                                    isSelected
                                        ? 'bg-primary-50 text-primary-800 border-primary-300 shadow-2xs'
                                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                }`}
                            >
                                <span>{pill.label}</span>
                                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                                    isSelected ? 'bg-primary-200/70 text-primary-900' : 'bg-gray-100 text-gray-600'
                                }`}>
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Content Area */}
            {loading ? (
                <div className="p-16 text-center text-gray-400 font-medium bg-white rounded-2xl border border-gray-100">
                    Loading work orders...
                </div>
            ) : filteredOrders.length === 0 ? (
                <div className="p-16 text-center bg-white rounded-2xl border border-gray-200 space-y-3">
                    <Wrench className="w-12 h-12 text-gray-300 mx-auto" />
                    <h3 className="text-sm font-bold text-gray-900">No work orders found</h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto">
                        {searchQuery || selectedStatus !== 'all' 
                            ? 'Try clearing your filters or search query to find work orders.'
                            : 'Create your first work order to start managing maintenance tickets.'}
                    </p>
                    <div className="pt-2">
                        <Button variant="primary" size="sm" icon={Plus} onClick={() => setIsFormOpen(true)}>
                            Create Work Order
                        </Button>
                    </div>
                </div>
            ) : viewMode === 'list' ? (
                /* ─── Clean List View (No horizontal scroll, fully responsive) ─── */
                <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden divide-y divide-gray-100">
                    {filteredOrders.map(wo => {
                        const isOverdue = wo.due_date && new Date(wo.due_date) < new Date() && !['Completed', 'Closed'].includes(wo.status);

                        return (
                            <div
                                key={wo.id}
                                onClick={() => setSelectedWO(wo)}
                                className="p-4 sm:p-5 hover:bg-gray-50/80 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                            >
                                <div className="space-y-1.5 flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded-md border border-gray-200">
                                            {wo.wo_number}
                                        </span>
                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${STATUS_BADGES[wo.status] || 'bg-gray-100 text-gray-700'}`}>
                                            {wo.status}
                                        </span>
                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${PRIORITY_BADGES[wo.priority] || 'bg-gray-100 text-gray-700'}`}>
                                            {wo.priority}
                                        </span>
                                        <span className="text-xs text-gray-500 font-semibold flex items-center gap-1">
                                            <MapPin className="w-3 h-3 text-gray-400" />
                                            {renderLocationText(wo)}
                                        </span>
                                    </div>
                                    <h4 className="text-sm font-bold text-gray-900 truncate group-hover:text-primary-600 transition-colors">
                                        {wo.title}
                                    </h4>
                                    {wo.description && (
                                        <p className="text-xs text-gray-500 truncate max-w-xl">
                                            {wo.description}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-4 text-xs pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                                    {/* Assignee */}
                                    <div className="flex items-center gap-1.5 text-gray-600">
                                        {wo.vendor_id ? (
                                            <div className="flex items-center gap-1 bg-orange-50 text-orange-700 px-2.5 py-1 rounded-xl border border-orange-200 font-medium">
                                                <Truck className="w-3.5 h-3.5 text-orange-500" />
                                                <span className="truncate max-w-[120px]">{wo.vendor?.company_name || 'Vendor'}</span>
                                            </div>
                                        ) : wo.assigned_to ? (
                                            <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-xl border border-blue-200 font-medium">
                                                <User className="w-3.5 h-3.5 text-blue-500" />
                                                <span>Assigned Tech</span>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 italic">Unassigned</span>
                                        )}
                                    </div>

                                    {/* Due date */}
                                    {wo.due_date && (
                                        <div className={`flex items-center gap-1 px-2.5 py-1 rounded-xl font-medium ${
                                            isOverdue 
                                                ? 'bg-red-50 text-red-700 border border-red-200 font-bold' 
                                                : 'text-gray-500 bg-gray-50 border border-gray-200'
                                        }`}>
                                            <Clock className="w-3.5 h-3.5" />
                                            <span>{new Date(wo.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                                            {isOverdue && ' (Due)'}
                                        </div>
                                    )}

                                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-600 transition-transform group-hover:translate-x-0.5" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                /* ─── Compact 4-Lane Board View (Fits screen smoothly) ─── */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {KANBAN_LANES.map(lane => {
                        const laneOrders = filteredOrders.filter(w => lane.statuses.includes(w.status));

                        return (
                            <div key={lane.id} className="bg-gray-50/70 p-3.5 rounded-2xl border border-gray-200/80 flex flex-col min-h-[400px]">
                                <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-200">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2.5 h-2.5 rounded-full ${lane.dot}`} />
                                        <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                                            {lane.label}
                                        </h3>
                                    </div>
                                    <span className="text-[11px] font-bold bg-white text-gray-700 px-2 py-0.5 rounded-full border border-gray-200 shadow-2xs">
                                        {laneOrders.length}
                                    </span>
                                </div>

                                <div className="space-y-2.5 flex-1 overflow-y-auto pr-0.5">
                                    {laneOrders.map(wo => {
                                        const isOverdue = wo.due_date && new Date(wo.due_date) < new Date() && !['Completed', 'Closed'].includes(wo.status);

                                        return (
                                            <div
                                                key={wo.id}
                                                onClick={() => setSelectedWO(wo)}
                                                className="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md hover:border-primary-300 transition-all cursor-pointer space-y-2.5"
                                            >
                                                <div className="flex justify-between items-center">
                                                    <span className="font-mono text-[11px] font-bold text-gray-900 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200">
                                                        {wo.wo_number}
                                                    </span>
                                                    <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md border ${PRIORITY_BADGES[wo.priority]}`}>
                                                        {wo.priority}
                                                    </span>
                                                </div>

                                                <div>
                                                    <h4 className="text-xs font-bold text-gray-900 line-clamp-2 leading-snug">
                                                        {wo.title}
                                                    </h4>
                                                    <p className="text-[11px] text-gray-500 font-medium mt-1 truncate">
                                                        {renderLocationText(wo)}
                                                    </p>
                                                </div>

                                                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                                                    <span className="text-gray-500 font-medium truncate max-w-[100px]">
                                                        {wo.vendor?.company_name || (wo.assigned_to ? 'Tech Assigned' : 'Unassigned')}
                                                    </span>
                                                    {wo.due_date && (
                                                        <span className={`font-semibold ${isOverdue ? 'text-red-600' : 'text-gray-400'}`}>
                                                            {new Date(wo.due_date).toLocaleDateString(undefined, { month: 'numeric', day: 'numeric' })}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {laneOrders.length === 0 && (
                                        <div className="h-32 flex items-center justify-center border border-dashed border-gray-200 rounded-xl text-xs text-gray-400 font-medium">
                                            No items
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Detail Drawer */}
            {selectedWO && (
                <WorkOrderDetailDrawer 
                    workOrderId={selectedWO.id} 
                    onClose={() => setSelectedWO(null)}
                    onUpdate={handleUpdate}
                />
            )}

            {/* Create Form Drawer */}
            <WorkOrderForm 
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSuccess={handleUpdate}
                property={property}
            />
        </div>
    );
};

export default WorkOrderKanban;
