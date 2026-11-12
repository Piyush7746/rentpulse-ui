import React, { useState } from 'react';
import { Plus, Check, Trash2, Clock, Wrench } from 'lucide-react';
import { inspectionsService } from '../../backend/services/inspections';

const TurnoverTasksPanel = ({ turnoverId, tasks, onUpdated }) => {
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [adding, setAdding] = useState(false);

    const handleAddTask = async (e) => {
        if (e.key === 'Enter' && newTaskTitle.trim()) {
            e.preventDefault();
            setAdding(true);
            try {
                await inspectionsService.createTurnoverTask(turnoverId, {
                    title: newTaskTitle.trim(),
                    category: 'general'
                });
                setNewTaskTitle('');
                onUpdated();
            } catch (err) {
                alert('Failed to add task: ' + err.message);
            } finally {
                setAdding(false);
            }
        }
    };

    const toggleTask = async (task) => {
        const newStatus = task.status === 'completed' ? 'pending' : 'completed';
        try {
            await inspectionsService.updateTurnoverTask(turnoverId, task.id, { status: newStatus });
            onUpdated();
        } catch (err) {
            alert('Failed to update task: ' + err.message);
        }
    };

    const deleteTask = async (taskId) => {
        if (!window.confirm('Delete this task?')) return;
        try {
            await inspectionsService.deleteTurnoverTask(turnoverId, taskId);
            onUpdated();
        } catch (err) {
            alert('Failed to delete task: ' + err.message);
        }
    };

    return (
        <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider">To Do</h4>
            
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {tasks.length === 0 ? (
                    <p className="text-xs text-gray-400 italic">No tasks added yet.</p>
                ) : (
                    tasks.map(task => (
                        <div key={task.id} className="flex items-start gap-2 group">
                            <button
                                onClick={() => toggleTask(task)}
                                className={`mt-0.5 shrink-0 flex items-center justify-center h-4 w-4 rounded-sm border ${
                                    task.status === 'completed' 
                                        ? 'bg-emerald-500 border-emerald-500 text-white' 
                                        : 'border-gray-300 hover:border-primary-500'
                                }`}
                            >
                                {task.status === 'completed' && <Check className="h-3 w-3" />}
                            </button>
                            <span className={`text-xs flex-1 ${task.status === 'completed' ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                                {task.title}
                            </span>
                            <button 
                                onClick={() => deleteTask(task.id)}
                                className="opacity-0 group-hover:opacity-100 p-0.5 text-gray-400 hover:text-red-600 transition-opacity"
                            >
                                <Trash2 className="h-3 w-3" />
                            </button>
                        </div>
                    ))
                )}
            </div>

            <div className="relative mt-2">
                <Plus className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                <input
                    type="text"
                    placeholder="Add task (press Enter)..."
                    value={newTaskTitle}
                    onChange={e => setNewTaskTitle(e.target.value)}
                    onKeyDown={handleAddTask}
                    disabled={adding}
                    className="w-full pl-6 pr-2 py-1.5 text-xs border border-gray-300 rounded-md bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
                />
            </div>
        </div>
    );
};

export default TurnoverTasksPanel;
