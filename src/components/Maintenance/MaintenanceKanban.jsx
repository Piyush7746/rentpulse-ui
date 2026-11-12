import React from 'react';
import { 
    AlertCircle, Wrench, Clock, CheckCircle2, MoreHorizontal, User
} from 'lucide-react';

const COLUMNS = [
    { id: 'new', label: 'Submitted', color: 'bg-gray-100 text-gray-700' },
    { id: 'in_progress', label: 'In Progress', color: 'bg-blue-100 text-blue-700' },
    { id: 'completed', label: 'Completed', color: 'bg-emerald-100 text-emerald-700' }
    // Waiting and Cancelled could be added, but for now we'll match existing statuses closely 
    // or expand if the backend allows.
];

const PRIORITY_CONFIG = {
    low: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', icon: null },
    medium: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', icon: AlertCircle },
    high: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', icon: AlertCircle },
    emergency: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', icon: AlertCircle }
};

const MaintenanceKanban = ({ requests, onClickRequest }) => {
    
    // Group requests by status
    const grouped = COLUMNS.reduce((acc, col) => {
        acc[col.id] = requests.filter(r => r.status === col.id);
        return acc;
    }, {});
    
    // Fallback for any unknown status
    const unknownStatusRequests = requests.filter(r => !COLUMNS.find(c => c.id === r.status));
    if (unknownStatusRequests.length > 0) {
        if (!grouped['new']) grouped['new'] = [];
        grouped['new'].push(...unknownStatusRequests);
    }

    const renderCard = (request) => {
        const priorityConfig = PRIORITY_CONFIG[request.priority || 'medium'] || PRIORITY_CONFIG.medium;
        const PriorityIcon = priorityConfig.icon;
        
        // Location string logic
        let locationStr = 'Property Request';
        if (request.location_type === 'unit' && request.unit?.unit_number) {
            locationStr = `Unit ${request.unit.unit_number}`;
        } else if (request.location_type === 'common_area') {
            locationStr = 'Common Area';
        } else if (request.property?.title) {
            locationStr = request.property.title;
        }

        return (
            <div 
                key={request.id}
                onClick={() => onClickRequest(request)}
                className="bg-white p-3 rounded-xl border border-gray-200 shadow-2xs hover:shadow-md hover:border-primary-300 transition-all cursor-pointer mb-3 space-y-3"
            >
                <div className="flex justify-between items-start">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md border ${priorityConfig.bg} ${priorityConfig.text} ${priorityConfig.border} flex items-center`}>
                        {PriorityIcon && <PriorityIcon className="w-3 h-3 mr-1" />}
                        {request.priority || 'Medium'}
                    </span>
                    <span className="text-xs text-gray-400 font-medium">#{request.id?.substring(0, 5)}</span>
                </div>
                
                <div>
                    <h4 className="text-sm font-bold text-gray-900 line-clamp-2">{request.title}</h4>
                    <p className="text-xs text-gray-500 font-medium mt-1 truncate">{locationStr}</p>
                </div>
                
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                    <div className="flex items-center text-gray-500 gap-1.5">
                        <User className="w-3.5 h-3.5 text-gray-400" />
                        <span className="truncate max-w-[100px]">{request.assigned_to_name || 'Unassigned'}</span>
                    </div>
                    
                    {request.scheduled_date && (
                        <div className="flex items-center text-gray-400" title={`Scheduled for ${new Date(request.scheduled_date).toLocaleDateString()}`}>
                            <Clock className="w-3.5 h-3.5 mr-1" />
                            <span>{new Date(request.scheduled_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric'})}</span>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="flex gap-4 overflow-x-auto pb-4 h-full min-h-[500px]">
            {COLUMNS.map(col => {
                const columnRequests = grouped[col.id] || [];
                return (
                    <div key={col.id} className="flex-1 min-w-[280px] max-w-[350px] bg-gray-50/50 rounded-2xl flex flex-col border border-gray-100/50">
                        <div className="p-3 border-b border-gray-200/50 flex items-center justify-between">
                            <h3 className="font-bold text-sm text-gray-700 flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${col.color.split(' ')[0]}`}></span>
                                {col.label}
                            </h3>
                            <span className="text-xs font-semibold bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                                {columnRequests.length}
                            </span>
                        </div>
                        
                        <div className="p-3 flex-1 overflow-y-auto custom-scrollbar">
                            {columnRequests.map(renderCard)}
                            
                            {columnRequests.length === 0 && (
                                <div className="h-24 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl text-gray-400 text-sm font-medium">
                                    No requests
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default MaintenanceKanban;
