import React, { useState, useEffect, useMemo } from 'react';
import {
    Building2, Grid, Search, ArrowLeft, RefreshCw, Car, Archive, Sparkles, Package, DollarSign, Edit3
} from 'lucide-react';
import PackagesView from '../Packages/PackagesView';
import Button from '../Common/Button';
import { unitsService } from '../../backend/services/units';
import UnitDetailModal from './UnitDetailModal';
import UnitStackingGrid from './UnitStackingGrid';
import LeaseForm from '../Leases/LeaseForm';
import AnnouncementForm from '../Announcements/AnnouncementForm';
import ParkingView from '../Parking/ParkingView';
import StorageView from '../Storage/StorageView';
import AmenitiesView from '../Amenities/AmenitiesView';
import InspectionsView from '../Inspections/InspectionsView';
import FinancialsDashboard from '../Financials/FinancialsDashboard';
import ListingsView from '../Listings/ListingsView';
import Modal from '../Common/Modal';
import WorkOrderDashboard from '../Maintenance/WorkOrderDashboard';
import FacilitiesView from '../Facilities/FacilitiesView';
import LeasingView from '../Leasing/LeasingView';
import PropertyComplianceTab from './PropertyComplianceTab';
import MultiUnitEditModal from './MultiUnitEditModal';
import { propertiesService } from '../../backend/services/properties';
import { Layers, Megaphone, ClipboardList, Wrench, KeyRound, ShieldCheck, ChevronDown } from 'lucide-react';

const MODULE_GROUPS = [
    {
        category: 'Units & Layout',
        items: [
            { key: 'grid', label: 'Stacking Grid', icon: Grid },
            { key: 'list', label: 'List View', icon: Building2 },
        ]
    },
    {
        category: 'Leasing & Marketing',
        items: [
            { key: 'leasing', label: 'Leasing', icon: KeyRound },
            { key: 'listings', label: 'Listings', icon: Megaphone },
        ]
    },
    {
        category: 'Operations & Maintenance',
        items: [
            { key: 'facilities', label: 'Facilities', icon: Layers },
            { key: 'maintenance', label: 'Maintenance', icon: Wrench },
            { key: 'packages', label: 'Packages', icon: Package },
            { key: 'inspections', label: 'Inspections', icon: ClipboardList },
        ]
    },
    {
        category: 'Management & Records',
        items: [
            { key: 'financials', label: 'Financials', icon: DollarSign },
            { key: 'compliance', label: 'Compliance', icon: ShieldCheck },
        ]
    }
];

const MODULES_LIST = MODULE_GROUPS.flatMap(g => g.items);

const STATUS_PILLS = {
    all: { label: 'All Units' },
    occupied: { label: 'Occupied' },
    vacant: { label: 'Vacant' },
    notice_given: { label: 'Notice Given' },
    maintenance: { label: 'Maintenance' },
    renovation: { label: 'Renovation' },
    reserved: { label: 'Reserved' },
    inactive: { label: 'Inactive' }
};

