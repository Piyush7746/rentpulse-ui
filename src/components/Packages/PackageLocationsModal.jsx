import React, { useState } from 'react';
import { MapPin, Plus, Pencil, CheckCircle, XCircle } from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { packagesService } from '../../backend/services/packages';

const PackageLocationsModal = ({ isOpen, onClose, property, locations = [], onLocationsChanged }) => {
    const [name, setName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');

    const handleAdd = async () => {
        if (!name.trim()) { setError('Location name is required.'); return; }
        setLoading(true); setError(null);
        try {
            const newLoc = await packagesService.createLocation({ property_id: property.id, name: name.trim() });
            onLocationsChanged?.([...locations, newLoc]);
            setName('');
        } catch (e) { setError(e.message); }
        finally { setLoading(false); }
    };

    const handleToggleStatus = async (loc) => {
        try {
            const updated = await packagesService.updateLocation(loc.id, { name: loc.name, status: loc.status === 'active' ? 'inactive' : 'active' });
            onLocationsChanged?.(locations.map(l => l.id === updated.id ? updated : l));
        } catch (e) { setError(e.message); }
    };

    const handleSaveEdit = async (loc) => {
        if (!editName.trim()) return;
        try {
            const updated = await packagesService.updateLocation(loc.id, { name: editName.trim(), status: loc.status });
            onLocationsChanged?.(locations.map(l => l.id === updated.id ? updated : l));
            setEditingId(null);
        } catch (e) { setError(e.message); }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Package Room — Storage Locations" size="md">
            <div className="space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">{error}</div>}

                {/* Add new */}
                <div className="flex gap-2">
                    <div className="relative flex-1">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input type="text" value={name} onChange={e => setName(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleAdd()}
                            placeholder="e.g. Shelf A, Locker 01, Front Desk..."
                            className="w-full pl-9 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
                    </div>
                    <Button variant="primary" onClick={handleAdd} loading={loading} className="shrink-0">
                        <Plus className="h-4 w-4" /> Add
                    </Button>
                </div>

                {/* List */}
                <div className="space-y-2 max-h-80 overflow-y-auto">
                    {locations.length === 0 && (
                        <div className="text-center py-8 text-gray-400 text-sm">No locations configured yet.</div>
                    )}
                    {locations.map(loc => (
                        <div key={loc.id} className={`flex items-center gap-3 p-3 rounded-xl border ${loc.status === 'active' ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-100 opacity-60'}`}>
                            <MapPin className="h-4 w-4 text-indigo-400 shrink-0" />
                            {editingId === loc.id ? (
                                <input type="text" value={editName} onChange={e => setEditName(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleSaveEdit(loc)}
                                    autoFocus className="flex-1 text-sm border-b border-indigo-400 outline-none bg-transparent" />
                            ) : (
                                <span className="flex-1 text-sm font-medium text-gray-800">{loc.name}</span>
                            )}
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${loc.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                                {loc.status}
                            </span>
                            <div className="flex items-center gap-1">
                                {editingId === loc.id ? (
                                    <button onClick={() => handleSaveEdit(loc)} className="p-1 text-emerald-600 hover:text-emerald-800">
                                        <CheckCircle className="h-4 w-4" />
                                    </button>
                                ) : (
                                    <button onClick={() => { setEditingId(loc.id); setEditName(loc.name); }} className="p-1 text-gray-400 hover:text-indigo-600">
                                        <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                )}
                                <button onClick={() => handleToggleStatus(loc)} className="p-1 text-gray-400 hover:text-amber-600" title={loc.status === 'active' ? 'Deactivate' : 'Activate'}>
                                    <XCircle className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="flex justify-end pt-1">
                    <Button variant="secondary" onClick={onClose}>Done</Button>
                </div>
            </div>
        </Modal>
    );
};

export default PackageLocationsModal;
