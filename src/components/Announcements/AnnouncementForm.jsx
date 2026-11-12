import React, { useState, useEffect } from 'react';
import { Send, Clock, AlertTriangle, Info, Calendar } from 'lucide-react';
import Button from '../Common/Button';
import { propertiesService } from '../../backend/services/properties';
import { unitsService } from '../../backend/services/units';
import { announcementsService } from '../../backend/services/announcements';
import { useAuth } from '../../contexts/AuthContext';

const AnnouncementForm = ({ onSave, onCancel, initialData = {} }) => {
    const { user } = useAuth();
    const [title, setTitle] = useState(initialData.title || '');
    const [message, setMessage] = useState(initialData.message || '');
    const [priority, setPriority] = useState(initialData.priority || 'normal');
    const [category, setCategory] = useState(initialData.category || 'general');
    const [audienceType, setAudienceType] = useState(initialData.audience_type || 'organization');
    const [audienceTargets, setAudienceTargets] = useState(initialData.audience_targets || {});
    
    const [scheduleType, setScheduleType] = useState('now');
    const [publishDate, setPublishDate] = useState('');
    
    const [properties, setProperties] = useState([]);
    const [buildings, setBuildings] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadProperties = async () => {
            try {
                const data = await propertiesService.fetchProperties({
                    userId: user?.id,
                    limit: 200,
                    searchTerm: ''
                });
                // API returns { items: [...], count, page, ... }
                const list = Array.isArray(data) ? data : (data?.items || data?.properties || []);
                setProperties(list);
            } catch (err) {
                console.error(err);
            }
        };
        loadProperties();
    }, [user?.id]);

    useEffect(() => {
        const loadBuildings = async () => {
            if (audienceTargets.propertyId) {
                try {
                    const data = await unitsService.getUnitOverview(audienceTargets.propertyId);
                    setBuildings(data?.buildings || []);
                } catch (err) {
                    console.error(err);
                }
            } else {
                setBuildings([]);
            }
        };
        if (['building', 'floor'].includes(audienceType)) {
            loadBuildings();
        }
    }, [audienceTargets.propertyId, audienceType]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            const data = {
                title,
                message,
                priority,
                category,
                audience_type: audienceType,
                audience_targets: audienceTargets,
                publish_date: scheduleType === 'scheduled' && publishDate ? new Date(publishDate).toISOString() : null
            };
            await announcementsService.createAnnouncement(data);
            onSave();
        } catch (err) {
            setError(err.message || 'Failed to create announcement');
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="p-3 bg-red-50 text-red-700 rounded-lg border border-red-200 text-sm">
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4 md:col-span-2">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                            placeholder="e.g., Water Shutoff Notice"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                        <textarea
                            required
                            rows={5}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                            placeholder="Type your announcement here..."
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    >
                        <option value="normal">Normal</option>
                        <option value="important">Important</option>
                        <option value="emergency">Emergency</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                    >
                        <option value="general">General</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="emergency">Emergency</option>
                        <option value="parking">Parking</option>
                        <option value="inspection">Inspection</option>
                        <option value="utilities">Utilities</option>
                        <option value="community_event">Community Event</option>
                    </select>
                </div>

                <div className="md:col-span-2 space-y-4 pt-4 border-t border-gray-100">
                    <h4 className="font-semibold text-gray-900">Audience Targeting</h4>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
                        <select
                            value={audienceType}
                            onChange={(e) => {
                                setAudienceType(e.target.value);
                                setAudienceTargets({});
                            }}
                            className="w-full md:w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                        >
                            <option value="organization">Entire Organization (All Properties)</option>
                            <option value="property">Specific Property</option>
                            <option value="building">Specific Building</option>
                            <option value="floor">Specific Floor</option>
                        </select>
                    </div>

                    {['property', 'building', 'floor'].includes(audienceType) && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Property</label>
                            <select
                                required
                                value={audienceTargets.propertyId || ''}
                                onChange={(e) => setAudienceTargets({ ...audienceTargets, propertyId: e.target.value, buildingId: null, floorNumber: null })}
                                className="w-full md:w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="">-- Select Property --</option>
                                {properties.map(p => (
                                    <option key={p.id} value={p.id}>{p.title}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {['building', 'floor'].includes(audienceType) && audienceTargets.propertyId && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Building</label>
                            <select
                                required
                                value={audienceTargets.buildingId || ''}
                                onChange={(e) => setAudienceTargets({ ...audienceTargets, buildingId: e.target.value, floorNumber: null })}
                                className="w-full md:w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="">-- Select Building --</option>
                                {buildings.map(b => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {audienceType === 'floor' && audienceTargets.buildingId && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Select Floor</label>
                            <select
                                required
                                value={audienceTargets.floorNumber || ''}
                                onChange={(e) => setAudienceTargets({ ...audienceTargets, floorNumber: e.target.value })}
                                className="w-full md:w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                            >
                                <option value="">-- Select Floor --</option>
                                {buildings.find(b => b.id === audienceTargets.buildingId)?.floors?.map(f => (
                                    <option key={f.floor_number} value={f.floor_number}>Floor {f.floor_number}</option>
                                ))}
                            </select>
                        </div>
                    )}
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                        <Info className="w-3.5 h-3.5" />
                        Announcement will only be sent to tenants with active leases in occupied units. Vacant units are skipped.
                    </p>
                </div>

                <div className="md:col-span-2 space-y-4 pt-4 border-t border-gray-100">
                    <h4 className="font-semibold text-gray-900">Scheduling</h4>
                    <div className="flex gap-4">
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input type="radio" checked={scheduleType === 'now'} onChange={() => setScheduleType('now')} className="text-primary-600 focus:ring-primary-500" />
                            Send Immediately
                        </label>
                        <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input type="radio" checked={scheduleType === 'scheduled'} onChange={() => setScheduleType('scheduled')} className="text-primary-600 focus:ring-primary-500" />
                            Schedule for Later
                        </label>
                    </div>

                    {scheduleType === 'scheduled' && (
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-400" />
                            <input
                                type="datetime-local"
                                required
                                value={publishDate}
                                onChange={(e) => setPublishDate(e.target.value)}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                            />
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-gray-100">
                <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={submitting}>
                    {submitting ? 'Sending...' : scheduleType === 'scheduled' ? 'Schedule' : 'Publish Now'}
                </Button>
            </div>
        </form>
    );
};

export default AnnouncementForm;
