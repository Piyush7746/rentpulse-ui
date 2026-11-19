import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Send, User, Calendar, Loader2, RefreshCw, ChevronRight, Home, ListOrdered, GripVertical, X, Trash2, MessageSquare, Save, ChevronDown, ChevronUp, AlertTriangle, Zap, DollarSign, Bell, BellOff, Check } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { API_URL } from '../../config/api';
import { showSuccessMessage, showErrorMessage } from '../../state/ui';
import { fetchWithAuth } from '../../backend/apiUtils';
import { format, parseISO, addDays, isAfter, parseISO as parse } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';

const DEFAULT_TEMPLATES = {
    monday_message: "Hi {name},\n\nIt is your turn to do the house chores this week! 🧹\n\nPlease ensure the common areas (kitchen, living room, and shared spaces) are kept clean and tidy.\n\nThank you so much for your cooperation and for helping keep the house in great shape! ✨",
    thursday_message: "Hi {name},\n\nThis is a friendly reminder to take the garbage and recycling bins out to the curb tonight! 🗑️\n\nTomorrow (Friday) morning is collection day, so please make sure they are out in time.\n\nThank you for your help! 🏠",
    electric_message: "Hi {name},\n\nThis is a friendly reminder that the electric bill for this month is due soon! ⚡\n\nPlease ensure your portion is paid on time to avoid any service disruption.\n\nThank you for your cooperation! 🏠",
    rent_reminder_message: "Hi {name},\n\nThis is a friendly reminder that rent for this month is due at the end of the month! 🏠💰\n\nPlease ensure your payment is made on time to avoid any late fees.\n\nThank you for your cooperation!"
};

