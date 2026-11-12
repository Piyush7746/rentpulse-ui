import React, { useState, useMemo } from 'react';
import { Layers, ChevronDown, ChevronRight, Grid, LayoutGrid, SlidersHorizontal, Sparkles } from 'lucide-react';
import UnitGridCard from './UnitGridCard';

const formatFloorLabel = (floorNumber) => {
    if (!floorNumber) return 'Floor 1';
    const trimmed = String(floorNumber).trim();
    return /^\d+$/.test(trimmed) ? `Floor ${trimmed}` : trimmed;
};

const UnitStackingGrid = ({ building, onUnitClick, onLease, onViewLease }) => {
    // Mobile View Preferences
    const [mobileFloorFilter, setMobileFloorFilter] = useState('all');
    const [mobileViewStyle, setMobileViewStyle] = useState('cards'); // 'cards' | 'matrix'
    const [collapsedFloors, setCollapsedFloors] = useState({});

    const floors = building?.floors || [];

    // Toggle collapse state for a floor in mobile card view
    const toggleFloorCollapse = (floorKey) => {
        setCollapsedFloors(prev => ({
            ...prev,
            [floorKey]: !prev[floorKey]
        }));
    };

    // Filter floors for mobile filter pill selection
    const mobileDisplayFloors = useMemo(() => {
        if (mobileFloorFilter === 'all') return floors;
        return floors.filter(f => String(f.id || f.floor_number) === String(mobileFloorFilter));
    }, [floors, mobileFloorFilter]);

    if (!building || floors.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                <p className="text-gray-500 font-medium text-sm">No units or floors configured for this building.</p>
            </div>
        );
    }

    return (
        <div className="w-full">
            {/* ─── MOBILE VIEW (< 768px) ───────────────────────────────────────── */}
            <div className="md:hidden space-y-4">
                {/* Mobile Floor Quick-Filter Pills & View Mode Switcher */}
                <div className="flex items-center justify-between gap-2 pb-1">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                        <button
                            type="button"
                            onClick={() => setMobileFloorFilter('all')}
                            className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                                mobileFloorFilter === 'all'
                                    ? 'bg-primary-600 text-white shadow-xs'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            All ({floors.reduce((acc, f) => acc + (f.units?.length || 0), 0)})
                        </button>
                        {floors.map((f) => {
                            const fKey = f.id || f.floor_number;
                            const isSelected = String(mobileFloorFilter) === String(fKey);
                            const label = formatFloorLabel(f.floor_number);
                            const count = f.units?.length || 0;
                            return (
                                <button
                                    key={fKey}
                                    type="button"
                                    onClick={() => setMobileFloorFilter(fKey)}
                                    className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1 ${
                                        isSelected
                                            ? 'bg-primary-600 text-white shadow-xs'
                                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                                >
                                    <span>{label}</span>
                                    <span className={`text-[10px] px-1 rounded-full ${isSelected ? 'bg-primary-700 text-white' : 'bg-gray-200 text-gray-600'}`}>
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* View Style Switcher (Cards vs Matrix) */}
                    <button
                        type="button"
                        onClick={() => setMobileViewStyle(prev => prev === 'cards' ? 'matrix' : 'cards')}
                        className="px-2.5 py-1 rounded-lg border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 text-[11px] font-semibold shrink-0 flex items-center gap-1 shadow-2xs"
                        title="Toggle Mobile View Layout"
                    >
                        {mobileViewStyle === 'cards' ? (
                            <>
                                <Grid className="h-3 w-3 text-gray-500" />
                                <span>Matrix</span>
                            </>
                        ) : (
                            <>
                                <LayoutGrid className="h-3 w-3 text-primary-600" />
                                <span className="text-primary-700 font-bold">Cards</span>
                            </>
                        )}
                    </button>
                </div>

                {/* 1. Mobile Cards View (Optimized Floor-by-Floor 2-Column Grid) */}
                {mobileViewStyle === 'cards' ? (
                    <div className="space-y-3">
                        {mobileDisplayFloors.map((floor) => {
                            const fKey = floor.id || floor.floor_number;
                            const isCollapsed = !!collapsedFloors[fKey];
                            const label = formatFloorLabel(floor.floor_number);
                            const units = floor.units || [];

                            // Status counts for floor header badge
                            const vacantCount = units.filter(u => !u.status || u.status === 'vacant').length;
                            const occupiedCount = units.filter(u => u.status === 'occupied').length;
                            const maintCount = units.filter(u => (u.maintenance_count > 0 || u.status === 'maintenance')).length;

                            return (
                                <div
                                    key={fKey}
                                    className="bg-gray-50/60 border border-gray-200 rounded-2xl overflow-hidden transition-all shadow-2xs"
                                >
                                    {/* Floor Card Header (Tap to Expand/Collapse) */}
                                    <button
                                        type="button"
                                        onClick={() => toggleFloorCollapse(fKey)}
                                        className="w-full px-3.5 py-2.5 flex items-center justify-between text-left bg-gradient-to-r from-gray-50 to-white hover:bg-gray-100/70 transition-colors border-b border-gray-100"
                                    >
                                        <div className="flex items-center gap-2 min-w-0">
                                            <div className="p-1.5 rounded-lg bg-primary-50 text-primary-600 shrink-0">
                                                <Layers className="h-3.5 w-3.5" />
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="font-bold text-gray-900 text-xs sm:text-sm truncate">
                                                    {label}
                                                </h4>
                                                <span className="text-[10px] text-gray-500">
                                                    {units.length} unit{units.length !== 1 ? 's' : ''}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Status summary tags + chevron */}
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            {vacantCount > 0 && (
                                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                    {vacantCount} Vac
                                                </span>
                                            )}
                                            {occupiedCount > 0 && (
                                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                                                    {occupiedCount} Occ
                                                </span>
                                            )}
                                            {maintCount > 0 && (
                                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                                                    {maintCount} Maint
                                                </span>
                                            )}
                                            <div className="text-gray-400 p-0.5">
                                                {isCollapsed ? (
                                                    <ChevronRight className="h-4 w-4" />
                                                ) : (
                                                    <ChevronDown className="h-4 w-4" />
                                                )}
                                            </div>
                                        </div>
                                    </button>

                                    {/* Floor Units Grid (2 columns on mobile) */}
                                    {!isCollapsed && (
                                        <div className="p-3 bg-white">
                                            {units.length > 0 ? (
                                                <div className="grid grid-cols-2 gap-2.5">
                                                    {units.map((unit) => (
                                                        <UnitGridCard
                                                            key={unit.id}
                                                            unit={unit}
                                                            onClick={onUnitClick}
                                                            onLease={onLease}
                                                            onViewLease={onViewLease}
                                                        />
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="text-center py-6 text-xs text-gray-400 italic">
                                                    No units configured on this floor yet.
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    /* 2. Mobile Panoramic Matrix View (if user toggles to side-scroll mode) */
                    <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500 bg-amber-50/70 border border-amber-200 px-3 py-1.5 rounded-xl">
                            <Sparkles className="h-3 w-3 text-amber-600 shrink-0" />
                            <span>Swipe horizontally to view elevation matrix. Rotate phone for panoramic view.</span>
                        </div>
                        <div className="w-full overflow-x-auto pb-4 custom-scrollbar bg-white p-3 rounded-2xl border border-gray-200">
                            <div className="min-w-max space-y-3">
                                {floors.map((floor) => (
                                    <div key={floor.id || floor.floor_number} className="flex gap-3 items-stretch">
                                        <div className="w-24 shrink-0 flex items-center justify-end pr-3 border-r border-gray-200">
                                            <span className="font-bold text-gray-700 text-xs text-right">
                                                {formatFloorLabel(floor.floor_number)}
                                            </span>
                                        </div>
                                        <div className="flex gap-2.5 py-1 flex-1">
                                            {floor.units && floor.units.length > 0 ? (
                                                floor.units.map((unit) => (
                                                    <div key={unit.id} className="w-32 shrink-0">
                                                        <UnitGridCard
                                                            unit={unit}
                                                            onClick={onUnitClick}
                                                            onLease={onLease}
                                                            onViewLease={onViewLease}
                                                        />
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-xs text-gray-400 italic py-2">No units</div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ─── DESKTOP VIEW (>= 768px md) ─────────────────────────────────── */}
            <div className="hidden md:block w-full overflow-x-auto pb-4 custom-scrollbar">
                <div className="min-w-max space-y-4">
                    {floors.map((floor) => (
                        <div key={floor.id || floor.floor_number} className="flex gap-4 items-stretch">
                            {/* Floor Label Rail */}
                            <div className="w-28 shrink-0 flex items-center justify-end pr-4 border-r border-gray-200">
                                <span className="font-bold text-gray-700 text-sm text-right">
                                    {formatFloorLabel(floor.floor_number)}
                                </span>
                            </div>

                            {/* Units Grid */}
                            <div className="flex gap-3 py-1 flex-1">
                                {floor.units && floor.units.length > 0 ? (
                                    floor.units.map((unit) => (
                                        <div key={unit.id} className="w-36 shrink-0">
                                            <UnitGridCard
                                                unit={unit}
                                                onClick={onUnitClick}
                                                onLease={onLease}
                                                onViewLease={onViewLease}
                                            />
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-sm text-gray-400 italic py-2">No units on this floor</div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default UnitStackingGrid;
