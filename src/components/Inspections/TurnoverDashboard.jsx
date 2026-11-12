import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { 
    Clock, RefreshCw, LogOut, CheckCircle, Search, Settings, Wrench
} from 'lucide-react';
import { inspectionsService } from '../../backend/services/inspections';
import TurnoverCard from './TurnoverCard';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { unitsService } from '../../backend/services/units';
import { useAuth } from '../../contexts/AuthContext';

const TURNOVER_COLUMNS = [
    { id: 'notice_given', title: 'Notice Given', color: 'border-blue-200 bg-blue-50/50' },
    { id: 'vacant', title: 'Vacant', color: 'border-gray-200 bg-gray-50/50' },
    { id: 'inspection', title: 'Inspection', color: 'border-amber-200 bg-amber-50/50' },
    { id: 'cleaning', title: 'Cleaning', color: 'border-cyan-200 bg-cyan-50/50' },
    { id: 'repairs', title: 'Repairs', color: 'border-red-200 bg-red-50/50' },
    { id: 'final_inspection', title: 'Final Review', color: 'border-purple-200 bg-purple-50/50' },
    { id: 'ready', title: 'Ready to Rent', color: 'border-emerald-200 bg-emerald-50/50' },
];

const TurnoverDashboard = ({ property }) => {
    const { user } = useAuth();
    const [turnovers, setTurnovers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [units, setUnits] = useState([]);
    const [newTurnoverUnit, setNewTurnoverUnit] = useState('');
    const [newTurnoverDate, setNewTurnoverDate] = useState('');
    const [creating, setCreating] = useState(false);

    const loadData = async () => {
        setLoading(true);
        try {
            const data = await inspectionsService.fetchTurnovers({ propertyId: property.id });
            setTurnovers(data);
        } catch (err) {
            setError(err.message || 'Failed to load turnovers');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [property.id]);

    const handleDragEnd = async (result) => {
        if (!result.destination) return;

        const { source, destination, draggableId } = result;

        if (source.droppableId === destination.droppableId) return;

        const newStatus = destination.droppableId;
        const item = turnovers.find(t => t.id === draggableId);
        
        // Optimistic update
        setTurnovers(prev => prev.map(t => t.id === draggableId ? { ...t, status: newStatus } : t));

        try {
            await inspectionsService.updateTurnover(draggableId, { status: newStatus });
        } catch (err) {
            alert('Failed to update turnover status: ' + err.message);
            loadData(); // revert
        }
    };

    const handleCreateTurnover = async (e) => {
        e.preventDefault();
        setCreating(true);
        try {
            await inspectionsService.startTurnover({
                property_id: property.id,
                unit_id: newTurnoverUnit,
                move_out_date: newTurnoverDate || null,
                status: 'notice_given'
            });
            setIsCreateOpen(false);
            setNewTurnoverUnit('');
            loadData();
        } catch (err) {
            alert('Failed to start turnover: ' + err.message);
        } finally {
            setCreating(false);
        }
    };

    const openCreateModal = async () => {
        try {
            const data = await unitsService.getUnitsForProperty(property.id);
            // Only allow turnovers for occupied or notice_given units
            setUnits(data.filter(u => ['occupied', 'notice_given'].includes(u.status)));
            setIsCreateOpen(true);
        } catch (err) {
            console.error(err);
        }
    };

    // Filter by search
    const filteredTurnovers = turnovers.filter(t => 
        !searchQuery || 
        t.unit?.unit_number?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between gap-3">
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search unit..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-gray-200 rounded-lg focus:border-primary-500"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={loadData}>
                        <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    </Button>
                    <Button size="sm" onClick={openCreateModal}>
                        Start Turnover
                    </Button>
                </div>
            </div>

            {loading ? (
                <div className="py-20 text-center text-gray-500">Loading turnover dashboard...</div>
            ) : error ? (
                <div className="py-20 text-center text-red-500">{error}</div>
            ) : (
                <div className="overflow-x-auto pb-4 -mx-4 px-4 sm:mx-0 sm:px-0">
                    <DragDropContext onDragEnd={handleDragEnd}>
                        <div className="flex gap-4 min-w-max">
                            {TURNOVER_COLUMNS.map(col => {
                                const colTurnovers = filteredTurnovers.filter(t => t.status === col.id);
                                return (
                                    <div key={col.id} className="w-72 shrink-0 flex flex-col max-h-[70vh]">
                                        <div className={`px-3 py-2 border-t-2 rounded-t-lg bg-white border-x border-gray-200 shadow-xs flex items-center justify-between ${col.color.split(' ')[0]}`}>
                                            <h3 className="font-bold text-sm text-gray-800">{col.title}</h3>
                                            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                                                {colTurnovers.length}
                                            </span>
                                        </div>
                                        
                                        <Droppable droppableId={col.id}>
                                            {(provided, snapshot) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.droppableProps}
                                                    className={`flex-1 p-2 rounded-b-lg border-x border-b border-gray-200 min-h-[150px] overflow-y-auto space-y-3 transition-colors ${snapshot.isDraggingOver ? 'bg-primary-50/50' : col.color.split(' ')[1]}`}
                                                >
                                                    {colTurnovers.map((turnover, index) => (
                                                        <Draggable key={turnover.id} draggableId={turnover.id} index={index}>
                                                            {(provided, snapshot) => (
                                                                <div
                                                                    ref={provided.innerRef}
                                                                    {...provided.draggableProps}
                                                                    {...provided.dragHandleProps}
                                                                    style={provided.draggableProps.style}
                                                                >
                                                                    <TurnoverCard 
                                                                        turnover={turnover} 
                                                                        isDragging={snapshot.isDragging}
                                                                        onUpdated={loadData}
                                                                    />
                                                                </div>
                                                            )}
                                                        </Draggable>
                                                    ))}
                                                    {provided.placeholder}
                                                </div>
                                            )}
                                        </Droppable>
                                    </div>
                                );
                            })}
                        </div>
                    </DragDropContext>
                </div>
            )}

            {isCreateOpen && (
                <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Start Unit Turnover">
                    <form onSubmit={handleCreateTurnover} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Unit</label>
                            <select
                                value={newTurnoverUnit}
                                onChange={(e) => setNewTurnoverUnit(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                            >
                                <option value="">Select a unit...</option>
                                {units.map(u => (
                                    <option key={u.id} value={u.id}>Unit #{u.unit_number} ({u.status})</option>
                                ))}
                            </select>
                            <p className="text-xs text-gray-500 mt-1">
                                Starting a turnover will add this unit to the board and track its progress until it is ready to rent.
                            </p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Move-Out Date (Expected)</label>
                            <input
                                type="date"
                                value={newTurnoverDate}
                                onChange={(e) => setNewTurnoverDate(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                            />
                        </div>
                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                            <Button variant="outline" type="button" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
                            <Button type="submit" loading={creating}>Start Turnover</Button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default TurnoverDashboard;
