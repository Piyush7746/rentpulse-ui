import React, { useState } from 'react';
import { LayoutDashboard, DoorOpen, Users, Calendar } from 'lucide-react';
import LeasingDashboard from './LeasingDashboard';
import VacantUnitsGrid from './VacantUnitsGrid';
import ProspectsDirectory from './ProspectsDirectory';
import ShowingsCalendar from './ShowingsCalendar';

const SUB_TABS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'vacancies', label: 'Vacancies', icon: DoorOpen },
    { id: 'prospects', label: 'Prospects', icon: Users },
    { id: 'showings', label: 'Showings', icon: Calendar },
];

const LeasingView = ({ property, onRefresh }) => {
    const [activeSubTab, setActiveSubTab] = useState('dashboard');
    const [selectedUnitForShowing, setSelectedUnitForShowing] = useState(null);

    const handleScheduleForUnit = (unit) => {
        setSelectedUnitForShowing(unit);
        setActiveSubTab('showings');
    };

    return (
        <div className="space-y-6">
            {/* Sub-tab Navigation */}
            <div className="flex items-center gap-1 bg-white p-1.5 rounded-2xl border border-gray-200 shadow-2xs w-fit overflow-x-auto">
                {SUB_TABS.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = activeSubTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveSubTab(tab.id)}
                            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
                                isActive
                                    ? 'bg-primary-50 text-primary-700 shadow-2xs border border-primary-200'
                                    : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                            }`}
                        >
                            <Icon className={`h-4 w-4 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Sub-tab Content */}
            {activeSubTab === 'dashboard' && (
                <LeasingDashboard
                    property={property}
                    onTabChange={(tab) => setActiveSubTab(tab)}
                />
            )}
            {activeSubTab === 'vacancies' && (
                <VacantUnitsGrid
                    property={property}
                    onShowSchedule={handleScheduleForUnit}
                    onViewApplications={() => setActiveSubTab('prospects')}
                    onRefreshGlobal={onRefresh}
                />
            )}
            {activeSubTab === 'prospects' && (
                <ProspectsDirectory property={property} />
            )}
            {activeSubTab === 'showings' && (
                <ShowingsCalendar property={property} />
            )}
        </div>
    );
};

export default LeasingView;
