import React, { useState, useEffect } from 'react';
import { 
    Calendar as CalendarIcon, CheckCircle, Clock, FileText, 
    Image as ImageIcon, ShieldAlert, Upload, Trash2 
} from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { inspectionsService } from '../../backend/services/inspections';
import { useAuth } from '../../contexts/AuthContext';
import ChecklistPanel from './ChecklistPanel';
import DamageFormModal from './DamageFormModal';

const InspectionDetailModal = ({ isOpen, onClose, inspectionId, property }) => {
    const { user } = useAuth();
    const [inspection, setInspection] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [isDamageModalOpen, setIsDamageModalOpen] = useState(false);
    const [selectedItemForDamage, setSelectedItemForDamage] = useState(null);
    
    const [uploadingPhoto, setUploadingPhoto] = useState(false);
    const [completing, setCompleting] = useState(false);
    
    // Tab state: 'checklist' | 'damages' | 'photos'
    const [activeTab, setActiveTab] = useState('checklist');

    const loadInspection = async () => {
        setLoading(true);
        try {
            const data = await inspectionsService.getInspection(inspectionId);
            setInspection(data);
        } catch (err) {
            setError(err.message || 'Failed to load inspection details');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && inspectionId) {
            loadInspection();
        }
    }, [isOpen, inspectionId]);

    const handleReportDamage = (item = null) => {
        setSelectedItemForDamage(item);
        setIsDamageModalOpen(true);
    };

    const handleDamageSaved = () => {
        setIsDamageModalOpen(false);
        loadInspection();
        setActiveTab('damages');
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingPhoto(true);
        try {
            await inspectionsService.uploadPhoto(inspectionId, { file });
            await loadInspection();
        } catch (err) {
            alert('Failed to upload photo: ' + err.message);
        } finally {
            setUploadingPhoto(false);
            e.target.value = ''; // reset input
        }
    };

    const handleDeletePhoto = async (photoId) => {
        if (!window.confirm('Delete this photo?')) return;
        try {
            await inspectionsService.deletePhoto(inspectionId, photoId);
            await loadInspection();
        } catch (err) {
            alert('Failed to delete photo: ' + err.message);
        }
    };

    const handleComplete = async (resultStatus) => {
        setCompleting(true);
        try {
            await inspectionsService.completeInspection(inspectionId, { result_status: resultStatus });
            await loadInspection();
        } catch (err) {
            alert('Failed to complete inspection: ' + err.message);
        } finally {
            setCompleting(false);
        }
    };

    if (loading) {
        return (
            <Modal isOpen={isOpen} onClose={onClose} size="3xl">
                <div className="py-20 text-center text-gray-500">Loading inspection details...</div>
            </Modal>
        );
    }

    if (error || !inspection) {
        return (
            <Modal isOpen={isOpen} onClose={onClose} size="3xl">
                <div className="py-20 text-center text-red-500">{error || 'Inspection not found'}</div>
            </Modal>
        );
    }

    const isCompleted = ['completed', 'cancelled', 'needs_follow_up'].includes(inspection.status);

    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title={`Inspection: ${inspection.type.replace(/_/g, ' ')}`}
            size="5xl"
        >
            <div className="flex flex-col h-[75vh]">
                {/* Header Info */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 bg-gray-50 p-4 rounded-xl border border-gray-200 shrink-0">
                    <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Status</p>
                        <span className={`text-sm font-bold px-2 py-0.5 rounded-md ${isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'}`}>
                            {inspection.status.replace(/_/g, ' ')}
                        </span>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Target Unit</p>
                        <p className="text-sm font-medium text-gray-900">
                            {inspection.unit ? `Unit #${inspection.unit.unit_number}` : 'General Property'}
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Scheduled Date</p>
                        <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
                            <CalendarIcon className="h-4 w-4 text-gray-400" />
                            {inspection.scheduled_date ? new Date(inspection.scheduled_date).toLocaleDateString() : 'None'}
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider mb-1">Inspector</p>
                        <p className="text-sm font-medium text-gray-900">{inspection.inspector_name || 'Unassigned'}</p>
                    </div>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-2 border-b border-gray-200 px-2 shrink-0">
                    <button
                        onClick={() => setActiveTab('checklist')}
                        className={`flex items-center gap-2 px-4 py-2 border-b-2 font-medium text-sm transition-colors ${
                            activeTab === 'checklist' ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <FileText className="h-4 w-4" />
                        Checklist ({inspection.items?.length || 0})
                    </button>
                    <button
                        onClick={() => setActiveTab('damages')}
                        className={`flex items-center gap-2 px-4 py-2 border-b-2 font-medium text-sm transition-colors ${
                            activeTab === 'damages' ? 'border-red-600 text-red-700' : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <ShieldAlert className="h-4 w-4" />
                        Damages/Issues ({inspection.damages?.length || 0})
                    </button>
                    <button
                        onClick={() => setActiveTab('photos')}
                        className={`flex items-center gap-2 px-4 py-2 border-b-2 font-medium text-sm transition-colors ${
                            activeTab === 'photos' ? 'border-primary-600 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        <ImageIcon className="h-4 w-4" />
                        Photos ({inspection.photos?.length || 0})
                    </button>
                </div>

                {/* Tab Content (Scrollable) */}
                <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50 min-h-0">
                    {activeTab === 'checklist' && (
                        <ChecklistPanel 
                            inspectionId={inspectionId}
                            items={inspection.items || []}
                            onUpdated={loadInspection}
                            onReportDamage={handleReportDamage}
                        />
                    )}

                    {activeTab === 'damages' && (
                        <div className="space-y-4">
                            <div className="flex justify-end">
                                <Button size="sm" variant="outline" onClick={() => handleReportDamage(null)}>
                                    <ShieldAlert className="h-4 w-4 mr-2" /> Report General Issue
                                </Button>
                            </div>
                            
                            {inspection.damages?.length === 0 ? (
                                <div className="text-center py-10 text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
                                    No damages or issues reported for this inspection.
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {inspection.damages.map(damage => (
                                        <div key={damage.id} className="bg-white p-4 rounded-xl border border-red-200 shadow-xs relative overflow-hidden">
                                            <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                                            <div className="flex justify-between items-start mb-2 pl-2">
                                                <span className="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded-md">
                                                    {damage.severity} Severity
                                                </span>
                                                <span className="text-xs font-medium text-gray-500">
                                                    {new Date(damage.created_at).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-800 font-medium pl-2 mb-3">
                                                {damage.description}
                                            </p>
                                            
                                            {damage.maintenance_request && (
                                                <div className="mt-3 pt-3 border-t border-gray-100 pl-2">
                                                    <p className="text-xs text-gray-500 mb-1">Linked Maintenance Ticket:</p>
                                                    <div className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border border-gray-200">
                                                        <span className="text-xs font-medium text-gray-700 truncate max-w-[70%]">
                                                            {damage.maintenance_request.title}
                                                        </span>
                                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800">
                                                            {damage.maintenance_request.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'photos' && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-200">
                                <div>
                                    <h4 className="font-bold text-gray-900">Inspection Photos</h4>
                                    <p className="text-sm text-gray-500">Upload condition photos (Max 10MB each)</p>
                                </div>
                                <div>
                                    <input 
                                        type="file" 
                                        id="photo-upload" 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={handlePhotoUpload}
                                        disabled={uploadingPhoto}
                                    />
                                    <label 
                                        htmlFor="photo-upload"
                                        className={`flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer ${uploadingPhoto ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                        <Upload className={`h-4 w-4 ${uploadingPhoto ? 'animate-bounce' : ''}`} />
                                        {uploadingPhoto ? 'Uploading...' : 'Upload Photo'}
                                    </label>
                                </div>
                            </div>

                            {inspection.photos?.length === 0 ? (
                                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300">
                                    <ImageIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500 font-medium">No photos uploaded yet.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                    {inspection.photos.map(photo => (
                                        <div key={photo.id} className="group relative aspect-square bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
                                            <img 
                                                src={photo.url} 
                                                alt="Inspection" 
                                                className="w-full h-full object-cover"
                                            />
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <button 
                                                    onClick={() => handleDeletePhoto(photo.id)}
                                                    className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors shadow-lg"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="flex justify-between items-center p-4 bg-white border-t border-gray-200 shrink-0">
                    <div className="text-sm text-gray-500">
                        {isCompleted && inspection.completed_date ? (
                            <span>Completed on {new Date(inspection.completed_date).toLocaleString()}</span>
                        ) : (
                            <span>Inspection in progress</span>
                        )}
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" onClick={onClose}>Close</Button>
                        {!isCompleted && (
                            <Button 
                                onClick={() => handleComplete(inspection.damages?.length > 0 ? 'needs_follow_up' : 'completed')}
                                loading={completing}
                            >
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Mark Completed
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {isDamageModalOpen && (
                <DamageFormModal 
                    isOpen={isDamageModalOpen}
                    onClose={() => setIsDamageModalOpen(false)}
                    inspectionId={inspectionId}
                    unitId={inspection.unit_id}
                    item={selectedItemForDamage}
                    onSaved={handleDamageSaved}
                    user={user}
                />
            )}
        </Modal>
    );
};

export default InspectionDetailModal;
