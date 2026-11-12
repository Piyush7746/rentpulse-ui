import React, { useState, useEffect } from 'react';
import { RefreshCw, Search, AlertTriangle, MessageSquare, Download } from 'lucide-react';
import { fetchWithAuth } from '../../backend/apiUtils';
import { API_URL } from '../../config/api';

const Delinquency = ({ property }) => {
    const [loading, setLoading] = useState(true);
    const [items, setItems] = useState([]);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const loadDelinquency = async () => {
        if (!property?.id) return;
        setLoading(true);
        try {
            const res = await fetchWithAuth(`${API_URL}/financials/delinquency?propertyId=${property.id}`);
            const data = await res.json();
            setItems(data || []);
            setError(null);
        } catch (err) {
            console.error('Failed to load delinquency:', err);
            setError(err.response?.data?.error || err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDelinquency();
    }, [property?.id]);

    const filteredItems = items.filter(item => {
        const query = searchQuery.toLowerCase();
        return (
            (item.unit_number || '').toLowerCase().includes(query) ||
            (item.tenant_name || '').toLowerCase().includes(query)
        );
    });

    if (loading && items.length === 0) {
        return (
            <div className="py-20 text-center">
                <RefreshCw className="h-8 w-8 animate-spin text-primary-500 mx-auto mb-4" />
                <p className="text-gray-500">Loading delinquency report...</p>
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
                            <th className="px-6 py-3 font-semibold">Charge Type</th>
                            <th className="px-6 py-3 font-semibold">Due Date</th>
                            <th className="px-6 py-3 font-semibold">Days Late</th>
                            <th className="px-6 py-3 font-semibold text-right">Balance</th>
                            <th className="px-6 py-3 font-semibold text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {filteredItems.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                                    No delinquent accounts found.
                                </td>
                            </tr>
                        ) : (
                            filteredItems.map(item => (
                                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        #{item.unit_number}
                                    </td>
                                    <td className="px-6 py-4 text-gray-700">
                                        {item.tenant_name || <span className="text-gray-400 italic">Unknown</span>}
                                    </td>
                                    <td className="px-6 py-4 text-gray-700">
                                        {item.type}
                                    </td>
                                    <td className="px-6 py-4 text-gray-700">
                                        {item.due_date ? new Date(item.due_date).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1.5">
                                            {item.days_late > 30 ? (
                                                <AlertTriangle className="h-4 w-4 text-red-500" />
                                            ) : item.days_late > 0 ? (
                                                <AlertTriangle className="h-4 w-4 text-amber-500" />
                                            ) : null}
                                            <span className={
                                                item.days_late > 30 ? 'text-red-600 font-medium' :
                                                item.days_late > 0 ? 'text-amber-600 font-medium' :
                                                'text-gray-500'
                                            }>
                                                {item.days_late > 0 ? `${item.days_late} Days` : 'Current'}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right font-medium text-red-600">
                                        ${(item.balance || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button className="text-primary-600 hover:text-primary-800 transition-colors inline-flex items-center gap-1">
                                            <MessageSquare className="h-4 w-4" />
                                            <span>Message</span>
                                        </button>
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

export default Delinquency;
