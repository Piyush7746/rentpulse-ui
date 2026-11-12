import React, { useState } from 'react';
import { Send, Users, AlertCircle } from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { DOCUMENT_CATEGORIES, DOCUMENT_CATEGORY_LABELS } from '../../constants';

const DocumentRequestModal = ({
    isOpen,
    onClose,
    properties = [],
    tenants = [],
    initialPropertyId = '',
    initialTenantId = '',
    initialCategory = 'insurance',
    isBulk = false,
    nonCompliantTenants = [],
    onSubmit
}) => {
    const [propertyId, setPropertyId] = useState(initialPropertyId || (properties[0]?.id || ''));
    const [tenantId, setTenantId] = useState(initialTenantId || '');
    const [category, setCategory] = useState(initialCategory || 'insurance');
    const [title, setTitle] = useState("Please upload your updated Renter's Insurance policy");
    const [description, setDescription] = useState('We require an updated copy of your policy covering the current lease period.');
    const [dueDate, setDueDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() + 14); // default 2 weeks
        return d.toISOString().split('T')[0];
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleCategoryChange = (e) => {
        const newCat = e.target.value;
        setCategory(newCat);
        if (newCat === 'insurance') {
            setTitle("Please upload your updated Renter's Insurance policy");
            setDescription('Proof of active liability coverage is required for all residents.');
        } else if (newCat === 'lease') {
            setTitle('Please sign and upload your lease document');
            setDescription('Please return the executed lease agreement.');
        } else if (newCat === 'pet') {
            setTitle('Please upload pet vaccination and registration records');
            setDescription('Up-to-date rabies vaccination and city license are required.');
        } else if (newCat === 'vehicle') {
            setTitle('Please upload vehicle registration and parking permit proof');
            setDescription('Current vehicle registration is required for on-site parking assignment.');
        } else if (newCat === 'tenant_id') {
            setTitle('Please upload government-issued photo ID');
            setDescription('A valid government ID (driver license or passport) is required on file.');
        } else {
            setTitle(`Please upload your ${DOCUMENT_CATEGORY_LABELS[newCat] || 'document'}`);
            setDescription('');
        }
    };

    const propertyTenants = tenants.filter(t => !propertyId || t.property_id === propertyId);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!propertyId) {
            setError('Please select a property');
            return;
        }

        if (!isBulk && !tenantId) {
            setError('Please select a tenant');
            return;
        }

        if (!title.trim()) {
            setError('Please enter a request title');
            return;
        }

        setIsSubmitting(true);
        try {
            if (isBulk) {
                await onSubmit({
                    property_id: propertyId,
                    category,
                    title: title.trim(),
                    description: description.trim(),
                    due_date: dueDate || null,
                    target_tenant_ids: nonCompliantTenants.length > 0
                        ? nonCompliantTenants.map(item => item.tenant?.id || item.id)
                        : propertyTenants.map(t => t.id)
                });
            } else {
                await onSubmit({
                    property_id: propertyId,
                    tenant_id: tenantId,
                    category,
                    title: title.trim(),
                    description: description.trim(),
                    due_date: dueDate || null
                });
            }
            onClose();
        } catch (err) {
            setError(err.message || 'Failed to send request');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isBulk ? 'Send Bulk Document Request' : 'Request Document from Tenant'}
            maxWidth="max-w-lg"
            footer={
                <>
                    <Button variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSubmit} isLoading={isSubmitting}>
                        <Send className="h-4 w-4 mr-1.5" />
                        {isBulk ? 'Send to All Non-Compliant' : 'Send Request'}
                    </Button>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                {isBulk && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800 flex items-start gap-2">
                        <Users className="h-4 w-4 mt-0.5 shrink-0 text-blue-600" />
                        <div>
                            <span className="font-bold">Bulk Action: </span>
                            This will send requests and notification emails to all non-compliant residents who are missing or have expired documents in this category. Duplicate requests will automatically be skipped.
                        </div>
                    </div>
                )}

                {/* Property Selector */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Property *
                    </label>
                    <select
                        value={propertyId}
                        onChange={(e) => {
                            setPropertyId(e.target.value);
                            setTenantId('');
                        }}
                        required
                        className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
                    >
                        <option value="">Select a property</option>
                        {properties.map(p => (
                            <option key={p.id} value={p.id}>{p.title}</option>
                        ))}
                    </select>
                </div>

                {/* Tenant Selector (if single) */}
                {!isBulk && (
                    <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                            Tenant *
                        </label>
                        <select
                            value={tenantId}
                            onChange={(e) => setTenantId(e.target.value)}
                            required
                            className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
                        >
                            <option value="">Select a resident</option>
                            {propertyTenants.map(t => (
                                <option key={t.id} value={t.id}>
                                    {t.name} {t.unit_number ? `(Unit ${t.unit_number})` : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Document Category */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Document Category *
                    </label>
                    <select
                        value={category}
                        onChange={handleCategoryChange}
                        className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
                    >
                        {Object.entries(DOCUMENT_CATEGORIES).map(([key, val]) => (
                            <option key={key} value={val}>
                                {DOCUMENT_CATEGORY_LABELS[val] || val}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Title */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Request Title *
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                        placeholder="e.g. Please upload your updated tenant insurance document"
                    />
                </div>

                {/* Instructions / Description */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Instructions / Description
                    </label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        className="w-full text-xs p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
                        placeholder="Provide details on required coverage limits, naming conventions, or policies..."
                    />
                </div>

                {/* Due Date */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                        Due Date
                    </label>
                    <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="w-full text-xs py-2 px-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 font-medium"
                    />
                </div>

                {error && (
                    <div className="p-2.5 bg-red-50 rounded-xl border border-red-200 text-xs text-red-700 flex items-center gap-1.5">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}
            </form>
        </Modal>
    );
};

export default DocumentRequestModal;
