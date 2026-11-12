import React, { useState } from 'react';
import { Camera, Check, AlertTriangle, AlertCircle, Trash2, ShieldAlert } from 'lucide-react';
import { inspectionsService } from '../../backend/services/inspections';
import Button from '../Common/Button';

const CONDITION_COLORS = {
    good: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    fair: 'bg-blue-100 text-blue-800 border-blue-200',
    damaged: 'bg-red-100 text-red-800 border-red-200',
    needs_repair: 'bg-amber-100 text-amber-800 border-amber-200',
    not_applicable: 'bg-gray-100 text-gray-800 border-gray-200'
};

const ChecklistPanel = ({ inspectionId, items, onUpdated, onReportDamage }) => {
    const [updatingId, setUpdatingId] = useState(null);

    // Group items by section
    const groupedItems = items.reduce((acc, item) => {
        if (!acc[item.section]) acc[item.section] = [];
        acc[item.section].push(item);
        return acc;
    }, {});

    const handleUpdateCondition = async (itemId, condition) => {
        setUpdatingId(itemId);
        try {
            await inspectionsService.updateInspectionItem(inspectionId, itemId, { condition });
            onUpdated();
        } catch (err) {
            console.error('Failed to update condition', err);
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="space-y-6">
            {Object.keys(groupedItems).length === 0 ? (
                <div className="text-center py-10 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                    <p className="text-gray-500">No checklist items defined for this inspection.</p>
                </div>
            ) : (
                Object.entries(groupedItems).map(([section, sectionItems]) => (
                    <div key={section} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
                        <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                            <h4 className="font-bold text-gray-800">{section}</h4>
                        </div>
                        <div className="divide-y divide-gray-100">
                            {sectionItems.map(item => (
                                <div key={item.id} className="p-4 sm:flex items-center justify-between gap-4">
                                    <div className="mb-3 sm:mb-0">
                                        <p className="font-medium text-gray-900">{item.label}</p>
                                        {item.notes && <p className="text-xs text-gray-500 mt-1">{item.notes}</p>}
                                    </div>
                                    
                                    <div className="flex flex-wrap items-center gap-2">
                                        <select
                                            value={item.condition || ''}
                                            onChange={(e) => handleUpdateCondition(item.id, e.target.value)}
                                            disabled={updatingId === item.id}
                                            className={`text-sm rounded-lg border py-1.5 px-3 focus:ring-1 focus:ring-primary-500 transition-colors ${item.condition ? CONDITION_COLORS[item.condition] : 'border-gray-300 bg-white text-gray-700'}`}
                                        >
                                            <option value="" disabled>Select Condition...</option>
                                            <option value="good">Good</option>
                                            <option value="fair">Fair</option>
                                            <option value="needs_repair">Needs Repair</option>
                                            <option value="damaged">Damaged</option>
                                            <option value="not_applicable">N/A</option>
                                        </select>
                                        
                                        {(item.condition === 'damaged' || item.condition === 'needs_repair') && (
                                            <button
                                                type="button"
                                                onClick={() => onReportDamage(item)}
                                                className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
                                            >
                                                <ShieldAlert className="h-4 w-4" />
                                                Report Issue
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default ChecklistPanel;
