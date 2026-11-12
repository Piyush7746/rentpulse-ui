import React, { useState, useEffect } from 'react';
import { 
    Truck, Plus, Search, Phone, Mail, MapPin, 
    MoreVertical, CheckCircle2, XCircle, AlertCircle, Edit, Trash2, Tag
} from 'lucide-react';
import { vendorsService } from '../../backend/services/vendors';
import Button from '../Common/Button';
import SlideDrawer from '../Common/SlideDrawer';

const CATEGORIES = [
    { id: 'all', label: 'All Categories' },
    { id: 'plumbing', label: 'Plumbing' },
    { id: 'electrical', label: 'Electrical' },
    { id: 'hvac', label: 'HVAC' },
    { id: 'appliance', label: 'Appliance' },
    { id: 'cleaning', label: 'Cleaning' },
    { id: 'pest_control', label: 'Pest Control' },
    { id: 'landscaping', label: 'Landscaping' },
    { id: 'roofing', label: 'Roofing' },
    { id: 'painting', label: 'Painting' },
    { id: 'locksmith', label: 'Locksmith' },
    { id: 'elevator', label: 'Elevator' },
    { id: 'structural', label: 'Structural' },
    { id: 'general', label: 'General' },
    { id: 'other', label: 'Other' }
];

const VendorsView = () => {
    const [vendors, setVendors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');

    // Add / Edit Modal state
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [editingVendor, setEditingVendor] = useState(null);
    const [formData, setFormData] = useState({
        company_name: '',
        contact_name: '',
        phone: '',
        email: '',
        category: 'general',
        address: '',
        status: 'active',
        notes: ''
    });
    const [submitting, setSubmitting] = useState(false);

    const loadVendors = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await vendorsService.fetchVendors({
                category: selectedCategory !== 'all' ? selectedCategory : undefined,
                search: searchQuery.trim() || undefined
            });
            setVendors(data || []);
        } catch (err) {
            console.error('Failed to load vendors:', err);
            setError(err.message || 'Failed to load vendor directory');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVendors();
    }, [selectedCategory]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        loadVendors();
    };

    const handleOpenAdd = () => {
        setEditingVendor(null);
        setFormData({
            company_name: '',
            contact_name: '',
            phone: '',
            email: '',
            category: 'general',
            address: '',
            status: 'active',
            notes: ''
        });
        setIsDrawerOpen(true);
    };

    const handleOpenEdit = (v) => {
        setEditingVendor(v);
        setFormData({
            company_name: v.company_name || '',
            contact_name: v.contact_name || '',
            phone: v.phone || '',
            email: v.email || '',
            category: v.category || 'general',
            address: v.address || '',
            status: v.status || 'active',
            notes: v.notes || ''
        });
        setIsDrawerOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.company_name.trim()) return;
        setSubmitting(true);
        try {
            if (editingVendor) {
                await vendorsService.updateVendor(editingVendor.id, formData);
            } else {
                await vendorsService.createVendor(formData);
            }
            setIsDrawerOpen(false);
            loadVendors();
        } catch (err) {
            alert(err.message || 'Failed to save vendor');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeactivate = async (vendorId) => {
        if (!window.confirm('Are you sure you want to deactivate this vendor?')) return;
        try {
            await vendorsService.deleteVendor(vendorId);
            loadVendors();
        } catch (err) {
            alert(err.message || 'Failed to deactivate vendor');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">Vendors & Contractors</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Directory of external contractors, emergency plumbers, HVAC specialists, and technicians.
                    </p>
                </div>
                <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
                    Add Vendor
                </Button>
            </div>

            {/* Filter bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white p-3 rounded-2xl border border-gray-200">
                <form onSubmit={handleSearchSubmit} className="relative flex-1 w-full">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input 
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search company, contact name, or email..."
                        className="w-full pl-9 pr-4 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                    />
                </form>
                <div className="w-full sm:w-auto">
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full sm:w-48 px-3 py-2 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none"
                    >
                        {CATEGORIES.map(c => (
                            <option key={c.id} value={c.id}>{c.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Vendor Cards */}
            {loading ? (
                <div className="p-12 text-center text-gray-400 font-medium">
                    Loading vendors...
                </div>
            ) : vendors.length === 0 ? (
                <div className="p-12 text-center bg-white border border-gray-100 rounded-2xl">
                    <Truck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <h4 className="text-sm font-bold text-gray-900">No vendors found</h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                        Add your trusted contractors and suppliers to assign them directly to work orders.
                    </p>
                    <div className="mt-4">
                        <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
                            Add Your First Vendor
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vendors.map((v) => (
                        <div 
                            key={v.id} 
                            className={`bg-white p-5 rounded-2xl border transition-all space-y-4 shadow-2xs hover:shadow-sm ${
                                v.status === 'inactive' ? 'border-gray-200 opacity-60 bg-gray-50/50' : 'border-gray-200'
                            }`}
                        >
                            <div className="flex items-start justify-between">
                                <div>
                                    <h4 className="font-bold text-gray-900 text-sm">{v.company_name}</h4>
                                    {v.contact_name && (
                                        <p className="text-xs text-gray-600 font-medium mt-0.5">{v.contact_name}</p>
                                    )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 text-primary-700 border border-primary-100">
                                        {v.category}
                                    </span>
                                </div>
                            </div>

                            <div className="space-y-2 text-xs text-gray-600 pt-2 border-t border-gray-100">
                                {v.phone && (
                                    <div className="flex items-center gap-2">
                                        <Phone className="w-3.5 h-3.5 text-gray-400" />
                                        <a href={`tel:${v.phone}`} className="hover:text-primary-600 font-medium">
                                            {v.phone}
                                        </a>
                                    </div>
                                )}
                                {v.email && (
                                    <div className="flex items-center gap-2">
                                        <Mail className="w-3.5 h-3.5 text-gray-400" />
                                        <a href={`mailto:${v.email}`} className="hover:text-primary-600 truncate max-w-[200px]">
                                            {v.email}
                                        </a>
                                    </div>
                                )}
                                {v.address && (
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                                        <span className="truncate">{v.address}</span>
                                    </div>
                                )}
                            </div>

                            {v.notes && (
                                <p className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded-xl border border-gray-100 italic">
                                    "{v.notes}"
                                </p>
                            )}

                            <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                                <span className={`flex items-center gap-1 text-[11px] font-semibold ${
                                    v.status === 'active' ? 'text-emerald-600' : 'text-gray-400'
                                }`}>
                                    {v.status === 'active' ? (
                                        <CheckCircle2 className="w-3 h-3" />
                                    ) : (
                                        <XCircle className="w-3 h-3" />
                                    )}
                                    {v.status === 'active' ? 'Active Vendor' : 'Inactive'}
                                </span>
                                <div className="flex items-center gap-1">
                                    <button 
                                        onClick={() => handleOpenEdit(v)}
                                        className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-900 transition-colors"
                                        title="Edit Vendor"
                                    >
                                        <Edit className="w-3.5 h-3.5" />
                                    </button>
                                    {v.status === 'active' && (
                                        <button 
                                            onClick={() => handleDeactivate(v.id)}
                                            className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 transition-colors"
                                            title="Deactivate Vendor"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Add / Edit SlideDrawer */}
            <SlideDrawer 
                isOpen={isDrawerOpen} 
                onClose={() => setIsDrawerOpen(false)} 
                title={editingVendor ? 'Edit Vendor' : 'Add New Vendor'}
                width="max-w-md"
            >
                <form onSubmit={handleSubmit} className="p-6 h-full flex flex-col bg-gray-50">
                    <div className="flex-1 space-y-4 overflow-y-auto pr-1">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Company Name *</label>
                            <input 
                                type="text"
                                required
                                value={formData.company_name}
                                onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                                placeholder="e.g. Apex Plumbing Services"
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Contact Name</label>
                                <input 
                                    type="text"
                                    value={formData.contact_name}
                                    onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                                    placeholder="e.g. John Smith"
                                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Category</label>
                                <select 
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                                >
                                    {CATEGORIES.filter(c => c.id !== 'all').map(c => (
                                        <option key={c.id} value={c.id}>{c.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Phone</label>
                                <input 
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="(555) 000-0000"
                                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Email</label>
                                <input 
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="service@vendor.com"
                                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Address / Dispatch Center</label>
                            <input 
                                type="text"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                placeholder="123 Industrial Blvd, Suite 400"
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Status</label>
                            <select 
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none"
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Notes / Emergency Rates</label>
                            <textarea 
                                rows={3}
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="e.g. 24/7 hotline, $150/hr weekend rate, warranty on parts..."
                                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-gray-200 mt-4 flex gap-3">
                        <Button 
                            variant="secondary" 
                            className="flex-1" 
                            onClick={() => setIsDrawerOpen(false)} 
                            type="button"
                        >
                            Cancel
                        </Button>
                        <Button 
                            variant="primary" 
                            className="flex-1" 
                            type="submit" 
                            disabled={submitting} 
                            isLoading={submitting}
                        >
                            {editingVendor ? 'Save Changes' : 'Create Vendor'}
                        </Button>
                    </div>
                </form>
            </SlideDrawer>
        </div>
    );
};

export default VendorsView;
