import React, { useState } from 'react';
import { Layers } from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { parkingService } from '../../backend/services/parking';
import { storageService } from '../../backend/services/storage';

const BulkCreateModal = ({ type, property, isOpen, onClose, onRefresh }) => {
    const [prefix, setPrefix] = useState(type === 'parking' ? 'P-' : 'L-');
    const [startNum, setStartNum] = useState('101');
    const [endNum, setEndNum] = useState('150');
    const [spaceType, setSpaceType] = useState('underground'); // parking type
    const [location, setLocation] = useState('');
    const [size, setSize] = useState('');
    const [monthlyFee, setMonthlyFee] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const count = Math.max(0, parseInt(endNum, 10) - parseInt(startNum, 10) + 1) || 0;

    const handleCreate = async () => {
        setSubmitting(true);
        setError(null);
        setResult(null);
        try {
            const base = {
                propertyId: property.id,
                bulk: true,
                prefix,
                startNum: parseInt(startNum, 10),
                endNum: parseInt(endNum, 10),
                monthly_fee: monthlyFee ? parseFloat(monthlyFee) : null
            };
            let res;
            if (type === 'parking') {
                res = await parkingService.createSpaces({ ...base, type: spaceType });
            } else {
                res = await storageService.createLockers({ ...base, location, size });
            }
            setResult(res.created);
            onRefresh();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Bulk Create ${type === 'parking' ? 'Parking Spaces' : 'Storage Lockers'}`} size="md">
            <div className="space-y-5">
                {result ? (
                    <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-200 text-center">
                        <p className="text-4xl font-black text-emerald-700 mb-1">{result}</p>
                        <p className="text-emerald-600 font-semibold">{type === 'parking' ? 'Parking spaces' : 'Storage lockers'} created successfully!</p>
                        <Button className="mt-4" onClick={onClose}>Done</Button>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Prefix</label>
                                <input
                                    value={prefix}
                                    onChange={e => setPrefix(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-primary-500"
                                    placeholder="P-"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Start #</label>
                                <input
                                    type="number"
                                    value={startNum}
                                    onChange={e => setStartNum(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-primary-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">End #</label>
                                <input
                                    type="number"
                                    value={endNum}
                                    onChange={e => setEndNum(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-primary-500"
                                />
                            </div>
                        </div>

                        <div className="p-3 bg-blue-50 rounded-xl text-sm text-blue-700 font-medium">
                            Will create {count} {type === 'parking' ? 'spaces' : 'lockers'}: <strong>{prefix}{startNum}</strong> → <strong>{prefix}{endNum}</strong>
                        </div>

                        {type === 'parking' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Parking Type</label>
                                <select
                                    value={spaceType}
                                    onChange={e => setSpaceType(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-primary-500"
                                >
                                    {['underground','outdoor','covered','uncovered','accessible','visitor','ev','other'].map(t => (
                                        <option key={t} value={t} className="capitalize">{t === 'ev' ? 'EV Charging Station' : t.charAt(0).toUpperCase() + t.slice(1)}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        {type === 'storage' && (
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Storage Type</label>
                                    <select
                                        value={location}
                                        onChange={e => setLocation(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-primary-500"
                                    >
                                        <option value="locker">Locker</option>
                                        <option value="cage">Wire Cage</option>
                                        <option value="room">Storage Room</option>
                                        <option value="bin">Storage Bin</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Size (optional)</label>
                                    <select
                                        value={size}
                                        onChange={e => setSize(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-primary-500"
                                    >
                                        <option value="">— Select Size —</option>
                                        {['small','medium','large','extra-large'].map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                                    </select>
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Fee (optional)</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                                <input
                                    type="number"
                                    value={monthlyFee}
                                    onChange={e => setMonthlyFee(e.target.value)}
                                    placeholder="0.00"
                                    className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-primary-500"
                                />
                            </div>
                        </div>

                        {error && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>}

                        <div className="flex gap-3">
                            <Button variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
                            <Button onClick={handleCreate} disabled={submitting || count === 0} className="flex-1">
                                <Layers className="h-4 w-4 mr-2" />
                                {submitting ? 'Creating…' : `Create ${count} ${type === 'parking' ? 'Spaces' : 'Lockers'}`}
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
};

export default BulkCreateModal;
