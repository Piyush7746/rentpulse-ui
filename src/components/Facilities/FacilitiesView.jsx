import React, { useState } from 'react';
import { 
    LayoutDashboard, Car, Archive, Sparkles, Layers, Zap
} from 'lucide-react';
import FacilityDashboard from './FacilityDashboard';
import AssignmentsDirectory from './AssignmentsDirectory';
import ParkingView from '../Parking/ParkingView';
import StorageView from '../Storage/StorageView';
import AmenitiesView from '../Amenities/AmenitiesView';

const SUB_TABS = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'parking', label: 'Parking & EV', icon: Car },
    { id: 'storage', label: 'Storage Lockers', icon: Archive },
    { id: 'amenities', label: 'Amenities & Guest Suites', icon: Sparkles },
    { id: 'assignments', label: 'Central Assignments', icon: Layers }
];

const FacilitiesView = ({ property }) => {
    const [activeSubTab, setActiveSubTab] = useState('dashboard');

    return (
        <div className="space-y-6">
            {/* Top Sub-Navigation Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-gray-200 shadow-2xs">
                <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 custom-scrollbar">
                    {SUB_TABS.map(tab => {
                        const Icon = tab.icon;
                        const isActive = activeSubTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveSubTab(tab.id)}
                                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                                    isActive
                                        ? 'bg-primary-50 text-primary-700 shadow-2xs border border-primary-200'
                                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                                }`}
                            >
                                <Icon className={`w-4 h-4 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Sub-Tab Content Rendering */}
            <div>
                {activeSubTab === 'dashboard' && (
                    <FacilityDashboard 
                        property={property} 
                        onNavigateTab={(tabId) => setActiveSubTab(tabId)} 
                    />
                )}
                {activeSubTab === 'parking' && (
                    <ParkingView property={property} />
                )}
                {activeSubTab === 'storage' && (
                    <StorageView property={property} />
                )}
                {activeSubTab === 'amenities' && (
                    <AmenitiesView property={property} />
                )}
                {activeSubTab === 'assignments' && (
                    <AssignmentsDirectory property={property} />
                )}
            </div>
        </div>
    );
};

export default FacilitiesView;
