import React, { useState, useEffect } from 'react';
import { 
    Search, Filter, Layers, Car, Archive, Zap, 
    CheckCircle2, XCircle, RefreshCw, AlertCircle, ArrowUpDown, User, Home
} from 'lucide-react';
import { facilitiesService } from '../../backend/services/facilities';
import { parkingService } from '../../backend/services/parking';
import { storageService } from '../../backend/services/storage';
import Button from '../Common/Button';
import Modal from '../Common/Modal';

const AssignmentsDirectory = ({ property }) => {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [confirmRelease, setConfirmRelease] = useState(null);

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('active'); // 'active' | 'released' | 'all'
    const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'parking' | 'storage'

    const loadAssignments = async () => {
        if (!property?.id) return;
        setLoading(true);
        setError(null);
        try {
            const data = await facilitiesService.fetchAssignments({
                propertyId: property.id,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                resourceType: typeFilter !== 'all' ? typeFilter : undefined
            });
            setAssignments(data.assignments || []);
        } catch (err) {
            console.error('Failed to load assignments:', err);
            setError(err.message || 'Failed to load assignments directory');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAssignments();
    }, [property?.id, statusFilter, typeFilter]);

    const handleRelease = async () => {
        if (!confirmRelease) return;
        
        try {
            if (confirmRelease.resource_type.includes('Parking') || confirmRelease.resource_type.includes('EV')) {
                await parkingService.releaseSpace(confirmRelease.resource_id);
            } else {
                await storageService.releaseLocker(confirmRelease.resource_id);
            }
            setConfirmRelease(null);
            loadAssignments();
        } catch (err) {
            alert(err.message || 'Failed to release resource');
        }
    };

    const filtered = assignments.filter(item => {
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            const idMatch = item.identifier?.toLowerCase().includes(q);
            const unitMatch = item.unit?.unit_number?.toLowerCase().includes(q);
            const tenantMatch = item.tenant?.name?.toLowerCase().includes(q) || item.tenant?.email?.toLowerCase().includes(q);
            const typeMatch = item.resource_type?.toLowerCase().includes(q);
            return idMatch || unitMatch || tenantMatch || typeMatch;
        }
        return true;
    });

    return (
        <div className="space-y-4">
            {/* Filter and Search Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
                <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search resource ID, unit #, or tenant name..."
                        className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-900"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Status Toggle */}
                    <div className="flex items-center p-1 bg-gray-100 rounded-xl border border-gray-200 text-xs font-bold">
                        <button
                            onClick={() => setStatusFilter('active')}
                            className={`px-3 py-1 rounded-lg transition-all ${statusFilter === 'active' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            Active
                        </button>
                        <button
                            onClick={() => setStatusFilter('released')}
                            className={`px-3 py-1 rounded-lg transition-all ${statusFilter === 'released' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            History / Released
                        </button>
                        <button
                            onClick={() => setStatusFilter('all')}
                            className={`px-3 py-1 rounded-lg transition-all ${statusFilter === 'all' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            All
                        </button>
                    </div>

                    {/* Type Filter */}
                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-gray-700 font-medium"
                    >
                        <option value="all">All Resource Types</option>
                        <option value="parking">Parking & EV</option>
                        <option value="storage">Storage Lockers</option>
                    </select>

                    <Button variant="secondary" size="sm" icon={RefreshCw} onClick={loadAssignments} disabled={loading}>
                        Refresh
                    </Button>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Assignments Table */}
            {loading ? (
                <div className="p-16 text-center text-gray-400 font-medium bg-white rounded-2xl border border-gray-100">
                    Loading central assignments directory...
                </div>
            ) : filtered.length === 0 ? (
                <div className="p-16 text-center bg-white rounded-2xl border border-gray-200 space-y-2">
                    <Layers className="w-12 h-12 text-gray-300 mx-auto" />
                    <h3 className="text-sm font-bold text-gray-900">No resource assignments found</h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto">
                        {searchQuery || statusFilter !== 'active' 
                            ? 'No matches for your current search or filter criteria.'
                            : 'No resident resources have been assigned yet.'}
                    </p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="bg-gray-50/80 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider text-[10px]">
                                    <th className="py-3 px-4">Resource ID</th>
                                    <th className="py-3 px-4">Type & Location</th>
                                    <th className="py-3 px-4">Assigned Unit</th>
                                    <th className="py-3 px-4">Resident / Tenant</th>
                                    <th className="py-3 px-4">Monthly Fee</th>
                                    <th className="py-3 px-4">Assigned Date</th>
                                    <th className="py-3 px-4">Status</th>
                                    <th className="py-3 px-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-gray-700">
                                {filtered.map((item) => {
                                    const isEV = item.sub_type === 'ev' || item.resource_type.includes('EV');
                                    const isParking = item.resource_type.includes('Parking') || isEV;

                                    return (
                                        <tr key={item.id} className="hover:bg-gray-50/70 transition-colors">
                                            {/* Resource Identifier */}
                                            <td className="py-3.5 px-4 font-mono font-bold text-gray-900">
                                                <div className="flex items-center gap-2">
                                                    <div className={`p-1.5 rounded-lg ${
                                                        isEV ? 'bg-emerald-50 text-emerald-600' : isParking ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'
                                                    }`}>
                                                        {isEV ? <Zap className="w-3.5 h-3.5" /> : isParking ? <Car className="w-3.5 h-3.5" /> : <Archive className="w-3.5 h-3.5" />}
                                                    </div>
                                                    <span>{item.identifier}</span>
                                                </div>
                                            </td>

                                            {/* Type & Location */}
                                            <td className="py-3.5 px-4">
                                                <div className="font-semibold text-gray-900 capitalize">{item.resource_type}</div>
                                                <div className="text-[11px] text-gray-400">{item.location}</div>
                                            </td>

                                            {/* Unit */}
                                            <td className="py-3.5 px-4 font-semibold text-gray-900">
                                                {item.unit ? (
                                                    <div className="flex items-center gap-1">
                                                        <Home className="w-3 h-3 text-gray-400" />
                                                        <span>Unit {item.unit.unit_number}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 italic">No Unit</span>
                                                )}
                                            </td>

                                            {/* Tenant */}
                                            <td className="py-3.5 px-4">
                                                {item.tenant ? (
                                                    <div>
                                                        <div className="font-bold text-gray-900">{item.tenant.name}</div>
                                                        <div className="text-[11px] text-gray-400 truncate max-w-[150px]">{item.tenant.email}</div>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 italic">Unlinked</span>
                                                )}
                                            </td>

                                            {/* Monthly Fee */}
                                            <td className="py-3.5 px-4 font-bold text-gray-900">
                                                {item.monthly_fee ? `$${parseFloat(item.monthly_fee).toFixed(2)}/mo` : 'Included in Rent'}
                                            </td>

                                            {/* Assigned Date */}
                                            <td className="py-3.5 px-4 text-gray-500">
                                                {item.assigned_at ? new Date(item.assigned_at).toLocaleDateString() : 'N/A'}
                                            </td>

                                            {/* Status */}
                                            <td className="py-3.5 px-4">
                                                {item.is_active ? (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                        <CheckCircle2 className="w-3 h-3" /> Active
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                                                        <XCircle className="w-3 h-3" /> Released
                                                    </span>
                                                )}
                                            </td>

                                            {/* Actions */}
                                            <td className="py-3.5 px-4 text-right">
                                                {item.is_active && (
                                                    <Button 
                                                        variant="outline" 
                                                        size="xs" 
                                                        className="text-red-600 hover:text-red-700 hover:border-red-600"
                                                        onClick={() => setConfirmRelease(item)}
                                                    >
                                                        Release
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <Modal
                isOpen={!!confirmRelease}
                onClose={() => setConfirmRelease(null)}
                title="Confirm Release"
                maxWidth="max-w-md"
                footer={
                    <div className="flex justify-end gap-3 w-full">
                        <Button variant="secondary" onClick={() => setConfirmRelease(null)}>
                            Cancel
                        </Button>
                        <Button variant="danger" onClick={handleRelease}>
                            Release Resource
                        </Button>
                    </div>
                }
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-600">
                        Are you sure you want to release <strong>{confirmRelease?.resource_type} ({confirmRelease?.identifier})</strong> from Unit <strong>{confirmRelease?.unit?.unit_number || 'N/A'}</strong>?
                    </p>
                    <p className="text-sm text-gray-500">
                        This action will mark the resource as available and end the current assignment.
                    </p>
                </div>
            </Modal>
        </div>
    );
};

export default AssignmentsDirectory;
