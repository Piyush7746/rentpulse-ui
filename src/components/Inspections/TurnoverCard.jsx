import React, { useState } from 'react';
import { LogOut, CheckCircle, ChevronDown, ChevronUp, AlertCircle, Calendar } from 'lucide-react';
import TurnoverTasksPanel from './TurnoverTasksPanel';

const TurnoverCard = ({ turnover, isDragging, onUpdated }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const completedTasks = turnover.tasks?.filter(t => t.status === 'completed').length || 0;
    const totalTasks = turnover.tasks?.length || 0;
    const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    const moveOutDate = turnover.move_out_date ? new Date(turnover.move_out_date).toLocaleDateString() : 'TBD';
    const isPastMoveOut = turnover.move_out_date && new Date(turnover.move_out_date) < new Date();

    return (
        <div className={`bg-white rounded-lg shadow-sm border transition-all ${isDragging ? 'border-primary-500 shadow-md rotate-2' : 'border-gray-200 hover:border-gray-300'}`}>
            <div 
                className="p-3 cursor-grab active:cursor-grabbing"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex justify-between items-start mb-2">
                    <span className="font-black text-gray-900">Unit #{turnover.unit?.unit_number}</span>
                    {totalTasks > 0 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-gray-100 text-gray-600">
                            {completedTasks}/{totalTasks} Tasks
                        </span>
                    )}
                </div>

                <div className="flex flex-col gap-1.5 text-xs text-gray-500">
                    <div className="flex justify-between items-center">
                        <div className={`flex items-center gap-1 ${isPastMoveOut ? 'text-red-600 font-medium' : ''}`}>
                            <LogOut className="h-3 w-3" /> 
                            {isPastMoveOut ? 'Moved out:' : 'Move out:'} {moveOutDate}
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                {totalTasks > 0 && (
                    <div className="mt-3 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                            className={`h-full rounded-full transition-all duration-500 ${progress === 100 ? 'bg-emerald-500' : 'bg-primary-500'}`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                )}
                
                <div className="flex justify-center mt-2 opacity-50">
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </div>
            </div>

            {isExpanded && (
                <div className="border-t border-gray-100 bg-gray-50/50 p-3 rounded-b-lg cursor-default" onClick={e => e.stopPropagation()}>
                    <TurnoverTasksPanel 
                        turnoverId={turnover.id} 
                        tasks={turnover.tasks || []} 
                        onUpdated={onUpdated} 
                    />
                </div>
            )}
        </div>
    );
};

export default TurnoverCard;
