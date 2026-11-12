import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyRentalHistoryRecords, submitRentalHistoryDispute, clearError } from '../../../store/slices/rentalHistorySlice';
import { showSuccessMessage, showErrorMessage } from '../../../store/slices/uiSlice';
import RentalHistoryRecordCard from '../../RentalHistory/RentalHistoryRecordCard';
import { Shield, AlertCircle, Search } from 'lucide-react';
import Modal from '../../Common/Modal';

const RentalHistoryTab = () => {
    const dispatch = useDispatch();
    const { myRecords, myRecordsLoading, error } = useSelector(state => state.rentalHistory);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Dispute Modal state
    const [disputeModalOpen, setDisputeModalOpen] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);
    const [disputeText, setDisputeText] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        dispatch(fetchMyRentalHistoryRecords());
    }, [dispatch]);

    useEffect(() => {
        if (error) {
            dispatch(showErrorMessage(error));
            dispatch(clearError());
        }
    }, [error, dispatch]);

    const handleOpenDispute = (record) => {
        setEditingRecord(record);
        setDisputeText(record.tenant_dispute || '');
        setDisputeModalOpen(true);
    };

    const handleSubmitDispute = async (e) => {
        e.preventDefault();
        if (!editingRecord) return;
        
        setIsSubmitting(true);
        try {
            await dispatch(submitRentalHistoryDispute({
                recordId: editingRecord.id,
                tenant_dispute: disputeText
            })).unwrap();
            
            dispatch(showSuccessMessage('Response saved successfully.'));
            setDisputeModalOpen(false);
        } catch (err) {
            dispatch(showErrorMessage(err || 'Failed to save response.'));
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredRecords = myRecords.filter(r => 
        (r.previous_landlord_name?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.property_address?.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.request?.requesting_landlord_name?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="space-y-6 animate-fade-in p-2 sm:p-0">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-900">My Rental History Records</h2>
                
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search records..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all text-sm shadow-sm"
                    />
                </div>
            </div>

            {/* Privacy Notice */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
                <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                    <p className="font-semibold mb-1">Your Rights & Data Privacy</p>
                    <p>
                        These are the factual references submitted by previous landlords that you authorized. 
                        You have the right to review this information and add a factual response (max 500 chars) to any record, which will be visible to the requesting landlord.
                    </p>
                </div>
            </div>

            {myRecordsLoading && myRecords.length === 0 ? (
                <div className="flex justify-center py-12">
                    <div className="animate-spin h-8 w-8 border-4 border-primary-500 border-t-transparent rounded-full"></div>
                </div>
            ) : filteredRecords.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 text-center">
                    <AlertCircle className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-500">You don't have any rental history records yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {filteredRecords.map(record => (
                        <div key={record.id} className="flex flex-col gap-2">
                            <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2">
                                Requested by: {record.request?.requesting_landlord_name || record.request?.requesting_landlord_email}
                            </div>
                            <RentalHistoryRecordCard 
                                record={record} 
                                isTenantView={true}
                                onDispute={handleOpenDispute} 
                            />
                        </div>
                    ))}
                </div>
            )}

            {/* Dispute Modal */}
            <Modal isOpen={disputeModalOpen} onClose={() => setDisputeModalOpen(false)}>
                <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Add Factual Response</h3>
                    <p className="text-sm text-gray-500 mb-4">
                        You can add a response to this record. Keep it factual and objective. This response will be attached to the record and visible to the requesting landlord.
                    </p>

                    <form onSubmit={handleSubmitDispute}>
                        <textarea
                            value={disputeText}
                            onChange={(e) => setDisputeText(e.target.value)}
                            maxLength={500}
                            rows={5}
                            required
                            placeholder="State your factual response here..."
                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all resize-none text-sm"
                        />
                        <div className="text-right text-xs text-gray-400 mt-1">
                            {disputeText.length} / 500
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setDisputeModalOpen(false)}
                                className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-xl transition-colors"
                                disabled={isSubmitting}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting || !disputeText.trim()}
                                className="px-6 py-2 bg-primary-gradient text-white rounded-xl font-bold flex items-center gap-2 hover:shadow-lg disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                                ) : (
                                    'Save Response'
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </Modal>
        </div>
    );
};

export default RentalHistoryTab;
