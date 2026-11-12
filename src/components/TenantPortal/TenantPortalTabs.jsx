import React from 'react'
import { LayoutDashboard, CreditCard, Wrench, FileSearch, FileText } from 'lucide-react'
import SegmentedToggle from '../Common/SegmentedToggle'

const TenantPortalTabs = ({ activeTab, onTabChange }) => {
    const tabs = [
        { value: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { value: 'documents', label: 'Documents & Compliance', icon: FileText },
        { value: 'payments', label: 'Payments', icon: CreditCard },
        { value: 'rental-history', label: 'Rental History', icon: FileSearch },
        { value: 'maintenance', label: 'Maintenance', icon: Wrench },
    ]

    return (
        <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Desktop View: Classic Tabs */}
                <div className="hidden md:flex space-x-8">
                    {tabs.map((tab) => {
                        const Icon = tab.icon
                        const isActive = activeTab === tab.value
                        return (
                            <button
                                key={tab.value}
                                onClick={() => onTabChange(tab.value)}
                                className={`
                                    flex items-center gap-2 py-4 px-1 border-b-2 font-bold text-sm transition-all whitespace-nowrap
                                    ${isActive
                                        ? 'border-primary-600 text-primary-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
                                `}
                            >
                                <Icon className={`h-4 w-4 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                                {tab.label}
                            </button>
                        )
                    })}
                </div>

                {/* Mobile View: Premium Segmented Toggle */}
                <div className="md:hidden py-3 flex justify-center">
                    <SegmentedToggle
                        options={tabs}
                        value={activeTab}
                        onChange={onTabChange}
                        className="w-full max-w-lg"
                    />
                </div>
            </div>
        </div>
    )
}

export default TenantPortalTabs
