import React, { useState, useEffect } from 'react';
import { 
    Wrench, Clock, AlertTriangle, AlertCircle, CheckCircle2, 
    Calendar, Users, Building2, Truck
} from 'lucide-react';
import Button from '../Common/Button';
import WorkOrderKanban from './WorkOrderKanban';
import TechniciansView from './TechniciansView';
import VendorsView from './VendorsView';
import PreventiveMaintenanceView from './PreventiveMaintenanceView';
import { workOrdersService } from '../../backend/services/workOrders';

const TAB_OPTIONS = [
    { id: 'kanban', label: 'Work Orders', icon: Wrench },
    { id: 'technicians', label: 'Technicians', icon: Users },
    { id: 'vendors', label: 'Vendors', icon: Truck },
    { id: 'preventive', label: 'Preventive', icon: Calendar }
];

const WorkOrderDashboard = ({ property }) => {
    const [activeTab, setActiveTab] = useState('kanban');
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadMetrics = async () => {
        try {
            const data = await workOrdersService.fetchDashboard();
            setMetrics(data);
        } catch (e) {
            console.error('Failed to load WO metrics:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMetrics();
    }, []);

    const renderKpiCard = (title, value, subtitle, icon, colorClass, bgClass) => (
        <div className={`p-4 rounded-xl border border-gray-100 flex flex-col justify-between ${bgClass}`}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-semibold text-gray-500 mb-1">{title}</p>
                    <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
                </div>
                <div className={`p-2 rounded-lg ${colorClass} bg-white bg-opacity-50`}>
                    {icon}
                </div>
            </div>
            {subtitle && <p className="text-xs text-gray-500 mt-3 font-medium">{subtitle}</p>}
        </div>
    );

    return (
        <div className="space-y-6">
            {/* KPI Section */}
            {metrics && (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {renderKpiCard(
                        'Open Requests', metrics.open, 
                        `${metrics.total} Total`, 
                        <Wrench className="w-5 h-5 text-blue-600" />, 
                        'text-blue-600', 'bg-blue-50/50'
                    )}
                    {renderKpiCard(
                        'Urgent / Emergency', metrics.urgent, 
                        `${metrics.emergency} Emergency`, 
                        <AlertTriangle className="w-5 h-5 text-red-600" />, 
                        'text-red-600', 'bg-red-50/50'
                    )}
                    {renderKpiCard(
                        'In Progress', metrics.inProgress, 
                        `${metrics.assigned} Assigned`, 
                        <Clock className="w-5 h-5 text-amber-600" />, 
                        'text-amber-600', 'bg-amber-50/50'
                    )}
                    {renderKpiCard(
                        'Overdue', metrics.overdue, 
                        'Past SLA deadline', 
                        <AlertCircle className="w-5 h-5 text-orange-600" />, 
                        'text-orange-600', 'bg-orange-50/50'
                    )}
                    {renderKpiCard(
                        'Completed Today', metrics.completedToday, 
                        `Avg Res: ${metrics.avgResolutionDays || 0}d`, 
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />, 
                        'text-emerald-600', 'bg-emerald-50/50'
                    )}
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex items-center space-x-2 border-b border-gray-100 pb-4">
                {TAB_OPTIONS.map(tab => {
                    const Icon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                                isActive 
                                    ? 'bg-primary-50 text-primary-700' 
                                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                            }`}
                        >
                            <Icon className={`w-4 h-4 mr-2 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* Content Area */}
            <div className="min-h-[500px]">
                {activeTab === 'kanban' && <WorkOrderKanban property={property} onMetricsChange={loadMetrics} />}
                {activeTab === 'technicians' && <TechniciansView />}
                {activeTab === 'vendors' && <VendorsView />}
                {activeTab === 'preventive' && <PreventiveMaintenanceView property={property} onMetricsChange={loadMetrics} />}
            </div>
        </div>
    );
};

export default WorkOrderDashboard;