const MultiUnitPropertyView = ({ property, onBack, onEditProperty }) => {
    const [currentProperty, setCurrentProperty] = useState(property || {});
    const [overviewData, setOverviewData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filter State
    const [selectedBuildingId, setSelectedBuildingId] = useState('all');
    const [selectedFloor, setSelectedFloor] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Tab State
    const [activeTab, setActiveTab] = useState('grid');
    const [isMobileModulesOpen, setIsMobileModulesOpen] = useState(false);

    // Selected Unit for Detail View Modal
    const [selectedUnit, setSelectedUnit] = useState(null);
    const [isUnitModalOpen, setIsUnitModalOpen] = useState(false);

    // Lease creation from grid
    const [leaseUnit, setLeaseUnit] = useState(null);
    const [isLeaseFormOpen, setIsLeaseFormOpen] = useState(false);

    // Announcement creation
    const [isAnnouncementOpen, setIsAnnouncementOpen] = useState(false);

    // Multi-Unit Edit Modal
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const loadPropertyData = async (isRefresh = false) => {
        if (!property?.id) return;
        if (!isRefresh) setLoading(true);
        setError(null);
        try {
            const [overview, fullProp] = await Promise.all([
                unitsService.getUnitOverview(property.id),
                propertiesService.getProperty(property.id).catch(() => null)
            ]);
            setOverviewData(overview);
            if (fullProp) setCurrentProperty(fullProp);
        } catch (err) {
            console.error('Error loading unit overview:', err);
            setError(err.message || 'Failed to load building overview');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (property) setCurrentProperty(property);
        loadPropertyData();
    }, [property?.id]);

    const handleUnitClick = (unit) => {
        setSelectedUnit(unit);
        setIsUnitModalOpen(true);
    };

    const handleLeaseUnit = (unit) => {
        // Open lease form pre-filled with this unit
        setLeaseUnit(unit);
        setIsLeaseFormOpen(true);
    };

    const handleViewLease = (unit) => {
        // Navigate to Leases tab externally or open detail — for now open unit detail
        setSelectedUnit(unit);
        setIsUnitModalOpen(true);
    };

    const handleUnitUpdated = () => {
        loadPropertyData();
    };

    const handleUnitDeleted = () => {
        setIsUnitModalOpen(false);
        loadPropertyData();
    };

    const stats = overviewData?.summary || { totalUnits: 0, occupied: 0, vacant: 0, noticeGiven: 0, maintenance: 0, occupancyRate: 0 };
    const buildings = overviewData?.buildings || [];

    // Filter buildings and units based on selected filters
    const filteredBuildings = useMemo(() => {
        if (!buildings.length) return [];

        const q = searchQuery.toLowerCase().trim();

        return buildings
            .filter(b => selectedBuildingId === 'all' || b.id === selectedBuildingId)
            .map(b => {
                const filteredFloors = b.floors
                    .filter(f => selectedFloor === 'all' || String(f.floor_number) === String(selectedFloor))
                    .map(f => {
                        const filteredUnits = f.units.filter(u => {
                            if (statusFilter !== 'all' && u.status !== statusFilter) return false;
                            if (q) {
                                const numMatch = u.unit_number?.toLowerCase().includes(q);
                                const tenantMatch = u.tenant_name?.toLowerCase().includes(q);
                                return numMatch || tenantMatch;
                            }
                            return true;
                        });
                        return { ...f, units: filteredUnits };
                    })
                    // In grid view, we show empty floors if there is no search/filter. 
                    // If searching/filtering, we hide empty floors.
                    .filter(f => (q || statusFilter !== 'all') ? f.units.length > 0 : true);

                return { ...b, floors: filteredFloors };
            })
            .filter(b => b.floors.length > 0);
    }, [buildings, selectedBuildingId, selectedFloor, statusFilter, searchQuery]);


    return (
        <div className="space-y-6">
            {/* Top Navigation & Breadcrumbs */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-white p-3.5 sm:p-6 rounded-2xl shadow-xs border border-gray-200">
                <div className="flex items-center gap-2.5 sm:gap-3">
                    {onBack && (
                        <button
                            type="button"
                            onClick={onBack}
                            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-xl transition-colors text-gray-500 hover:text-gray-900 shrink-0"
                            title="Back"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                    )}
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h2 className="text-lg sm:text-xl font-bold text-gray-900 truncate">{currentProperty.title || property.title}</h2>
                            <span className="text-[10px] font-bold px-2 py-0.5 bg-primary-50 text-primary-700 border border-primary-200 rounded-full uppercase tracking-wider shrink-0">
                                Complex Overview
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5 truncate">{currentProperty.street_address || currentProperty.address || property.street_address || property.address}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Button variant="outline" size="sm" onClick={() => setIsAnnouncementOpen(true)} className="flex-1 sm:flex-initial text-xs">
                        <Megaphone className="h-3.5 w-3.5 sm:mr-1.5" />
                        <span className="hidden xs:inline">Announce</span>
                    </Button>
                    <Button variant="outline" size="sm" onClick={loadPropertyData} className="px-2.5 sm:px-3 text-xs" title="Refresh">
                        <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                        <span className="hidden sm:inline ml-1.5">Refresh</span>
                    </Button>
                    <Button size="sm" onClick={() => setIsEditModalOpen(true)} className="flex-1 sm:flex-initial text-xs">
                        <Edit3 className="h-3.5 w-3.5 mr-1" />
                        Edit Complex
                    </Button>
                </div>
            </div>

            {/* KPI Summary Cards - Swipeable carousel on mobile, 6-col grid on desktop */}
            <div className="flex overflow-x-auto pb-2 gap-2.5 no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 lg:grid-cols-6 sm:gap-3">
                <div className="min-w-[130px] sm:min-w-0 shrink-0 sm:shrink p-3 sm:p-3.5 bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Units</span>
                    <p className="text-lg sm:text-xl font-black text-gray-900 mt-0.5 sm:mt-1">{stats.totalUnits}</p>
                    <span className="text-[10px] text-gray-500">{stats.occupancyRate}% Occupied</span>
                </div>
                <div className="min-w-[130px] sm:min-w-0 shrink-0 sm:shrink p-3 sm:p-3.5 bg-gradient-to-br from-blue-50/50 to-white rounded-2xl border border-blue-100 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">Occupied</span>
                    <p className="text-lg sm:text-xl font-black text-blue-900 mt-0.5 sm:mt-1">{stats.occupied}</p>
                    <span className="text-[10px] text-blue-500">Active leases</span>
                </div>
                <div className="min-w-[130px] sm:min-w-0 shrink-0 sm:shrink p-3 sm:p-3.5 bg-gradient-to-br from-emerald-50/50 to-white rounded-2xl border border-emerald-100 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Vacant</span>
                    <p className="text-lg sm:text-xl font-black text-emerald-900 mt-0.5 sm:mt-1">{stats.vacant}</p>
                    <span className="text-[10px] text-emerald-500">Ready to rent</span>
                </div>
                <div className="min-w-[130px] sm:min-w-0 shrink-0 sm:shrink p-3 sm:p-3.5 bg-gradient-to-br from-amber-50/50 to-white rounded-2xl border border-amber-100 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600">Notice Given</span>
                    <p className="text-lg sm:text-xl font-black text-amber-900 mt-0.5 sm:mt-1">{stats.noticeGiven}</p>
                    <span className="text-[10px] text-amber-500">Upcoming moves</span>
                </div>
                <div className="min-w-[130px] sm:min-w-0 shrink-0 sm:shrink p-3 sm:p-3.5 bg-gradient-to-br from-red-50/50 to-white rounded-2xl border border-red-100 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">Maintenance</span>
                    <p className="text-lg sm:text-xl font-black text-red-900 mt-0.5 sm:mt-1">{stats.maintenance}</p>
                    <span className="text-[10px] text-red-500">Active tickets</span>
                </div>
                <div className="min-w-[130px] sm:min-w-0 shrink-0 sm:shrink p-3 sm:p-3.5 bg-gradient-to-br from-purple-50/50 to-white rounded-2xl border border-purple-100 shadow-2xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">Inactive</span>
                    <p className="text-lg sm:text-xl font-black text-purple-900 mt-0.5 sm:mt-1">{stats.inactive || 0}</p>
                    <span className="text-[10px] text-purple-500">Offline units</span>
                </div>
            </div>

            {/* Filters & Tabs Section */}
            <div className="space-y-3 bg-white p-3 sm:p-4 rounded-2xl border border-gray-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search unit #, tenant..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500"
                        />
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        {/* Status Filter */}
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="flex-1 sm:flex-initial py-1.5 px-3 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500 font-medium text-gray-700"
                        >
                            {Object.entries(STATUS_PILLS).map(([key, cfg]) => (
                                <option key={key} value={key}>{cfg.label}</option>
                            ))}
                        </select>

                        {/* Building Filter */}
                        {buildings.length > 1 && (
                            <select
                                value={selectedBuildingId}
                                onChange={(e) => setSelectedBuildingId(e.target.value)}
                                className="flex-1 sm:flex-initial py-1.5 px-3 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500 font-medium text-gray-700"
                            >
                                <option value="all">All Buildings</option>
                                {buildings.map(b => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                        )}
                    </div>
                </div>

                {/* Desktop Tabs Rail */}
                <div className="hidden sm:flex items-center gap-1 bg-gray-100/80 p-1 rounded-xl overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap">
                    <button
                        onClick={() => setActiveTab('grid')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${activeTab === 'grid' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        Stacking Grid
                    </button>
                    <button
                        onClick={() => setActiveTab('list')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${activeTab === 'list' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        List View
                    </button>
                    <button
                        onClick={() => setActiveTab('leasing')}
                        className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${activeTab === 'leasing' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <KeyRound className="h-3 w-3" /> Leasing
                    </button>
                    <button
                        onClick={() => setActiveTab('facilities')}
                        className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${activeTab === 'facilities' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <Layers className="h-3 w-3" /> Facilities
                    </button>
                    <button
                        onClick={() => setActiveTab('listings')}
                        className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${activeTab === 'listings' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <Megaphone className="h-3 w-3" /> Listings
                    </button>
                    <button
                        onClick={() => setActiveTab('maintenance')}
                        className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${activeTab === 'maintenance' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <Wrench className="h-3 w-3" /> Maintenance
                    </button>
                    <button
                        onClick={() => setActiveTab('packages')}
                        className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${activeTab === 'packages' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <Package className="h-3 w-3" /> Packages
                    </button>
                    <button
                        onClick={() => setActiveTab('inspections')}
                        className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${activeTab === 'inspections' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <ClipboardList className="h-3 w-3" /> Inspections
                    </button>
                    <button
                        onClick={() => setActiveTab('financials')}
                        className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${activeTab === 'financials' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <DollarSign className="h-3 w-3" /> Financials
                    </button>
                    <button
                        onClick={() => setActiveTab('compliance')}
                        className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 ${activeTab === 'compliance' ? 'bg-white shadow-xs text-gray-900 font-bold' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <ShieldCheck className="h-3 w-3" /> Compliance
                    </button>
                </div>

                {/* Mobile Module Navigation & Launcher */}
                <div className="sm:hidden space-y-2">
                    {/* Active module banner + Toggle drawer */}
                    <div className="flex items-center justify-between p-2.5 bg-gray-50 border border-gray-200 rounded-xl">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Module:</span>
                            <span className="text-xs font-bold text-gray-900 truncate">
                                {MODULES_LIST.find(m => m.key === activeTab)?.label || 'Overview'}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsMobileModulesOpen(p => !p)}
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-primary-700 bg-primary-50 hover:bg-primary-100 border border-primary-200 rounded-lg transition-colors"
                        >
                            <span>{isMobileModulesOpen ? 'Close' : 'All Modules (10)'}</span>
                            <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isMobileModulesOpen ? 'rotate-180' : ''}`} />
                        </button>
                    </div>

                    {/* Expandable Module Drawer on Mobile */}
                    {isMobileModulesOpen && (
                        <div className="p-3 bg-white rounded-xl border border-primary-200 shadow-sm space-y-3">
                            {MODULE_GROUPS.map((group) => (
                                <div key={group.category} className="space-y-1.5">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-1">
                                        {group.category}
                                    </div>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {group.items.map((mod) => {
                                            const Icon = mod.icon;
                                            const isActive = activeTab === mod.key;
                                            return (
                                                <button
                                                    key={mod.key}
                                                    onClick={() => {
                                                        setActiveTab(mod.key);
                                                        setIsMobileModulesOpen(false);
                                                    }}
                                                    className={`flex items-center gap-2 p-2 rounded-lg text-left transition-all text-xs ${
                                                        isActive
                                                            ? 'bg-primary-600 text-white font-bold shadow-xs'
                                                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100 font-medium border border-gray-100'
                                                    }`}
                                                >
                                                    <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                                                    <span className="truncate">{mod.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Quick Swipe Rail on Mobile */}
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 whitespace-nowrap">
                        {MODULES_LIST.map((mod) => {
                            const Icon = mod.icon;
                            const isActive = activeTab === mod.key;
                            return (
                                <button
                                    key={mod.key}
                                    onClick={() => setActiveTab(mod.key)}
                                    className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg shrink-0 transition-all ${
                                        isActive
                                            ? 'bg-primary-600 text-white shadow-xs font-bold'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                                >
                                    <Icon className="h-3 w-3" />
                                    <span>{mod.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Content Area */}
            {loading ? (
                <div className="py-20 text-center">
                    <RefreshCw className="h-8 w-8 animate-spin text-primary-500 mx-auto mb-4" />
                    <p className="text-gray-500">Loading data...</p>
                </div>
            ) : error ? (
                <div className="py-20 text-center bg-red-50 rounded-2xl border border-red-200">
                    <p className="text-red-600 font-medium">{error}</p>
                </div>
            ) : activeTab === 'compliance' ? (
                <PropertyComplianceTab property={property} />
            ) : activeTab === 'leasing' ? (
                <LeasingView property={property} onRefresh={() => loadPropertyData(true)} />
            ) : activeTab === 'facilities' ? (
                <FacilitiesView property={property} />
            ) : activeTab === 'listings' ? (
                <ListingsView property={property} />
            ) : activeTab === 'packages' ? (
                <PackagesView
                    property={property}
                    units={buildings.flatMap(b => b.floors?.flatMap(f => f.units || []) || [])}
                    tenants={overviewData?.tenants || []}
                />
            ) : activeTab === 'inspections' ? (
                <InspectionsView property={property} />
            ) : activeTab === 'maintenance' ? (
                <WorkOrderDashboard property={property} />
            ) : activeTab === 'financials' ? (
                <FinancialsDashboard property={property} />
            ) : filteredBuildings.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-2xl border border-gray-200">
                    <Grid className="h-10 w-10 mx-auto text-gray-300 mb-2" />
                    <p className="font-bold text-sm text-gray-800">No units match your filter</p>
                    <p className="text-xs text-gray-500 mt-0.5">Try resetting search query or status filter.</p>
                </div>
            ) : (
                <div className="space-y-6 sm:space-y-8">
                    {filteredBuildings.map(bldg => (
                        <div key={bldg.id} className="bg-white p-3.5 sm:p-6 rounded-2xl border border-gray-200 shadow-sm">
                            <div className="flex items-center gap-2 mb-4 sm:mb-6">
                                <Building2 className="h-4 sm:h-5 w-4 sm:w-5 text-gray-400" />
                                <h3 className="font-bold text-base sm:text-lg text-gray-900">{bldg.name}</h3>
                            </div>

                            {activeTab === 'grid' ? (
                                <UnitStackingGrid
                                    building={bldg}
                                    onUnitClick={handleUnitClick}
                                    onLease={handleLeaseUnit}
                                    onViewLease={handleViewLease}
                                />
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3">
                                    {bldg.floors.flatMap(f => f.units).map(unit => (
                                        <div
                                            key={unit.id}
                                            onClick={() => handleUnitClick(unit)}
                                            className="bg-white p-3.5 rounded-2xl border border-gray-200/90 shadow-2xs hover:shadow-md hover:border-primary-400 transition-all cursor-pointer space-y-2 group"
                                        >
                                            <div className="flex items-start justify-between">
                                                <span className="text-base font-black text-gray-900 group-hover:text-primary-600 transition-colors">
                                                    #{unit.unit_number}
                                                </span>
                                                <span className="text-[9px] font-bold px-1.5 py-0.2 border rounded-md uppercase tracking-wider bg-gray-50 text-gray-700">
                                                    {unit.status || 'Vacant'}
                                                </span>
                                            </div>
                                            {unit.tenant_name && (
                                                <div className="text-xs text-gray-500 truncate">{unit.tenant_name}</div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Unit Detail Modal */}
            {isUnitModalOpen && selectedUnit && (
                <UnitDetailModal
                    unit={selectedUnit}
                    isOpen={isUnitModalOpen}
                    onClose={() => {
                        setIsUnitModalOpen(false);
                        setSelectedUnit(null);
                    }}
                    onUnitUpdated={handleUnitUpdated}
                    onUnitDeleted={handleUnitDeleted}
                />
            )}

            {/* Lease Form Modal — opened when manager clicks "Lease" on a vacant unit */}
            {isLeaseFormOpen && leaseUnit && (
                <Modal
                    isOpen={isLeaseFormOpen}
                    onClose={() => { setIsLeaseFormOpen(false); setLeaseUnit(null); }}
                    title={`Create Lease — Unit ${leaseUnit.unit_number}`}
                    size="xl"
                >
                    <LeaseForm
                        properties={[property]}
                        tenants={[]}
                        lease={{
                            property_id: property.id,
                            unit_id: leaseUnit.id,
                            monthly_rent: leaseUnit.market_rent || ''
                        }}
                        onSave={async (leaseData) => {
                            const { leasesService } = await import('../../backend/services/leases');
                            await leasesService.createLease({ leaseData, userId: null });
                            setIsLeaseFormOpen(false);
                            setLeaseUnit(null);
                            loadPropertyData();
                        }}
                        onCancel={() => { setIsLeaseFormOpen(false); setLeaseUnit(null); }}
                    />
                </Modal>
            )}

            {/* Announcement Form Modal */}
            {isAnnouncementOpen && (
                <Modal
                    isOpen={isAnnouncementOpen}
                    onClose={() => setIsAnnouncementOpen(false)}
                    title="Create Property Announcement"
                    size="xl"
                >
                    <AnnouncementForm
                        initialData={{
                            audience_type: 'property',
                            audience_targets: { propertyId: property.id }
                        }}
                        onSave={() => setIsAnnouncementOpen(false)}
                        onCancel={() => setIsAnnouncementOpen(false)}
                    />
                </Modal>
            )}

            {/* Multi-Unit Complex Edit Modal */}
            <MultiUnitEditModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    loadPropertyData();
                }}
                property={currentProperty || property}
                onSaved={(updated) => {
                    setIsEditModalOpen(false);
                    if (updated) setCurrentProperty(updated);
                    loadPropertyData();
                }}
            />
        </div>
    );
};

export default MultiUnitPropertyView;
