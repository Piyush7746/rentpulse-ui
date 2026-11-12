import React from 'react';
import { User, Wrench, AlertCircle, CalendarDays } from 'lucide-react';

const STATUS_CONFIGS = {
    vacant: { label: 'Vacant', bg: 'bg-emerald-50 hover:bg-emerald-100', border: 'border-emerald-200', text: 'text-emerald-700', icon: null },
    occupied: { label: 'Occupied', bg: 'bg-blue-50 hover:bg-blue-100', border: 'border-blue-200', text: 'text-blue-700', icon: User },
    notice_given: { label: 'Notice Given', bg: 'bg-amber-50 hover:bg-amber-100', border: 'border-amber-200', text: 'text-amber-700', icon: AlertCircle },
    maintenance: { label: 'Maintenance', bg: 'bg-red-50 hover:bg-red-100', border: 'border-red-200', text: 'text-red-700', icon: Wrench },
    renovation: { label: 'Renovation', bg: 'bg-purple-50 hover:bg-purple-100', border: 'border-purple-200', text: 'text-purple-700', icon: Wrench },
    reserved: { label: 'Reserved', bg: 'bg-indigo-50 hover:bg-indigo-100', border: 'border-indigo-200', text: 'text-indigo-700', icon: null },
    inactive: { label: 'Inactive', bg: 'bg-gray-50 hover:bg-gray-100', border: 'border-gray-200', text: 'text-gray-500', icon: null }
};

const formatDate = (dateStr) => {
    if (!dateStr) return null;
    return new Date(dateStr).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: '2-digit' });
};

const UnitGridCard = ({ unit, onClick, onLease, onViewLease }) => {
    const statusKey = unit.status || 'vacant';
    const config = STATUS_CONFIGS[statusKey] || STATUS_CONFIGS.vacant;
    const Icon = config.icon;

    const handleAction = (e, action) => {
        e.stopPropagation();
        action(unit);
    };

    return (
        <button
            type="button"
            onClick={() => onClick(unit)}
            className={`flex flex-col text-left p-3 rounded-xl border transition-all shadow-2xs hover:shadow-md h-full w-full ${config.bg} ${config.border}`}
            title={`Unit ${unit.unit_number} - ${config.label}`}
        >
            <div className="flex justify-between items-start w-full mb-2">
                <span className="font-bold text-gray-900 text-sm">
                    {unit.unit_number}
                </span>
                <div className="flex items-center gap-1">
                    {unit.maintenance_count > 0 && (
                        <span className="flex items-center text-[10px] font-bold text-red-600 bg-red-100 px-1.5 rounded-full" title={`${unit.maintenance_count} Active Request${unit.maintenance_count > 1 ? 's' : ''}`}>
                            <Wrench className="w-2.5 h-2.5 mr-0.5" />
                            {unit.maintenance_count}
                        </span>
                    )}
                    {Icon && <Icon className={`w-3.5 h-3.5 ${config.text}`} />}
                </div>
            </div>

            <div className="mt-auto space-y-1">
                <div className={`text-[10px] font-bold uppercase tracking-wider ${config.text}`}>
                    {config.label}
                </div>

                {unit.market_rent && (
                    <div className="text-xs text-gray-600 font-medium">
                        ${Number(unit.market_rent).toLocaleString()}
                    </div>
                )}

                {unit.tenant_name && (
                    <div className="text-xs text-gray-500 truncate max-w-full">
                        {unit.tenant_name}
                    </div>
                )}

                {/* Lease expiry for occupied / notice-given units */}
                {unit.lease_end_date && (statusKey === 'occupied' || statusKey === 'notice_given') && (
                    <div className={`flex items-center gap-1 text-[10px] ${statusKey === 'notice_given' ? 'text-amber-600 font-semibold' : 'text-gray-400'}`}>
                        <CalendarDays className="w-2.5 h-2.5 shrink-0" />
                        <span>Exp {formatDate(unit.lease_end_date)}</span>
                    </div>
                )}

                {/* Available now label for vacant */}
                {statusKey === 'vacant' && (
                    <div className="text-[10px] text-emerald-600 font-semibold">Available Now</div>
                )}
            </div>

            {/* Contextual action buttons — shown as subtle links at bottom */}
            {(statusKey === 'vacant' && onLease) && (
                <div className="mt-2 pt-2 border-t border-emerald-200">
                    <button
                        type="button"
                        onClick={(e) => handleAction(e, onLease)}
                        className="text-[10px] font-bold text-emerald-700 hover:text-emerald-900 transition-colors"
                    >
                        + Lease
                    </button>
                </div>
            )}
            {((statusKey === 'occupied' || statusKey === 'notice_given') && onViewLease && unit.lease_id) && (
                <div className="mt-2 pt-2 border-t border-blue-200">
                    <button
                        type="button"
                        onClick={(e) => handleAction(e, onViewLease)}
                        className="text-[10px] font-bold text-blue-600 hover:text-blue-900 transition-colors"
                    >
                        View Lease →
                    </button>
                </div>
            )}
        </button>
    );
};

export default UnitGridCard;