const RemindersView = ({ properties, leases, tenants, isReadOnly, dispatch }) => {
    const { user } = useAuth();
    const [selectedPropertyId, setSelectedPropertyId] = useState('');
    const [schedule, setSchedule] = useState([]);
    const [loadingSchedule, setLoadingSchedule] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [savingId, setSavingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);
    const [deletingAll, setDeletingAll] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [selectedTenantId, setSelectedTenantId] = useState('');
    const [customMessage, setCustomMessage] = useState('');
    const [manualChannel, setManualChannel] = useState('email');
    const [isSending, setIsSending] = useState(false);
    const [isSendingTest, setIsSendingTest] = useState(null);
    const [isTriggeringCron, setIsTriggeringCron] = useState(null);
    const [isSendingElectric, setIsSendingElectric] = useState(false);
    const [sequence, setSequence] = useState([]);

    // Message templates
    const [templates, setTemplates] = useState(DEFAULT_TEMPLATES);
    const [showMessages, setShowMessages] = useState(false);
    const [editingTemplates, setEditingTemplates] = useState(false);
    const [tempTemplates, setTempTemplates] = useState({});
    const [savingTemplates, setSavingTemplates] = useState(false);

    // Rent reminder schedule
    const [rentSchedule, setRentSchedule] = useState({ is_enabled: false, send_day_of_month: 28 });
    const [loadingRentSchedule, setLoadingRentSchedule] = useState(false);
    const [savingRentSchedule, setSavingRentSchedule] = useState(false);
    const [isSendingRent, setIsSendingRent] = useState(false);
    const [isSendingRentTest, setIsSendingRentTest] = useState(false);
    const [showRentSection, setShowRentSection] = useState(false);

    // Initial property selection
    useEffect(() => {
        if (properties?.length > 0 && !selectedPropertyId) {
            setSelectedPropertyId(properties[0].id);
        }
    }, [properties, selectedPropertyId]);

    // Active tenants for selected property
    const propertyActiveTenants = useMemo(() => {
        if (!selectedPropertyId || !leases || !tenants) return [];
        const activeLeases = leases.filter(l => l.property_id === selectedPropertyId && l.status === 'active');
        const activeTenantIds = new Set(activeLeases.map(l => l.tenant_id));
        return tenants
            .filter(t => t.status !== 'past' && activeTenantIds.has(t.id))
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [selectedPropertyId, leases, tenants]);

    // Only reset sequence when property changes
    const initializedForProperty = useRef(null);
    useEffect(() => {
        if (selectedPropertyId && selectedPropertyId !== initializedForProperty.current) {
            initializedForProperty.current = selectedPropertyId;
            setSequence([...propertyActiveTenants]);
        }
    }, [selectedPropertyId, propertyActiveTenants]);

    // Current week start (Monday)
    const currentWeekStart = useMemo(() => {
        const now = new Date();
        const day = now.getDay();
        const diff = now.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(now.setDate(diff));
        return format(monday, 'yyyy-MM-dd');
    }, []);

    // Fetch schedule
    const fetchSchedule = useCallback(async () => {
        if (!selectedPropertyId) return;
        try {
            setLoadingSchedule(true);
            const res = await fetchWithAuth(`${API_URL}/reminders/schedule?propertyId=${selectedPropertyId}`);
            const data = await res.json();
            if (data.success) setSchedule(data.data || []);
        } catch (error) {
            console.error('Failed to fetch schedule:', error);
        } finally {
            setLoadingSchedule(false);
        }
    }, [selectedPropertyId]);

    useEffect(() => { fetchSchedule(); }, [fetchSchedule]);

    // Fetch templates
    useEffect(() => {
        const loadTemplates = async () => {
            try {
                const res = await fetchWithAuth(`${API_URL}/reminders/templates`);
                const data = await res.json();
                if (data.success && data.data) {
                    setTemplates(data.data);
                    setTempTemplates(data.data);
                }
            } catch (e) {
                console.error('Failed to load templates', e);
            }
        };
        loadTemplates();
    }, []);

    // Drag and Drop Sequence
    const onDragEnd = (result) => {
        if (!result.destination || isReadOnly) return;
        const items = Array.from(sequence);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);
        setSequence(items);
    };

    // Remove tenant from sequence builder
    const removeTenant = (tenantId) => {
        setSequence(prev => prev.filter(t => t.id !== tenantId));
    };

    // Generate schedule
    const handleGenerate = async () => {
        if (isReadOnly || !selectedPropertyId || sequence.length === 0) return;
        try {
            setGenerating(true);
            const res = await fetchWithAuth(`${API_URL}/reminders/schedule/generate`, {
                method: 'POST',
                body: JSON.stringify({ propertyId: selectedPropertyId, sequence: sequence.map(t => t.id) })
            });
            const data = await res.json();
            if (data.success) {
                setSchedule(data.data || []);
                dispatch(showSuccessMessage('12-week schedule generated!'));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to generate schedule'));
            }
        } catch (error) {
            dispatch(showErrorMessage('Error generating schedule'));
        } finally {
            setGenerating(false);
        }
    };

    // Update individual week
    const handleChangeTenant = async (id, tenantId) => {
        if (isReadOnly) return;
        try {
            setSavingId(id);
            const res = await fetchWithAuth(`${API_URL}/reminders/schedule/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ tenant_id: tenantId })
            });
            const data = await res.json();
            if (data.success) {
                setSchedule(prev => prev.map(row => row.id === id ? data.data : row));
                dispatch(showSuccessMessage('Week updated!'));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to update'));
            }
        } catch (error) {
            dispatch(showErrorMessage('Error updating'));
        } finally {
            setSavingId(null);
        }
    };

    // Delete individual week
    const handleDeleteRow = async (id) => {
        if (isReadOnly) return;
        try {
            setDeletingId(id);
            const res = await fetchWithAuth(`${API_URL}/reminders/schedule/${id}`, {
                method: 'DELETE'
            });
            const data = await res.json();
            if (data.success) {
                setSchedule(prev => prev.filter(row => row.id !== id));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to delete'));
            }
        } catch (error) {
            dispatch(showErrorMessage('Error deleting row'));
        } finally {
            setDeletingId(null);
        }
    };

    // Clear schedule
    const handleDeleteAll = async () => {
        if (isReadOnly || !selectedPropertyId) return;
        try {
            setDeletingAll(true);
            const res = await fetchWithAuth(`${API_URL}/reminders/schedule?propertyId=${selectedPropertyId}`, {
                method: 'DELETE'
            });
            const data = await res.json();
            if (data.success) {
                setSchedule([]);
                setShowDeleteConfirm(false);
                dispatch(showSuccessMessage('Schedule cleared!'));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to delete schedule'));
            }
        } catch (error) {
            dispatch(showErrorMessage('Error deleting schedule'));
        } finally {
            setDeletingAll(false);
        }
    };

    // Save templates
    const handleSaveTemplates = async () => {
        try {
            setSavingTemplates(true);
            const res = await fetchWithAuth(`${API_URL}/reminders/templates`, {
                method: 'PUT',
                body: JSON.stringify(tempTemplates)
            });
            const data = await res.json();
            if (data.success) {
                setTemplates(tempTemplates);
                setEditingTemplates(false);
                dispatch(showSuccessMessage('Message templates saved!'));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to save templates'));
            }
        } catch (e) {
            dispatch(showErrorMessage('Error saving templates'));
        } finally {
            setSavingTemplates(false);
        }
    };

    // Test templates
    const handleSendTest = async (type) => {
        if (!user?.email) {
            dispatch(showErrorMessage('User email not found. Please log in again.'));
            return;
        }

        const templateText = editingTemplates
            ? tempTemplates[`${type}_message`]
            : templates[`${type}_message`];

        if (!templateText) {
            dispatch(showErrorMessage('Template message cannot be empty.'));
            return;
        }

        // Replace {name} with mock name
        const mockName = user.user_metadata?.name || 'John Doe';
        const formattedMessage = templateText.replace(/{name}/g, mockName);

        const subject = type === 'monday'
            ? 'Test: House Chores 🏠'
            : type === 'electric'
            ? 'Test: Electric Bill Reminder ⚡'
            : 'Test: Put Bins Out Tonight 🗑️';

        try {
            setIsSendingTest(type);
            const res = await fetchWithAuth(`${API_URL}/reminders/send`, {
                method: 'POST',
                body: JSON.stringify({
                    to: user.email,
                    message: formattedMessage,
                    subject
                })
            });
            const data = await res.json();
            if (data.success) {
                dispatch(showSuccessMessage(`Test email sent to ${user.email}!`));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to send test email'));
            }
        } catch (error) {
            dispatch(showErrorMessage('Error sending test email'));
        } finally {
            setIsSendingTest(null);
        }
    };

    // Trigger cron manually
    const handleTriggerCron = async (type) => {
        try {
            setIsTriggeringCron(type);
            const res = await fetchWithAuth(`${API_URL}/reminders/trigger/${type}`, {
                method: 'POST'
            });
            const data = await res.json();
            if (data.success) {
                dispatch(showSuccessMessage(`${type === 'monday' ? 'Monday weekly chores' : 'Thursday garbage reminder'} emails sent to all active tenants!`));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to send emails.'));
            }
        } catch (error) {
            dispatch(showErrorMessage('Error triggering emails.'));
        } finally {
            setIsTriggeringCron(null);
        }
    };

    // Send Electric Bill Reminder to all tenants of selected property
    const handleSendElectric = async () => {
        if (!selectedPropertyId) {
            dispatch(showErrorMessage('Please select a property first.'));
            return;
        }
        try {
            setIsSendingElectric(true);
            const res = await fetchWithAuth(`${API_URL}/reminders/trigger/electric`, {
                method: 'POST',
                body: JSON.stringify({ propertyId: selectedPropertyId })
            });
            const data = await res.json();
            if (data.success) {
                dispatch(showSuccessMessage(data.message || 'Electric bill reminder sent to all tenants!'));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to send electric bill reminder.'));
            }
        } catch (error) {
            dispatch(showErrorMessage('Error sending electric bill reminder.'));
        } finally {
            setIsSendingElectric(false);
        }
    };

    // Fetch rent reminder schedule for selected property
    const fetchRentSchedule = useCallback(async () => {
        if (!selectedPropertyId) return;
        try {
            setLoadingRentSchedule(true);
            const res = await fetchWithAuth(`${API_URL}/reminders/rent-schedule?propertyId=${selectedPropertyId}`);
            const data = await res.json();
            if (data.success) setRentSchedule(data.data || { is_enabled: false, send_day_of_month: 28 });
        } catch (e) {
            console.error('Failed to load rent schedule', e);
        } finally {
            setLoadingRentSchedule(false);
        }
    }, [selectedPropertyId]);

    useEffect(() => { fetchRentSchedule(); }, [fetchRentSchedule]);

    // Toggle / save rent reminder schedule
    const handleSaveRentSchedule = async (overrides = {}) => {
        if (!selectedPropertyId) return;
        try {
            setSavingRentSchedule(true);
            const payload = { propertyId: selectedPropertyId, ...rentSchedule, ...overrides };
            const res = await fetchWithAuth(`${API_URL}/reminders/rent-schedule`, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.success) {
                setRentSchedule(data.data);
                dispatch(showSuccessMessage('Rent reminder schedule saved!'));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to save rent schedule.'));
            }
        } catch (e) {
            dispatch(showErrorMessage('Error saving rent schedule.'));
        } finally {
            setSavingRentSchedule(false);
        }
    };

    // Send rent reminder now
    const handleSendRentNow = async () => {
        if (!selectedPropertyId) {
            dispatch(showErrorMessage('Please select a property first.'));
            return;
        }
        try {
            setIsSendingRent(true);
            const res = await fetchWithAuth(`${API_URL}/reminders/trigger/rent`, {
                method: 'POST',
                body: JSON.stringify({ propertyId: selectedPropertyId })
            });
            const data = await res.json();
            if (data.success) {
                dispatch(showSuccessMessage(data.message || 'Rent reminder sent to all tenants!'));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to send rent reminder.'));
            }
        } catch (error) {
            dispatch(showErrorMessage('Error sending rent reminder.'));
        } finally {
            setIsSendingRent(false);
        }
    };

    // Test rent reminder email to self
    const handleSendRentTest = async () => {
        if (!user?.email) {
            dispatch(showErrorMessage('User email not found.'));
            return;
        }
        const templateText = editingTemplates
            ? tempTemplates.rent_reminder_message
            : templates.rent_reminder_message;
        const mockName = user.user_metadata?.name || 'John Doe';
        const formattedMessage = (templateText || DEFAULT_TEMPLATES.rent_reminder_message).replace(/{name}/g, mockName);
        try {
            setIsSendingRentTest(true);
            const res = await fetchWithAuth(`${API_URL}/reminders/send`, {
                method: 'POST',
                body: JSON.stringify({ to: user.email, message: formattedMessage, subject: 'Test: Rent Reminder 🏠💰' })
            });
            const data = await res.json();
            if (data.success) {
                dispatch(showSuccessMessage(`Test email sent to ${user.email}!`));
            } else {
                dispatch(showErrorMessage(data.error || 'Failed to send test email.'));
            }
        } catch (error) {
            dispatch(showErrorMessage('Error sending test email.'));
        } finally {
            setIsSendingRentTest(false);
        }
    };

    // Manual Email / SMS
    const handleSendManual = async (e) => {
        e.preventDefault();
        if (isReadOnly || !selectedTenantId || !customMessage) return;
        const tenant = propertyActiveTenants.find(t => t.id === selectedTenantId);
        const isSms = manualChannel === 'sms';
        if (isSms ? !tenant?.phone : !tenant?.email) {
            dispatch(showErrorMessage(`Selected tenant has no ${isSms ? 'phone number' : 'email address'}.`));
            return;
        }
        const label = isSms ? 'Text message' : 'Email';
        try {
            setIsSending(true);
            const res = await fetchWithAuth(`${API_URL}/reminders/send`, {
                method: 'POST',
                body: JSON.stringify(isSms
                    ? { tenantId: tenant.id, channel: 'sms', message: customMessage }
                    : { tenantId: tenant.id, channel: 'email', message: customMessage, subject: 'House Reminder 🔔' })
            });
            const data = await res.json();
            if (data.success) {
                dispatch(showSuccessMessage(`${label} sent to ${tenant.name}!`));
                setCustomMessage('');
            } else {
                dispatch(showErrorMessage(data.error || `Failed to send ${label.toLowerCase()}`));
            }
        } catch (error) {
            dispatch(showErrorMessage(`Error sending ${label.toLowerCase()}`));
        } finally {
            setIsSending(false);
        }
    };

    const currentWeekEntry = schedule.find(w => w.week_start_date === currentWeekStart);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-display font-bold text-slate-900">Email Reminders</h1>
                    <p className="mt-1 text-sm text-slate-500">Manage weekly chore schedules and send reminders.</p>
                </div>
                <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm min-w-[250px]">
                    <Home className="h-4 w-4 text-slate-400 flex-shrink-0" />
                    <select
                        className="flex-1 text-sm font-medium text-slate-700 bg-transparent border-none focus:ring-0 cursor-pointer"
                        value={selectedPropertyId}
                        onChange={(e) => setSelectedPropertyId(e.target.value)}
                    >
                        {properties?.map(p => (
                            <option key={p.id} value={p.id}>{p.title || p.address}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Current Week Banner */}
            <div className={`rounded-2xl p-5 border-2 ${currentWeekEntry ? 'bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200' : 'bg-slate-50 border-slate-200'}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-xl shadow-sm">
                            <Calendar className="h-5 w-5 text-indigo-500" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">This Week's Chores</p>
                            {currentWeekEntry ? (
                                <div className="flex items-center gap-2 mt-0.5">
                                    <User className="h-4 w-4 text-slate-500" />
                                    <span className="text-lg font-bold text-slate-800">{currentWeekEntry.tenants?.name || 'Unknown'}</span>
                                    {!currentWeekEntry.tenants?.email && (
                                        <span className="text-xs text-red-400 bg-red-50 px-2 py-0.5 rounded-full">No email</span>
                                    )}
                                </div>
                            ) : (
                                <p className="text-slate-500 mt-0.5">No one assigned — generate a schedule below.</p>
                            )}
                        </div>
                    </div>
                    <div className="flex flex-col gap-1 text-xs text-slate-500">
                        <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-blue-400 flex-shrink-0"></span>Monday 10:00 AM — Weekly Assignment</div>
                        <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-green-400 flex-shrink-0"></span>Thursday 6:00 PM — Garbage Reminder</div>
                    </div>
                </div>
            </div>

            {/* Message Templates Editor */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <button
                    onClick={() => { setShowMessages(v => !v); setTempTemplates(templates); setEditingTemplates(false); }}
                    className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-50 transition-colors"
                >
                    <div className="flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-indigo-500" />
                        <div>
                            <p className="text-sm font-semibold text-slate-800">Automated Message Templates</p>
                            <p className="text-xs text-slate-500">View and edit the messages sent automatically each week.</p>
                        </div>
                    </div>
                    {showMessages ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                </button>

                {showMessages && (
                    <div className="border-t border-slate-100 px-6 py-5 space-y-4 bg-slate-50/50">
                        <div className="text-xs text-indigo-600 bg-indigo-50 px-3 py-2 rounded-lg font-medium">
                            Tip: Use <code className="bg-indigo-100 px-1 rounded">{'{name}'}</code> where the tenant's name should appear.
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-xs font-semibold text-blue-600 uppercase tracking-wider">
                                    📅 Monday — Weekly Assignment
                                </label>
                                <div className="flex gap-2">
                                    {!isReadOnly && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => handleSendTest('monday')}
                                                disabled={isSendingTest === 'monday'}
                                                className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 border border-blue-200 shadow-sm disabled:opacity-50"
                                            >
                                                {isSendingTest === 'monday' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                                                Test Email
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleTriggerCron('monday')}
                                                disabled={isTriggeringCron === 'monday'}
                                                className="text-xs font-medium text-slate-600 hover:text-slate-700 hover:bg-slate-50 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 border border-slate-200 shadow-sm disabled:opacity-50"
                                            >
                                                {isTriggeringCron === 'monday' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                                                Send to All Tenants Now
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            <textarea
                                rows={6}
                                disabled={!editingTemplates || isReadOnly}
                                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300 transition-all resize-none disabled:bg-slate-50 disabled:text-slate-500"
                                value={editingTemplates ? tempTemplates.monday_message : templates.monday_message}
                                onChange={(e) => setTempTemplates(prev => ({ ...prev, monday_message: e.target.value }))}
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-xs font-semibold text-green-600 uppercase tracking-wider">
                                    🗑️ Thursday — Garbage Reminder
                                </label>
                                <div className="flex gap-2">
                                    {!isReadOnly && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => handleSendTest('thursday')}
                                                disabled={isSendingTest === 'thursday'}
                                                className="text-xs font-medium text-green-600 hover:text-green-700 hover:bg-green-50 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 border border-green-200 shadow-sm disabled:opacity-50"
                                            >
                                                {isSendingTest === 'thursday' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                                                Test Email
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleTriggerCron('thursday')}
                                                disabled={isTriggeringCron === 'thursday'}
                                                className="text-xs font-medium text-slate-600 hover:text-slate-700 hover:bg-slate-50 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 border border-slate-200 shadow-sm disabled:opacity-50"
                                            >
                                                {isTriggeringCron === 'thursday' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                                                Send to All Tenants Now
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            <textarea
                                rows={6}
                                disabled={!editingTemplates || isReadOnly}
                                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-300 transition-all resize-none disabled:bg-slate-50 disabled:text-slate-500"
                                value={editingTemplates ? tempTemplates.thursday_message : templates.thursday_message}
                                onChange={(e) => setTempTemplates(prev => ({ ...prev, thursday_message: e.target.value }))}
                            />
                        </div>

                        {/* Electric Bill Reminder */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-xs font-semibold text-yellow-600 uppercase tracking-wider">
                                    ⚡ Electric Bill Reminder
                                </label>
                                <div className="flex gap-2">
                                    {!isReadOnly && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={() => handleSendTest('electric')}
                                                disabled={isSendingTest === 'electric'}
                                                className="text-xs font-medium text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 border border-yellow-200 shadow-sm disabled:opacity-50"
                                            >
                                                {isSendingTest === 'electric' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                                                Test Email
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleSendElectric}
                                                disabled={isSendingElectric || !selectedPropertyId}
                                                className="text-xs font-medium text-slate-600 hover:text-slate-700 hover:bg-slate-50 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 border border-slate-200 shadow-sm disabled:opacity-50"
                                            >
                                                {isSendingElectric ? <Loader2 className="h-3 w-3 animate-spin" /> : <Zap className="h-3 w-3" />}
                                                Send to All Tenants Now
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            <textarea
                                rows={5}
                                disabled={!editingTemplates || isReadOnly}
                                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-yellow-300 transition-all resize-none disabled:bg-slate-50 disabled:text-slate-500"
                                value={editingTemplates ? (tempTemplates.electric_message ?? DEFAULT_TEMPLATES.electric_message) : (templates.electric_message ?? DEFAULT_TEMPLATES.electric_message)}
                                onChange={(e) => setTempTemplates(prev => ({ ...prev, electric_message: e.target.value }))}
                            />
                            <p className="text-xs text-slate-400 mt-1">📌 This email is sent to <strong>all active tenants</strong> of the selected property plus you as the landlord.</p>
                        </div>

                        {/* Rent Reminder */}
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-xs font-semibold text-emerald-600 uppercase tracking-wider">
                                    🏠💰 Monthly Rent Reminder
                                </label>
                                <div className="flex gap-2">
                                    {!isReadOnly && (
                                        <>
                                            <button
                                                type="button"
                                                onClick={handleSendRentTest}
                                                disabled={isSendingRentTest}
                                                className="text-xs font-medium text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 border border-emerald-200 shadow-sm disabled:opacity-50"
                                            >
                                                {isSendingRentTest ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
                                                Test Email
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleSendRentNow}
                                                disabled={isSendingRent || !selectedPropertyId}
                                                className="text-xs font-medium text-slate-600 hover:text-slate-700 hover:bg-slate-50 px-2.5 py-1 rounded-lg transition-all flex items-center gap-1.5 border border-slate-200 shadow-sm disabled:opacity-50"
                                            >
                                                {isSendingRent ? <Loader2 className="h-3 w-3 animate-spin" /> : <DollarSign className="h-3 w-3" />}
                                                Send to All Tenants Now
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                            <textarea
                                rows={5}
                                disabled={!editingTemplates || isReadOnly}
                                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-300 transition-all resize-none disabled:bg-slate-50 disabled:text-slate-500"
                                value={editingTemplates ? (tempTemplates.rent_reminder_message ?? DEFAULT_TEMPLATES.rent_reminder_message) : (templates.rent_reminder_message ?? DEFAULT_TEMPLATES.rent_reminder_message)}
                                onChange={(e) => setTempTemplates(prev => ({ ...prev, rent_reminder_message: e.target.value }))}
                            />
                            <p className="text-xs text-slate-400 mt-1">📌 This email is sent to <strong>all active tenants</strong> of the selected property. Schedule it below to send automatically each month.</p>
                        </div>

                        {!isReadOnly && (
                            <div className="flex gap-2 justify-end items-center">
                                {editingTemplates ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => setTempTemplates(DEFAULT_TEMPLATES)}
                                            className="mr-auto text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 px-3 py-2 rounded-xl transition-all"
                                        >
                                            Reset to Defaults
                                        </button>
                                        <button onClick={() => setEditingTemplates(false)} className="px-4 py-2 text-sm text-slate-500 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-all">Cancel</button>
                                        <button
                                            onClick={handleSaveTemplates}
                                            disabled={savingTemplates}
                                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-all"
                                        >
                                            {savingTemplates ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                            Save Messages
                                        </button>
                                    </>
                                ) : (
                                    <button onClick={() => { setEditingTemplates(true); setTempTemplates(templates); }} className="px-4 py-2 text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-xl transition-all">
                                        Edit Messages
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {/* Sequence Builder */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
                            <div className="flex items-center gap-2">
                                <ListOrdered className="h-5 w-5 text-indigo-500" />
                                <div>
                                    <h2 className="text-base font-semibold text-slate-800">Sequence Builder</h2>
                                    <p className="text-xs text-slate-500">Drag to reorder. Click ✕ to exclude a tenant.</p>
                                </div>
                            </div>
                            <div className="flex gap-2 items-center">
                                {sequence.length < propertyActiveTenants.length && (
                                    <button onClick={() => setSequence([...propertyActiveTenants])} className="text-xs text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 px-3 py-1.5 rounded-xl transition-all">
                                        Reset
                                    </button>
                                )}
                                <button
                                    onClick={handleGenerate}
                                    disabled={isReadOnly || generating || sequence.length === 0}
                                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-all"
                                >
                                    {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                                    Generate
                                </button>
                            </div>
                        </div>

                        {sequence.length === 0 ? (
                            <div className="p-8 flex flex-col items-center text-center">
                                <User className="h-8 w-8 text-slate-200 mb-2" />
                                <p className="text-sm text-slate-500">No tenants in sequence</p>
                                {propertyActiveTenants.length > 0 && (
                                    <button onClick={() => setSequence([...propertyActiveTenants])} className="mt-2 text-xs text-indigo-600 font-medium">Add all back</button>
                                )}
                            </div>
                        ) : (
                            <div className="p-3 bg-slate-50">
                                <DragDropContext onDragEnd={onDragEnd}>
                                    <Droppable droppableId="seq">
                                        {(provided) => (
                                            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                                {sequence.map((tenant, index) => (
                                                    <Draggable key={tenant.id} draggableId={tenant.id} index={index} isDragDisabled={isReadOnly}>
                                                        {(provided, snapshot) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                className={`flex items-center justify-between px-3 py-2.5 rounded-xl border shadow-sm bg-white transition-all ${snapshot.isDragging ? 'border-indigo-200 shadow-md ring-1 ring-indigo-200' : 'border-slate-200'}`}
                                                            >
                                                                <div className="flex items-center gap-3">
                                                                    <div {...provided.dragHandleProps} className={`text-slate-300 hover:text-indigo-400 ${isReadOnly ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing'}`}>
                                                                        <GripVertical className="h-4 w-4" />
                                                                    </div>
                                                                    <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-xs font-bold">{index + 1}</span>
                                                                    <span className="text-sm font-medium text-slate-700">{tenant.name}</span>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onPointerDown={(e) => e.stopPropagation()}
                                                                    onMouseDown={(e) => e.stopPropagation()}
                                                                    onClick={(e) => { e.stopPropagation(); e.preventDefault(); removeTenant(tenant.id); }}
                                                                    disabled={isReadOnly}
                                                                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg disabled:opacity-30 transition-all"
                                                                >
                                                                    <X className="h-3.5 w-3.5" />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))}
                                                {provided.placeholder}
                                            </div>
                                        )}
                                    </Droppable>
                                </DragDropContext>
                            </div>
                        )}
                    </div>

                    {/* Schedule Table */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                            <div className="flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-indigo-500" />
                                <h2 className="text-base font-semibold text-slate-800">Saved Schedule</h2>
                                {schedule.length > 0 && <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{schedule.length} weeks</span>}
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={fetchSchedule} disabled={loadingSchedule} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-all disabled:opacity-50">
                                    <RefreshCw className={`h-4 w-4 ${loadingSchedule ? 'animate-spin' : ''}`} />
                                </button>
                                {schedule.length > 0 && !isReadOnly && (
                                    <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all">
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Clear All
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Delete all confirm */}
                        {showDeleteConfirm && (
                            <div className="mx-4 my-3 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                                <AlertTriangle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-red-700">Delete the entire schedule?</p>
                                    <p className="text-xs text-red-500 mt-0.5">This will remove all {schedule.length} weeks. You can regenerate it later.</p>
                                    <div className="flex gap-2 mt-3">
                                        <button onClick={() => setShowDeleteConfirm(false)} className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 border border-slate-200 bg-white rounded-lg transition-all">Cancel</button>
                                        <button onClick={handleDeleteAll} disabled={deletingAll} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-all">
                                            {deletingAll ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                                            Yes, Delete All
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {loadingSchedule ? (
                            <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 text-indigo-400 animate-spin" /></div>
                        ) : schedule.length === 0 ? (
                            <div className="flex flex-col items-center py-14 text-center px-6">
                                <Calendar className="h-8 w-8 text-slate-200 mb-3" />
                                <p className="text-slate-600 font-medium">No schedule saved yet</p>
                                <p className="text-slate-400 text-sm mt-1">Set your sequence above and click Generate.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-50">
                                {schedule.map((week) => {
                                    const isCurrentWeek = week.week_start_date === currentWeekStart;
                                    const isPast = week.week_start_date < currentWeekStart;
                                    const weekEnd = format(addDays(parseISO(week.week_start_date), 6), 'MMM d');
                                    const weekStartFmt = format(parseISO(week.week_start_date), 'MMM d');
                                    const isSaving = savingId === week.id;
                                    const isDeleting = deletingId === week.id;

                                    return (
                                        <div key={week.id} className={`flex items-center justify-between px-5 py-3 transition-colors group ${isCurrentWeek ? 'bg-indigo-50/60' : isPast ? 'opacity-60 hover:opacity-80' : 'hover:bg-slate-50/50'}`}>
                                            <div className="flex items-center gap-3 min-w-0">
                                                {isCurrentWeek ? (
                                                    <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-100 text-indigo-700 rounded-full uppercase tracking-wider flex-shrink-0">Now</span>
                                                ) : isPast ? (
                                                    <span className="text-[10px] text-slate-300 flex-shrink-0">Past</span>
                                                ) : (
                                                    <ChevronRight className="h-3.5 w-3.5 text-slate-200 flex-shrink-0" />
                                                )}
                                                <span className="text-sm text-slate-500 whitespace-nowrap">{weekStartFmt} – {weekEnd}</span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {(isSaving || isDeleting) && <Loader2 className="h-4 w-4 text-indigo-400 animate-spin" />}
                                                <select
                                                    className={`text-sm font-medium rounded-xl px-3 py-1.5 border focus:outline-none focus:ring-2 focus:ring-indigo-300 transition-all ${isCurrentWeek ? 'border-indigo-200 bg-white text-indigo-700' : 'border-slate-200 bg-slate-50 text-slate-700'}`}
                                                    value={week.tenants?.id || week.tenant_id || ''}
                                                    onChange={(e) => handleChangeTenant(week.id, e.target.value)}
                                                    disabled={isReadOnly || isSaving}
                                                >
                                                    {propertyActiveTenants.map(t => (
                                                        <option key={t.id} value={t.id}>{t.name}</option>
                                                    ))}
                                                </select>
                                                {!isReadOnly && (
                                                    <button
                                                        onClick={() => handleDeleteRow(week.id)}
                                                        disabled={isDeleting}
                                                        className="p-1.5 text-slate-200 hover:text-red-400 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                                        title="Remove this week"
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>

                {/* Manual Send Card */}
                <div className="space-y-6">
                    {/* Rent Reminder Schedule Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                        <button
                            onClick={() => setShowRentSection(v => !v)}
                            className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-slate-50 transition-colors"
                        >
                            <div className="flex items-center gap-2">
                                <DollarSign className="h-5 w-5 text-emerald-500" />
                                <div>
                                    <p className="text-sm font-semibold text-slate-800">Monthly Rent Reminder Schedule</p>
                                    <p className="text-xs text-slate-500">
                                        {rentSchedule.is_enabled
                                            ? `Scheduled: sends on day ${rentSchedule.send_day_of_month} of each month`
                                            : 'Not scheduled — enable to auto-send each month'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {rentSchedule.is_enabled
                                    ? <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full uppercase tracking-wider">Active</span>
                                    : <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full uppercase tracking-wider">Off</span>
                                }
                                {showRentSection ? <ChevronUp className="h-4 w-4 text-slate-400" /> : <ChevronDown className="h-4 w-4 text-slate-400" />}
                            </div>
                        </button>

                        {showRentSection && (
                            <div className="border-t border-slate-100 px-6 py-5 space-y-4 bg-slate-50/50">
                                {loadingRentSchedule ? (
                                    <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 text-emerald-400 animate-spin" /></div>
                                ) : (
                                    <>
                                        <div className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-2.5 rounded-xl">
                                            When enabled, rent reminder emails are automatically sent to all active tenants of <strong>{properties?.find(p => p.id === selectedPropertyId)?.title || 'the selected property'}</strong> on the chosen day each month.
                                        </div>

                                        {/* Toggle */}
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-slate-700">Auto-send monthly rent reminder</p>
                                                <p className="text-xs text-slate-400">Enable to send automatically each month</p>
                                            </div>
                                            <button
                                                onClick={() => handleSaveRentSchedule({ is_enabled: !rentSchedule.is_enabled })}
                                                disabled={savingRentSchedule || isReadOnly}
                                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none disabled:opacity-50 ${
                                                    rentSchedule.is_enabled ? 'bg-emerald-500' : 'bg-slate-200'
                                                }`}
                                            >
                                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                                    rentSchedule.is_enabled ? 'translate-x-6' : 'translate-x-1'
                                                }`} />
                                            </button>
                                        </div>

                                        {/* Day Picker */}
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-2">Send on day of month</label>
                                            <div className="flex items-center gap-3">
                                                <select
                                                    className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-300 transition-all"
                                                    value={rentSchedule.send_day_of_month || 28}
                                                    onChange={(e) => setRentSchedule(prev => ({ ...prev, send_day_of_month: parseInt(e.target.value) }))}
                                                    disabled={isReadOnly}
                                                >
                                                    {[25, 26, 27, 28, 29, 30].map(d => (
                                                        <option key={d} value={d}>Day {d}{d === 28 ? ' (recommended)' : d >= 29 ? ' (end of month)' : ''}</option>
                                                    ))}
                                                </select>
                                                <button
                                                    onClick={() => handleSaveRentSchedule({})}
                                                    disabled={savingRentSchedule || isReadOnly}
                                                    className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 text-white text-xs font-medium rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all"
                                                >
                                                    {savingRentSchedule ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                                                    Save Day
                                                </button>
                                            </div>
                                            <p className="text-xs text-slate-400 mt-1.5">Days 29–30 will fall on the last available day for shorter months.</p>
                                        </div>

                                        {/* Last sent info */}
                                        {rentSchedule.last_sent_month && (
                                            <div className="flex items-center gap-2 text-xs text-slate-400 bg-white border border-slate-100 rounded-xl px-3 py-2">
                                                <Bell className="h-3.5 w-3.5 text-emerald-400" />
                                                Last auto-sent: <strong className="text-slate-600">{rentSchedule.last_sent_month}</strong>
                                            </div>
                                        )}

                                        {/* Send now */}
                                        {!isReadOnly && (
                                            <button
                                                onClick={handleSendRentNow}
                                                disabled={isSendingRent || !selectedPropertyId}
                                                className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-all"
                                            >
                                                {isSendingRent ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : <><DollarSign className="h-4 w-4" /> Send Rent Reminder Now</>}
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Manual Send Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-fit">
                        <div className="flex items-center gap-2 mb-4">
                            <Send className="h-5 w-5 text-green-500" />
                            <h2 className="text-base font-semibold text-slate-800">Send Manual Message</h2>
                        </div>

                        <form onSubmit={handleSendManual} className="space-y-4">
                            <div>
                                <span className="block text-xs font-medium text-slate-600 mb-1.5">Send as</span>
                                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl" role="radiogroup" aria-label="Send as">
                                    {[{ id: 'email', label: 'Email' }, { id: 'sms', label: 'SMS' }].map(option => (
                                        <button
                                            key={option.id}
                                            type="button"
                                            role="radio"
                                            aria-checked={manualChannel === option.id}
                                            onClick={() => setManualChannel(option.id)}
                                            disabled={isReadOnly}
                                            className={`py-1.5 text-sm font-medium rounded-lg transition-all ${manualChannel === option.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">Select Tenant</label>
                                <select
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-300 transition-all"
                                    value={selectedTenantId}
                                    onChange={(e) => setSelectedTenantId(e.target.value)}
                                    disabled={isReadOnly}
                                >
                                    <option value="">-- Choose a tenant --</option>
                                    {propertyActiveTenants.map(t => (
                                        <option key={t.id} value={t.id}>
                                            {t.name} {manualChannel === 'sms'
                                                ? (t.phone ? `(${t.phone})` : '(No Phone)')
                                                : (t.email ? `(${t.email})` : '(No Email)')}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-600 mb-1.5">Message</label>
                                <textarea
                                    rows={5}
                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-300 transition-all resize-none"
                                    placeholder="Type your message..."
                                    value={customMessage}
                                    onChange={(e) => setCustomMessage(e.target.value)}
                                    maxLength={manualChannel === 'sms' ? 1600 : undefined}
                                    disabled={isReadOnly}
                                />
                                {manualChannel === 'sms' && (
                                    <p className="mt-1 text-xs text-slate-400">
                                        {customMessage.length}/1600 · about {Math.max(1, Math.ceil(customMessage.length / 153))} SMS segment{Math.ceil(customMessage.length / 153) > 1 ? 's' : ''}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isReadOnly || isSending || !selectedTenantId || !customMessage}
                                className="w-full flex items-center justify-center gap-2 py-2.5 bg-green-600 text-white text-sm font-medium rounded-xl hover:bg-green-700 disabled:opacity-50 transition-all"
                            >
                                {isSending ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</> : <><Send className="h-4 w-4" /> {manualChannel === 'sms' ? 'Send SMS' : 'Send Email'}</>}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RemindersView;
