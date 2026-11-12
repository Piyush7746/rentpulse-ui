import React, { useState, useEffect } from 'react';
import { RefreshCw, Search, Building2, Download } from 'lucide-react';
import { fetchWithAuth } from '../../backend/apiUtils';
import { API_URL } from '../../config/api';

const RentRoll = ({ property }) => {
    const [loading, setLoading] = useState(true);
    const [items, setItems] = useState([]);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const loadRentRoll = async () => {
        if (!property?.id) return;
        setLoading(true);
        try {
            const res = await fetchWithAuth(`${API_URL}/financials/rent-roll?propertyId=${property.id}&limit=1000`);
            const data = await res.json();
            setItems(data.items || []);
            setError(null);
        } catch (err) {
            console.error('Failed to load rent roll:', err);
            setError(err.response?.data?.error || err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadRentRoll();
    }, [property?.id]);

    const filteredItems = items.filter(item => {
        const query = searchQuery.toLowerCase();
        return (
            (item.unit_number || '').toLowerCase().includes(query) ||
            (item.tenant || '').toLowerCase().includes(query)
        );
    });

    if (loading && items.length === 0) {
        return (
            <div className="py-20 text-center">
                <RefreshCw className="h-8 w-8 animate-spin text-primary-500 mx-auto mb-4" />
                <p className="text-gray-500">Loading rent roll...</p>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search unit or tenant..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:border-primary-500"
                    />
                </div>
                <button className="flex items-center gap-2 text-sm text-gray-600 font-medium px-4 py-2 border border-gray-200 rounded-xl hover:bg-gray-50">
                    <Download className="h-4 w-4" />
                    Export CSV
                </button>
            </div>
            
            {error && (
                <div className="p-4 bg-red-50 text-red-600 text-sm border-b border-red-100">
                    {error}
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-500 uppercase bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="px-6 py-3 font-semibold">Unit</th>
                            <th className="px-6 py-3 font-semibold">Tenant</th>
                            <th className="px-6 py-3 font-semibold">Status</th>
                            <th className="px-6 py-3 font-semibold text-right">Rent</th>
                            <th className="px-6 py-3 font-semibold text-right">Other</th>
                            <th className="px-6 py-3 font-semibold text-right">Total Owed</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredItems.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                    No units found.
                                </td>
                            </tr>
                        ) : (
                            filteredItems.map(item => (
                                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        <div className="flex items-center gap-2">
                                            <Building2 className="h-4 w-4 text-gray-400" />
                                            {item.unit_number}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-700">
                                        {item.tenant || <span className="text-gray-400 italic">Vacant</span>}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider rounded-md border ${
                                            item.lease_status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                                            item.lease_status === 'Signed' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                            'bg-gray-100 text-gray-600 border-gray-200'
                                        }`}>
                                            {item.lease_status || item.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right text-gray-700">
                                        ${(item.monthly_rent || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                    </td>
                                    <td className="px-6 py-4 text-right text-gray-700">
                                        ${(item.other_charges || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                    </td>
                                    <td className="px-6 py-4 text-right font-medium text-gray-900">
                                        ${(item.total_outstanding || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default RentRoll;
