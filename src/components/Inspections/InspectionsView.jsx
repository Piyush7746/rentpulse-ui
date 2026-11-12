import React, { useState, useEffect } from 'react';
import { 
    ClipboardList, Plus, Calendar as CalendarIcon, 
    RefreshCw, Filter, ShieldCheck, LayoutDashboard 
} from 'lucide-react';
import Button from '../Common/Button';
import { inspectionsService } from '../../backend/services/inspections';
import TurnoverDashboard from './TurnoverDashboard';
import InspectionFormModal from './InspectionFormModal';
import InspectionDetailModal from './InspectionDetailModal';
import BulkScheduleModal from './BulkScheduleModal';
import TemplateManagerModal from './TemplateManagerModal';

const STATUS_COLORS = {
    scheduled: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-amber-100 text-amber-800',
    completed: 'bg-emerald-100 text-emerald-800',
    cancelled: 'bg-gray-100 text-gray-800',
    needs_follow_up: 'bg-red-100 text-red-800',
};

const TYPE_LABELS = {
    move_in: 'Move In',
    move_out: 'Move Out',
    routine: 'Routine',
    maintenance: 'Maintenance',
    safety: 'Safety',
    final_turnover: 'Final Turnover',
    other: 'Other'
};

const InspectionsView = ({ property }) => {
    // Determine if complex UI applies
    const isMultiUnit = ['apartment', 'multi_family'].includes(property?.property_type?.toLowerCase());

    const [activeTab, setActiveTab] = useState(isMultiUnit ? 'turnovers' : 'list'); // 'list', 'turnovers', 'templates'
    const [inspections, setInspections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filter states
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');

    // Modals
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [isBulkOpen, setIsBulkOpen] = useState(false);
    const [isTemplateOpen, setIsTemplateOpen] = useState(false);
    
    const [selectedInspection, setSelectedInspection] = useState(null);

    const loadInspections = async () => {
        setLoading(true);
        try {
            const res = await inspectionsService.fetchInspections({ 
                propertyId: property.id,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                type: typeFilter !== 'all' ? typeFilter : undefined,
                limit: 100
            });
            setInspections(res.data || []);
            setError(null);
        } catch (err) {
            setError(err.message || 'Failed to load inspections');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'list') {
            loadInspections();
        }
    }, [property.id, activeTab, statusFilter, typeFilter]);

    const handleCreateInspection = () => {
        setSelectedInspection(null);
        setIsFormOpen(true);
    };

    const handleViewInspection = (insp) => {
        setSelectedInspection(insp);
        setIsDetailOpen(true);
    };

    const handleSaved = () => {
        setIsFormOpen(false);
        setIsBulkOpen(false);
        loadInspections();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-xl border border-gray-200">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary-50 rounded-lg text-primary-600">
                        <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">Inspections & Turnovers</h2>
                        <p className="text-sm text-gray-500">Manage property condition and unit readiness</p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setIsTemplateOpen(true)}>
                        Templates
                    </Button>
                    {isMultiUnit && (
                        <Button variant="outline" size="sm" onClick={() => setIsBulkOpen(true)}>
                            Bulk Schedule
                        </Button>
                    )}
                    <Button size="sm" onClick={handleCreateInspection}>
                        <Plus className="h-4 w-4 mr-1" />
                        New Inspection
                    </Button>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-gray-200 px-2">
                {isMultiUnit && (
                    <button
                        onClick={() => setActiveTab('turnovers')}
                        className={`flex items-center gap-2 px-4 py-2 border-b-2 font-medium text-sm transition-colors ${
                            activeTab === 'turnovers' ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <LayoutDashboard className="h-4 w-4" />
                        Unit Turnovers
                    </button>
                )}
                <button
                    onClick={() => setActiveTab('list')}
                    className={`flex items-center gap-2 px-4 py-2 border-b-2 font-medium text-sm transition-colors ${
                        activeTab === 'list' ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    <ClipboardList className="h-4 w-4" />
                    Inspections List
                </button>
            </div>

            {/* Content Area */}
            {activeTab === 'turnovers' ? (
                <TurnoverDashboard property={property} />
            ) : (
                <div className="space-y-4">
                    {/* List Filters */}
                    <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-gray-200">
                        <Filter className="h-4 w-4 text-gray-400" />
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="text-sm border border-gray-200 rounded-md py-1 px-2 focus:ring-1 focus:ring-primary-500"
                        >
                            <option value="all">All Statuses</option>
                            {Object.keys(STATUS_COLORS).map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                        </select>
                        <select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="text-sm border border-gray-200 rounded-md py-1 px-2 focus:ring-1 focus:ring-primary-500"
                        >
                            <option value="all">All Types</option>
                            {Object.entries(TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                        </select>
                        <button onClick={loadInspections} className="p-1 text-gray-400 hover:text-gray-600 ml-auto">
                            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>

                    {/* Inspections Grid */}
                    {loading ? (
                        <div className="text-center py-10 text-gray-500">Loading inspections...</div>
                    ) : error ? (
                        <div className="text-center py-10 text-red-500">{error}</div>
                    ) : inspections.length === 0 ? (
                        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
                            <ClipboardList className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-800 font-medium">No inspections found</p>
                            <p className="text-gray-500 text-sm mt-1">Adjust filters or create a new inspection.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {inspections.map(insp => (
                                <div 
                                    key={insp.id} 
                                    onClick={() => handleViewInspection(insp)}
                                    className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs hover:border-primary-400 hover:shadow-md transition-all cursor-pointer group"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${STATUS_COLORS[insp.status] || 'bg-gray-100 text-gray-800'}`}>
                                            {insp.status.replace(/_/g, ' ')}
                                        </span>
                                        <span className="text-xs font-medium text-gray-500 bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100">
                                            {TYPE_LABELS[insp.type] || insp.type}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 mb-2">
                                        {insp.unit ? (
                                            <span className="font-bold text-gray-900 group-hover:text-primary-600">Unit #{insp.unit.unit_number}</span>
                                        ) : (
                                            <span className="font-bold text-gray-900 group-hover:text-primary-600">General Property</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                        <div className="flex items-center gap-1">
                                            <CalendarIcon className="h-3 w-3" />
                                            {insp.scheduled_date ? new Date(insp.scheduled_date).toLocaleDateString() : 'Unscheduled'}
                                        </div>
                                    </div>
                                    {insp.tenant && (
                                        <div className="text-xs text-gray-500 mt-2 truncate">
                                            Tenant: {insp.tenant.name}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {isFormOpen && (
                <InspectionFormModal 
                    isOpen={isFormOpen} 
                    onClose={() => setIsFormOpen(false)}
                    property={property}
                    inspection={selectedInspection}
                    onSaved={handleSaved}
                />
            )}

            {isDetailOpen && selectedInspection && (
                <InspectionDetailModal 
                    isOpen={isDetailOpen}
                    onClose={() => setIsDetailOpen(false)}
                    inspectionId={selectedInspection.id}
                    property={property}
                />
            )}

            {isBulkOpen && (
                <BulkScheduleModal 
                    isOpen={isBulkOpen}
                    onClose={() => setIsBulkOpen(false)}
                    property={property}
                    onSaved={handleSaved}
                />
            )}

            {isTemplateOpen && (
                <TemplateManagerModal 
                    isOpen={isTemplateOpen}
                    onClose={() => setIsTemplateOpen(false)}
                />
            )}
        </div>
    );
};

export default InspectionsView;
