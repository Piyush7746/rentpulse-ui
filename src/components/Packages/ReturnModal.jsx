import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { packagesService } from '../../backend/services/packages';

const RETURN_REASONS = ['Unclaimed', 'Wrong Recipient', 'Damaged', 'Carrier Pickup', 'Other'];

const ReturnModal = ({ isOpen, onClose, pkg, onUpdated }) => {
    const [returnReason, setReturnReason] = useState('Unclaimed');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleConfirm = async () => {
        setLoading(true); setError(null);
        try {
            const updated = await packagesService.returnPackage(pkg.id, { return_reason: returnReason, notes });
            onUpdated?.(updated);
            onClose();
        } catch (e) { setError(e.message); }
        finally { setLoading(false); }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Return Package" size="sm">
            <div className="space-y-4">
                {error && <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">{error}</div>}
                <div className="p-3 bg-amber-50 rounded-xl text-sm">
                    <div className="font-semibold text-gray-800">{pkg?.carrier} — Unit {pkg?.unit?.unit_number}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{pkg?.tenant?.name}</div>
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Return Reason</label>
                    <div className="grid grid-cols-2 gap-2">
                        {RETURN_REASONS.map(r => (
                            <button key={r} type="button" onClick={() => setReturnReason(r)}
                                className={`px-3 py-2 text-xs rounded-xl border font-medium transition-all ${returnReason === r ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-gray-700 border-gray-200 hover:border-amber-300'}`}>
                                {r}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Notes (optional)</label>
                    <input type="text" value={notes} onChange={e => setNotes(e.target.value)}
                        placeholder="Additional information..."
                        className="w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" />
                </div>
                <div className="flex gap-3 pt-1">
                    <Button variant="secondary" onClick={onClose} className="flex-1">Cancel</Button>
                    <Button variant="primary" onClick={handleConfirm} loading={loading} className="flex-1 bg-amber-600 hover:bg-amber-700">
                        <RotateCcw className="h-4 w-4" /> Confirm Return
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ReturnModal;
