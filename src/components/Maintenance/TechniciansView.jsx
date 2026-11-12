import React, { useState, useEffect } from 'react';
import { Users, AlertCircle, Clock, CheckCircle2, Shield, Mail, RefreshCw } from 'lucide-react';
import { workOrdersService } from '../../backend/services/workOrders';
import Button from '../Common/Button';

const ROLE_LABELS = {
    owner: 'Owner',
    admin: 'Admin',
    property_manager: 'Property Manager',
    maintenance_manager: 'Maintenance Manager',
    maintenance_tech: 'Maintenance Tech'
};

const TechniciansView = () => {
    const [technicians, setTechnicians] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadTechnicians = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await workOrdersService.fetchTechnicians();
            setTechnicians(data || []);
        } catch (err) {
            console.error('Failed to load technicians:', err);
            setError(err.message || 'Failed to load technician roster');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadTechnicians();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Maintenance Technicians & Staff</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Team members in your organization who can be assigned to work orders and track their active load.
                    </p>
                </div>
                <Button 
                    variant="secondary" 
                    size="sm" 
                    icon={RefreshCw} 
                    onClick={loadTechnicians}
                    disabled={loading}
                >
                    Refresh
                </Button>
            </div>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {loading ? (
                <div className="p-12 text-center text-gray-400 font-medium">
                    Loading technician roster...
                </div>
            ) : technicians.length === 0 ? (
                <div className="p-12 text-center bg-white border border-gray-100 rounded-2xl">
                    <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <h4 className="text-sm font-bold text-gray-900">No technicians found</h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                        Invite team members with the Maintenance Tech or Property Manager role to start assigning work orders.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {technicians.map((tech) => {
                        const { open = 0, inProgress = 0, overdue = 0 } = tech.workload || {};
                        return (
                            <div 
                                key={tech.user_id} 
                                className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs hover:shadow-sm transition-all space-y-4"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-700 font-bold flex items-center justify-center text-sm">
                                            {(tech.name || tech.email || 'T').substring(0, 2).toUpperCase()}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 text-sm">{tech.name || 'Technician'}</h4>
                                            <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                                                <Mail className="w-3 h-3 text-gray-400" />
                                                <span className="truncate max-w-[150px]">{tech.email}</span>
                                            </div>
                                        </div>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-700 border border-gray-200">
                                        {ROLE_LABELS[tech.role] || tech.role}
                                    </span>
                                </div>

                                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100 text-center">
                                    <div className="bg-blue-50/60 p-2.5 rounded-xl border border-blue-100/50">
                                        <span className="block text-xs font-semibold text-blue-600">Open</span>
                                        <span className="text-lg font-bold text-blue-900">{open}</span>
                                    </div>
                                    <div className="bg-amber-50/60 p-2.5 rounded-xl border border-amber-100/50">
                                        <span className="block text-xs font-semibold text-amber-600">Active</span>
                                        <span className="text-lg font-bold text-amber-900">{inProgress}</span>
                                    </div>
                                    <div className={`p-2.5 rounded-xl border ${overdue > 0 ? 'bg-red-50 border-red-200 text-red-900' : 'bg-gray-50 border-gray-100 text-gray-700'}`}>
                                        <span className={`block text-xs font-semibold ${overdue > 0 ? 'text-red-600' : 'text-gray-500'}`}>Overdue</span>
                                        <span className={`text-lg font-bold ${overdue > 0 ? 'text-red-900' : 'text-gray-700'}`}>{overdue}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default TechniciansView;
