import React, { useState, useEffect } from 'react';
import { RefreshCw, DollarSign, TrendingUp, AlertCircle, FileText, Download } from 'lucide-react';
import RentRoll from './RentRoll';
import Delinquency from './Delinquency';
import Button from '../Common/Button';
import { fetchWithAuth } from '../../backend/apiUtils';
import { API_URL } from '../../config/api';

const FinancialsDashboard = ({ property }) => {
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState(null);
    const [error, setError] = useState(null);
    const [activeView, setActiveView] = useState('overview'); // overview, rent-roll, delinquency

    const loadSummary = async () => {
        if (!property?.id) return;
        setLoading(true);
        try {
            const res = await fetchWithAuth(`${API_URL}/financials/summary?propertyId=${property.id}`);
            const data = await res.json();
            setSummary(data);
            setError(null);
        } catch (err) {
            console.error('Failed to load financials:', err);
            setError(err.response?.data?.error || err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSummary();
    }, [property?.id]);

    if (loading && !summary) {
        return (
            <div className="py-20 text-center">
                <RefreshCw className="h-8 w-8 animate-spin text-primary-500 mx-auto mb-4" />
                <p className="text-gray-500">Loading financials...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="py-20 text-center bg-red-50 rounded-2xl border border-red-200">
                <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
                <p className="text-red-600 font-medium">{error}</p>
                <Button variant="outline" className="mt-4" onClick={loadSummary}>Retry</Button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header Tabs */}
            <div className="flex items-center gap-2 border-b border-gray-200 pb-2">
                <button
                    onClick={() => setActiveView('overview')}
                    className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors ${activeView === 'overview' ? 'text-primary-700 border-b-2 border-primary-500' : 'text-gray-500 hover:text-gray-900'}`}
                >
                    Overview
                </button>
                <button
                    onClick={() => setActiveView('rent-roll')}
                    className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors ${activeView === 'rent-roll' ? 'text-primary-700 border-b-2 border-primary-500' : 'text-gray-500 hover:text-gray-900'}`}
                >
                    Rent Roll
                </button>
                <button
                    onClick={() => setActiveView('delinquency')}
                    className={`px-4 py-2 text-sm font-semibold rounded-t-lg transition-colors ${activeView === 'delinquency' ? 'text-primary-700 border-b-2 border-primary-500' : 'text-gray-500 hover:text-gray-900'}`}
                >
                    Delinquency
                </button>
            </div>

            {/* View Content */}
            {activeView === 'overview' && (
                <div className="space-y-6">
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Expected Rent</span>
                                <FileText className="h-5 w-5 text-gray-400" />
                            </div>
                            <p className="text-3xl font-black text-gray-900 mt-2">${(summary.expectedRent || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
                        </div>
                        
                        <div className="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Collected Rent</span>
                                <DollarSign className="h-5 w-5 text-emerald-400" />
                            </div>
                            <p className="text-3xl font-black text-emerald-900 mt-2">${(summary.collectedRent || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
                            <span className="text-xs text-emerald-600 mt-1">{summary.collectionRate}% Collection Rate</span>
                        </div>
                        
                        <div className="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <span className="text-xs font-bold uppercase tracking-wider text-red-600">Outstanding</span>
                                <AlertCircle className="h-5 w-5 text-red-400" />
                            </div>
                            <p className="text-3xl font-black text-red-900 mt-2">${(summary.outstanding || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
                        </div>
                        
                        <div className="p-5 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
                            <div className="flex justify-between items-start">
                                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Net Operating Income</span>
                                <TrendingUp className="h-5 w-5 text-blue-400" />
                            </div>
                            <p className="text-3xl font-black text-blue-900 mt-2">${(summary.noi || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</p>
                            <span className="text-xs text-gray-500 mt-1">Expenses: ${(summary.expenses || 0).toLocaleString()}</span>
                        </div>
                    </div>

                    <div className="p-12 text-center bg-gray-50 border border-gray-200 rounded-2xl">
                        <TrendingUp className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-gray-800">Advanced Charts Coming Soon</h3>
                        <p className="text-sm text-gray-500 mt-2">Historical income and expense trends will appear here.</p>
                    </div>
                </div>
            )}

            {activeView === 'rent-roll' && (
                <RentRoll property={property} />
            )}

            {activeView === 'delinquency' && (
                <Delinquency property={property} />
            )}
        </div>
    );
};

export default FinancialsDashboard;
