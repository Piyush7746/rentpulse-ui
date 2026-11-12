import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    AlertTriangle,
    Clock,
    FileText,
    CheckCircle2,
    XCircle,
    ChevronDown,
    ChevronRight,
    Send,
    Filter,
    RefreshCw,
    Download
} from 'lucide-react';
import { documentsService } from '../../backend/services/documents';
import { DOCUMENT_STATUS_CONFIG } from '../../constants';
import DocumentRequestModal from '../Documents/DocumentRequestModal';
import TenantComplianceModal from '../Tenants/TenantComplianceModal';

const PropertyComplianceTab = ({ property }) => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const [expandedBuildings, setExpandedBuildings] = useState({});
    const [expandedFloors, setExpandedFloors] = useState({});

    // Modals
    const [selectedTenantForModal, setSelectedTenantForModal] = useState(null);
    const [isBulkRequestModalOpen, setIsBulkRequestModalOpen] = useState(false);

    const loadPropertyCompliance = async () => {
        if (!property?.id) return;
        setLoading(true);
        setError(null);
        try {
            const res = await documentsService.fetchPropertyCompliance(property.id);
            setData(res);
            // Default expand first building and first floor
            if (res.buildings && res.buildings.length > 0) {
                const initialBldgExp = {};
                const initialFloorExp = {};
                res.buildings.forEach((b, idx) => {
                    initialBldgExp[b.id] = true;
                    if (b.floors && b.floors.length > 0) {
                        b.floors.forEach(f => {
                            initialFloorExp[`${b.id}_${f.floorName}`] = true;
                        });
                    }
                });
                setExpandedBuildings(initialBldgExp);
                setExpandedFloors(initialFloorExp);
            }
        } catch (err) {
            console.error('Error loading property compliance:', err);
            setError(err.message || 'Failed to load property compliance details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPropertyCompliance();
    }, [property?.id]);

    const toggleBuilding = (bldgId) => {
        setExpandedBuildings(prev => ({ ...prev, [bldgId]: !prev[bldgId] }));
    };

    const toggleFloor = (key) => {
        setExpandedFloors(prev => ({ ...prev, [key]: !prev[key] }));
    };

    if (loading) {
        return (
            <div className="py-20 text-center text-gray-400">
                <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-primary-500" />
                <p className="text-xs font-semibold">Loading building compliance records...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 bg-red-50 rounded-2xl border border-red-200 text-center">
                <AlertTriangle className="h-8 w-8 text-red-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-red-800">Failed to Load Compliance Data</p>
                <p className="text-xs text-red-600 mt-1">{error}</p>
                <button
                    onClick={loadPropertyCompliance}
                    className="mt-3 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
                >
                    Try Again
                </button>
            </div>
        );
    }

    const buildings = data?.buildings || [];
    let totalUnits = 0;
    let occupiedUnits = 0;
    let compliantTenants = 0;
    let nonCompliantTenants = 0;

    buildings.forEach(b => {
        totalUnits += b.totalUnits || 0;
        occupiedUnits += b.occupiedUnits || 0;
        compliantTenants += b.compliantTenants || 0;
        nonCompliantTenants += b.nonCompliantTenants || 0;
    });

    const complianceRate = occupiedUnits > 0 ? Math.round((compliantTenants / occupiedUnits) * 100) : 100;

    // Collect all non-compliant tenants for bulk request
    const allNonCompliantTenants = [];
    buildings.forEach(b => {
        b.floors?.forEach(f => {
            f.units?.forEach(u => {
                if (u.tenantCompliance && !u.tenantCompliance.compliant) {
                    allNonCompliantTenants.push(u.tenantCompliance.tenant);
                }
            });
        });
    });

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 bg-gradient-to-br from-emerald-50 to-white rounded-2xl border border-emerald-200 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Compliance Rate</span>
                    <p className="text-2xl font-black text-emerald-900 mt-1">{complianceRate}%</p>
                    <span className="text-[10px] text-emerald-600/80 font-medium">
                        {compliantTenants} of {occupiedUnits} Tenants Fully Compliant
                    </span>
                </div>

                <div className="p-4 bg-gradient-to-br from-amber-50 to-white rounded-2xl border border-amber-200 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Action Required</span>
                    <p className="text-2xl font-black text-amber-900 mt-1">{nonCompliantTenants}</p>
                    <span className="text-[10px] text-amber-600/80 font-medium">
                        Tenants Missing or Expired Docs
                    </span>
                </div>

                <div className="p-4 bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-200 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Active Tenants</span>
                    <p className="text-2xl font-black text-blue-900 mt-1">{occupiedUnits}</p>
                    <span className="text-[10px] text-blue-600/80 font-medium">
                        Across {totalUnits} Total Units
                    </span>
                </div>

                <div className="p-4 bg-gradient-to-br from-purple-50 to-white rounded-2xl border border-purple-200 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">Active Rules</span>
                    <p className="text-2xl font-black text-purple-900 mt-1">{data?.requirements?.length || 0}</p>
                    <span className="text-[10px] text-purple-600/80 font-medium">
                        Enforced Requirements
                    </span>
                </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
                <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-gray-400" />
                    <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Filter:</span>
                    <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
                        <button
                            onClick={() => setStatusFilter('all')}
                            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${statusFilter === 'all' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            All ({occupiedUnits})
                        </button>
                        <button
                            onClick={() => setStatusFilter('compliant')}
                            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${statusFilter === 'compliant' ? 'bg-white text-emerald-700 shadow-xs' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Compliant ({compliantTenants})
                        </button>
                        <button
                            onClick={() => setStatusFilter('non_compliant')}
                            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${statusFilter === 'non_compliant' ? 'bg-white text-amber-700 shadow-xs' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Action Needed ({nonCompliantTenants})
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={loadPropertyCompliance}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-xl border border-gray-200 transition-colors"
                        title="Refresh Data"
                    >
                        <RefreshCw className="h-4 w-4" />
                    </button>
                    {nonCompliantTenants > 0 && (
                        <button
                            onClick={() => setIsBulkRequestModalOpen(true)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-primary-gradient rounded-xl shadow-md hover:brightness-110 transition-all"
                        >
                            <Send className="h-3.5 w-3.5" /> Request All Missing ({nonCompliantTenants})
                        </button>
                    )}
                </div>
            </div>

            {/* Drilldown Hierarchy: Building -> Floor -> Unit -> Tenant */}
            <div className="space-y-4">
                {buildings.map(bldg => {
                    const isBldgExpanded = expandedBuildings[bldg.id] !== false;
                    return (
                        <div key={bldg.id} className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                            {/* Building Header */}
                            <div
                                onClick={() => toggleBuilding(bldg.id)}
                                className="p-4 bg-gray-50/80 hover:bg-gray-100/60 cursor-pointer flex items-center justify-between transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    {isBldgExpanded ? (
                                        <ChevronDown className="h-5 w-5 text-gray-400" />
                                    ) : (
                                        <ChevronRight className="h-5 w-5 text-gray-400" />
                                    )}
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                                            {bldg.name || 'Building'}
                                            <span className="text-xs font-normal text-gray-500">
                                                ({bldg.totalUnits || 0} Units • {bldg.occupiedUnits || 0} Occupied)
                                            </span>
                                        </h3>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="text-right">
                                        <span className="text-xs font-bold text-gray-700">
                                            {bldg.occupiedUnits > 0
                                                ? Math.round(((bldg.compliantTenants || 0) / bldg.occupiedUnits) * 100)
                                                : 100}% Compliant
                                        </span>
                                    </div>
                                    <div className="w-16 bg-gray-200 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="bg-emerald-500 h-full rounded-full"
                                            style={{
                                                width: `${bldg.occupiedUnits > 0 ? Math.round(((bldg.compliantTenants || 0) / bldg.occupiedUnits) * 100) : 100}%`
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Floors List */}
                            {isBldgExpanded && (
                                <div className="p-4 space-y-4">
                                    {bldg.floors?.map(floor => {
                                        const floorKey = `${bldg.id}_${floor.floorName}`;
                                        const isFloorExpanded = expandedFloors[floorKey] !== false;

                                        // Filter units by status filter
                                        const filteredUnits = floor.units.filter(u => {
                                            if (statusFilter === 'all') return true;
                                            if (statusFilter === 'compliant') return u.tenantCompliance && u.tenantCompliance.compliant;
                                            if (statusFilter === 'non_compliant') return u.tenantCompliance && !u.tenantCompliance.compliant;
                                            return true;
                                        });

                                        if (filteredUnits.length === 0 && statusFilter !== 'all') return null;

                                        return (
                                            <div key={floorKey} className="border border-gray-100 rounded-xl overflow-hidden">
                                                <div
                                                    onClick={() => toggleFloor(floorKey)}
                                                    className="px-4 py-2.5 bg-gray-50 flex items-center justify-between cursor-pointer text-xs font-bold text-gray-700"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        {isFloorExpanded ? (
                                                            <ChevronDown className="h-4 w-4 text-gray-400" />
                                                        ) : (
                                                            <ChevronRight className="h-4 w-4 text-gray-400" />
                                                        )}
                                                        <span>{floor.floorName}</span>
                                                        <span className="text-gray-400 font-normal">({filteredUnits.length} Units)</span>
                                                    </div>
                                                </div>

                                                {isFloorExpanded && (
                                                    <div className="divide-y divide-gray-100 bg-white">
                                                        {filteredUnits.map(({ unit, tenantCompliance }) => (
                                                            <div
                                                                key={unit.id}
                                                                className="p-3 hover:bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-12 h-9 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-gray-800">
                                                                        #{unit.unit_number}
                                                                    </div>
                                                                    <div>
                                                                        {tenantCompliance ? (
                                                                            <div className="flex items-center gap-2">
                                                                                <span className="font-bold text-gray-900">
                                                                                    {tenantCompliance.tenant.name}
                                                                                </span>
                                                                                <span
                                                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                                                                        tenantCompliance.compliant
                                                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                                                            : 'bg-amber-50 text-amber-700 border-amber-200'
                                                                                    }`}
                                                                                >
                                                                                    {tenantCompliance.compliant ? 'Compliant' : 'Missing Documents'}
                                                                                </span>
                                                                            </div>
                                                                        ) : (
                                                                            <span className="text-gray-400 italic">Vacant Unit</span>
                                                                        )}
                                                                        {tenantCompliance?.statusDetails && (
                                                                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                                                                                {tenantCompliance.statusDetails.map((detail, dIdx) => {
                                                                                    const cfg = DOCUMENT_STATUS_CONFIG[detail.status] || DOCUMENT_STATUS_CONFIG.missing;
                                                                                    return (
                                                                                        <span
                                                                                            key={dIdx}
                                                                                            className={`text-[10px] px-2 py-0.5 rounded-md font-medium ${cfg.badgeClass}`}
                                                                                        >
                                                                                            {detail.requirement}: {cfg.label}
                                                                                        </span>
                                                                                    );
                                                                                })}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>

                                                                {tenantCompliance && (
                                                                    <button
                                                                        onClick={() => setSelectedTenantForModal(tenantCompliance.tenant)}
                                                                        className="px-3 py-1.5 text-xs font-bold text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-xl transition-colors self-end sm:self-center"
                                                                    >
                                                                        View Profile
                                                                    </button>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Tenant Compliance Profile Modal */}
            {selectedTenantForModal && (
                <TenantComplianceModal
                    tenant={selectedTenantForModal}
                    isOpen={!!selectedTenantForModal}
                    onClose={() => setSelectedTenantForModal(null)}
                    onRefreshParent={loadPropertyCompliance}
                />
            )}

            {/* Bulk Request Modal */}
            {isBulkRequestModalOpen && (
                <DocumentRequestModal
                    isOpen={isBulkRequestModalOpen}
                    onClose={() => setIsBulkRequestModalOpen(false)}
                    properties={[property]}
                    initialPropertyId={property.id}
                    isBulk={true}
                    nonCompliantTenants={allNonCompliantTenants}
                    onSubmit={async (bulkPayload) => {
                        await documentsService.createBulkRequests(bulkPayload);
                        loadPropertyCompliance();
                    }}
                />
            )}
        </div>
    );
};

export default PropertyComplianceTab;
