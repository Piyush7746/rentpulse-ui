import React, { useState } from 'react';
import { CheckCircle } from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { packagesService } from '../../backend/services/packages';

const PickupModal = ({ isOpen, onClose, pkg, onUpdated }) => {
    const [pickedUpBy, setPickedUpBy] = useState(pkg?.tenant?.name || '');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleConfirm = async () => {
        if (!pickedUpBy.trim()) { setError('Please enter who picked up the package.'); return; }
        setLoading(true); setError(null);
        try {
            const updated = await packagesService.markPickedUp(pkg.id, { picked_up_by: pickedUpBy, notes });
            onUpdated?.(updated);
            onClose();
        } catch (e) { setError(e.message); }
        finally { setLoading(false); }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Mark Package Picked Up" size="sm">
            <div className="space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">{error}</div>}
                <div className="p-3 bg-gray-50 rounded-xl text-sm">
                    <div className="font-semibold text-gray-800">{pkg?.carrier} — Unit {pkg?.unit?.unit_number}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{pkg?.tenant?.name}</div>
                    {pkg?.tracking_number && <div className="text-gray-400 text-xs mt-0.5">#{pkg.tracking_number}</div>}
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Picked Up By *</label>
                    <input type="text" value={pickedUpBy} onChange={e => setPickedUpBy(e.target.value)}
                        placeholder="Tenant name or authorized person"
                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Notes (optional)</label>
                    <input type="text" value={notes} onChange={e => setNotes(e.target.value)}
                        placeholder="Any additional notes..."
                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none" />
                </div>
                <div className="flex gap-3 pt-1">
                    <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
                    <Button variant="primary" onClick={handleConfirm} loading={loading} className="flex-1 bg-emerald-600 hover:bg-emerald-700">
                        <CheckCircle className="h-4 w-4" /> Confirm Pickup
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default PickupModal;
