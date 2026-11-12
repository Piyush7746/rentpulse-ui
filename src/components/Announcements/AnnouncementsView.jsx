import React, { useState, useEffect } from 'react';
import { Megaphone, Plus, Search, Calendar, AlertTriangle, Info, Bell, Settings, Filter, Users, X } from 'lucide-react';
import Button from '../Common/Button';
import { announcementsService } from '../../backend/services/announcements';
import AnnouncementForm from './AnnouncementForm';
import Modal from '../Common/Modal';

const PRIORITY_STYLES = {
    normal: { icon: Info, bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    important: { icon: AlertTriangle, bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    emergency: { icon: Bell, bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' }
};

const AnnouncementsView = ({ isReadOnly }) => {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedAnnouncement, setSelectedAnnouncement] = useState(null);

    const loadAnnouncements = async () => {
        setLoading(true);
        try {
            const data = await announcementsService.fetchAnnouncements();
            setAnnouncements(data || []);
        } catch (error) {
            console.error('Failed to load announcements:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAnnouncements();
    }, []);

    const filtered = announcements.filter(a => 
        a.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        a.message?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <Megaphone className="h-6 w-6 text-primary-600" />
                        Announcements
                    </h2>
                    <p className="text-gray-500 text-sm">Communicate with tenants across your portfolio</p>
                </div>
                {!isReadOnly && (
                    <Button onClick={() => setIsFormOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        New Announcement
                    </Button>
                )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 bg-white p-3 rounded-2xl border border-gray-200 shadow-sm">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search announcements..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500 transition-colors"
                    />
                </div>
            </div>

            {loading ? (
                <div className="p-12 text-center text-gray-500">Loading announcements...</div>
            ) : filtered.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-gray-200">
                    <Megaphone className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-lg font-bold text-gray-900">No Announcements</h3>
                    <p className="text-gray-500 mt-1">Send a message to a building, floor, or entire property.</p>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden divide-y divide-gray-100">
                    {filtered.map(a => {
                        const style = PRIORITY_STYLES[a.priority] || PRIORITY_STYLES.normal;
                        const PriorityIcon = style.icon;
                        const isScheduled = a.status === 'scheduled';
                        
                        return (
                            <div key={a.id} className="p-5 hover:bg-gray-50 transition-colors cursor-pointer group" onClick={() => setSelectedAnnouncement(a)}>
                                <div className="flex justify-between items-start mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-xl border ${style.bg} ${style.border} ${style.text}`}>
                                            <PriorityIcon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 group-hover:text-primary-600 transition-colors">
                                                {a.title}
                                            </h4>
                                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                                <span className="capitalize">{a.category}</span>
                                                <span>•</span>
                                                <span className="capitalize">{a.audience_type}</span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-3 h-3" />
                                                    {new Date(a.publish_date).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-end gap-1">
                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${isScheduled ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'}`}>
                                            {a.status}
                                        </span>
                                        <div className="flex items-center gap-1 text-xs text-gray-500">
                                            <Users className="w-3 h-3" />
                                            {a.read_recipients || 0} / {a.total_recipients || 0} read
                                        </div>
                                    </div>
                                </div>
                                <p className="text-sm text-gray-600 line-clamp-2 ml-14">{a.message}</p>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Form Modal */}
            <Modal
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                title="Create Announcement"
                size="xl"
            >
                <AnnouncementForm 
                    onSave={() => {
                        setIsFormOpen(false);
                        loadAnnouncements();
                    }}
                    onCancel={() => setIsFormOpen(false)}
                />
            </Modal>

            {/* Detail View Modal */}
            {selectedAnnouncement && (
                <Modal
                    isOpen={!!selectedAnnouncement}
                    onClose={() => setSelectedAnnouncement(null)}
                    title="Announcement Details"
                >
                    <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{selectedAnnouncement.title}</h3>
                                <p className="text-sm text-gray-500 capitalize">{selectedAnnouncement.priority} Priority • {selectedAnnouncement.category}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-semibold text-gray-700">{selectedAnnouncement.total_recipients || 0} Recipients</p>
                                <p className="text-xs text-gray-500">{selectedAnnouncement.read_recipients || 0} Read</p>
                            </div>
                        </div>
                        <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                            {selectedAnnouncement.message}
                        </div>
                        <div className="pt-4 border-t border-gray-100 grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="block text-gray-500 text-xs font-semibold mb-1">Target Audience</span>
                                <span className="capitalize font-medium text-gray-900">{selectedAnnouncement.audience_type}</span>
                            </div>
                            <div>
                                <span className="block text-gray-500 text-xs font-semibold mb-1">Publish Date</span>
                                <span className="font-medium text-gray-900">{new Date(selectedAnnouncement.publish_date).toLocaleString()}</span>
                            </div>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default AnnouncementsView;
