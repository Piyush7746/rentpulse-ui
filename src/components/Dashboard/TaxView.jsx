import React, { useState, useEffect } from 'react';
import { DollarSign, PieChart, TrendingUp, TrendingDown, Calculator, Info, AlertCircle, RefreshCw, Calendar } from 'lucide-react';
import { API_URL } from '../../config/api';
import { useAuth } from '../../contexts/AuthContext';

const TaxView = () => {
    const { session } = useAuth();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [taxData, setTaxData] = useState(null);

    // Default to last year if we are in Jan/Feb (Tax Season)
    const currentMonth = new Date().getMonth();
    const defaultYear = currentMonth < 2 ? new Date().getFullYear() - 1 : new Date().getFullYear();

    const [year, setYear] = useState(defaultYear);
    const [taxRate, setTaxRate] = useState(20);

    useEffect(() => {
        if (session) {
            fetchTaxData();
        }
    }, [session, year]);

    const fetchTaxData = async () => {
        setLoading(true);
        setError(null);
        try {
            const token = session?.access_token;
            if (!token) return;

            const response = await fetch(`${API_URL}/tax/estimate?year=${year}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to fetch tax data');
            }

            const data = await response.json();
            setTaxData(data);
        } catch (error) {
            console.error('Error fetching tax data:', error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const totalIncome = taxData?.summary?.totalIncome || 0;
    const totalGeneralExpenses = taxData?.summary?.totalGeneralExpenses || 0;
    const totalMaintenanceRepairs = taxData?.summary?.totalMaintenanceRepairs || 0;
    const totalExpenses = taxData?.summary?.totalExpenses || 0;
    const totalMortgageInterest = taxData?.summary?.totalMortgageInterest || 0;
    const totalPropertyTax = taxData?.summary?.totalPropertyTax || 0;
    const totalInsurance = taxData?.summary?.totalInsurance || 0;
    const deductibleExpenses = taxData?.summary?.deductibleExpenses || 0;
    const taxableIncome = Math.max(0, totalIncome - deductibleExpenses);
    const estimatedTax = taxableIncome * (taxRate / 100);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Tax Estimator</h2>
                    <p className="text-gray-500">Estimate your property tax liability based on rental income and expenses</p>
                </div>
                <div className="bg-primary-50 px-6 py-2 rounded-2xl border border-primary-100 flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-primary-600" />
                    <span className="text-primary-900 font-bold text-lg">Fiscal Year {year}</span>
                </div>
            </div>

            {/* Controls */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Calculator className="h-5 w-5 text-primary-600" />
                    Estimation Settings
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tax Year</label>
                        <select
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500"
                        >
                            {[2023, 2024, 2025, 2026].map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Estimated Tax Rate (%)</label>
                        <div className="relative">
                            <input
                                type="number"
                                value={taxRate}
                                onChange={(e) => setTaxRate(Number(e.target.value))}
                                className="w-full rounded-xl border-gray-200 focus:border-primary-500 focus:ring-primary-500"
                                placeholder="20"
                            />
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                <span className="text-gray-500 sm:text-sm">%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="animate-pulse space-y-8">
                    <div className="h-32 bg-gray-200 rounded-xl"></div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="h-96 bg-gray-200 rounded-xl"></div>
                        <div className="h-96 bg-gray-200 rounded-xl"></div>
                    </div>
                </div>
            ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-red-900">Failed to Load Tax Data</h3>
                    <p className="text-red-700 mt-2 mb-6">{error}</p>
                    <button
                        onClick={fetchTaxData}
                        className="px-6 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
                    >
                        Try Again
                    </button>
                </div>
            ) : totalIncome === 0 && totalExpenses === 0 ? (
                <div className="bg-white border border-gray-100 rounded-xl p-12 text-center shadow-sm">
                    <div className="h-20 w-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <PieChart className="h-10 w-10 text-gray-300" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">No data found for {year}</h3>
                    <p className="text-gray-500 mt-2 max-w-md mx-auto">
                        We couldn't find any paid payments or expenses for the year {year}.
                        Make sure your payments are marked as <strong>'Paid'</strong> and have a <strong>'Paid Date'</strong> within {year}.
                    </p>
                    <div className="mt-8 flex justify-center gap-4">
                        <button
                            onClick={fetchTaxData}
                            className="px-6 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors flex items-center gap-2"
                        >
                            <RefreshCw className="h-4 w-4" />
                            Refresh
                        </button>
                    </div>
                </div>
            ) : (
                <div className="space-y-8">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <TrendingUp className="h-24 w-24 text-emerald-500" />
                            </div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Total Income</p>
                            <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(totalIncome)}</h3>
                            <div className="mt-4 flex items-center text-xs text-emerald-600 font-medium bg-emerald-50 w-fit px-2 py-1 rounded-lg">
                                {taxData?.breakdown?.incomeCount} Payments
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <TrendingDown className="h-24 w-24 text-red-500" />
                            </div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Operating Expenses</p>
                            <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(totalExpenses)}</h3>
                            <div className="mt-4 flex flex-wrap gap-2">
                                <div className="flex items-center text-[10px] text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-lg border border-red-100 uppercase">
                                    {taxData?.breakdown?.expenseCount} Expenses
                                </div>
                                <div className="flex items-center text-[10px] text-orange-600 font-bold bg-orange-50 px-2 py-0.5 rounded-lg border border-orange-100 uppercase">
                                    {taxData?.breakdown?.maintenanceCount} Repairs
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <PieChart className="h-24 w-24 text-blue-500" />
                            </div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Taxable Income</p>
                            <h3 className="text-2xl font-bold text-gray-900">{formatCurrency(taxableIncome)}</h3>
                            <p className="text-xs text-blue-600 mt-4 font-medium">Net Profit</p>
                        </div>

                        <div className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl shadow-lg relative overflow-hidden group text-white">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <DollarSign className="h-24 w-24 text-white" />
                            </div>
                            <p className="text-sm font-medium text-gray-300 mb-1">Estimated Tax Bill</p>
                            <h3 className="text-3xl font-bold text-white">{formatCurrency(estimatedTax)}</h3>
                            <div className="mt-4 flex items-center gap-2 text-xs text-gray-300 bg-white/10 w-fit px-2 py-1 rounded-lg backdrop-blur-sm">
                                Based on {taxRate}% Rate
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Detailed Breakdown */}
                        <div className="lg:col-span-1 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                            <h3 className="font-bold text-gray-900 mb-6 font-display">Financial Allocation</h3>
                            <div className="space-y-6">
                                {/* Income Bar (100%) */}
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-500 font-medium">Gross Income</span>
                                        <span className="text-gray-900 font-bold">{formatCurrency(totalIncome)}</span>
                                    </div>
                                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-500 w-full"></div>
                                    </div>
                                </div>

                                {/* Deductions Bar */}
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-500 font-medium">Total Deductions</span>
                                        <span className="text-gray-900 font-bold">{formatCurrency(deductibleExpenses)}</span>
                                    </div>
                                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-red-400"
                                            style={{ width: `${totalIncome > 0 ? Math.min(100, (deductibleExpenses / totalIncome) * 100) : 0}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Tax Bar */}
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-500 font-medium">Estimated Tax</span>
                                        <span className="text-gray-900 font-bold">{formatCurrency(estimatedTax)}</span>
                                    </div>
                                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-blue-500"
                                            style={{ width: `${totalIncome > 0 ? Math.min(100, (estimatedTax / totalIncome) * 100) : 0}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Net Profit Bar */}
                                <div>
                                    <div className="flex justify-between text-sm mb-2">
                                        <span className="text-gray-900 font-bold">Net Profit</span>
                                        <span className="text-primary-600 font-bold">{formatCurrency(Math.max(0, taxableIncome - estimatedTax))}</span>
                                    </div>
                                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-primary-gradient"
                                            style={{ width: `${totalIncome > 0 ? Math.max(0, (taxableIncome - estimatedTax) / totalIncome * 100) : 0}%` }}
                                        ></div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-50">
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                        <span>Income</span>
                                        <div className="w-2 h-2 rounded-full bg-red-400 ml-2"></div>
                                        <span>Deductions</span>
                                        <div className="w-2 h-2 rounded-full bg-blue-500 ml-2"></div>
                                        <span>Tax</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Detailed Report */}
                        <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                            <h3 className="font-bold text-gray-900 mb-6">Tax Report Summary</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                                            <DollarSign className="h-5 w-5 text-emerald-600" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Gross Rental Income</p>
                                            <p className="text-xs text-gray-500">Total collected rent & fees</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-gray-900">{formatCurrency(totalIncome)}</span>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-white hover:shadow-sm transition-all border border-transparent hover:border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                                            <TrendingDown className="h-5 w-5 text-red-600" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">General Operating Expenses</p>
                                            <p className="text-xs text-gray-500">Utilities, management fees, marketing</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-red-600">-{formatCurrency(totalGeneralExpenses)}</span>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-white hover:shadow-sm transition-all border border-transparent hover:border-gray-100">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                                            <TrendingDown className="h-5 w-5 text-orange-600" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Maintenance Repairs</p>
                                            <p className="text-xs text-gray-500">Service requests with actual costs</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-orange-600">-{formatCurrency(totalMaintenanceRepairs)}</span>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                                            <TrendingDown className="h-5 w-5 text-orange-600" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Mortgage Interest Deduction</p>
                                            <p className="text-xs text-gray-500">From property details</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-orange-600">-{formatCurrency(totalMortgageInterest)}</span>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                                            <TrendingDown className="h-5 w-5 text-purple-600" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Property Tax Deduction</p>
                                            <p className="text-xs text-gray-500">Municipal + school taxes</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-purple-600">-{formatCurrency(totalPropertyTax)}</span>
                                </div>

                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                            <TrendingDown className="h-5 w-5 text-indigo-600" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">Insurance Premium Deduction</p>
                                            <p className="text-xs text-gray-500">Rental property insurance</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-indigo-600">-{formatCurrency(totalInsurance)}</span>
                                </div>

                                <div className="border-t border-gray-200 my-4"></div>

                                <div className="flex items-center justify-between p-4 bg-primary-50 rounded-xl border border-primary-100">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                                            <Calculator className="h-5 w-5 text-primary-600" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-primary-900">Estimated Tax Liability</p>
                                            <p className="text-xs text-primary-600">Based on {taxRate}% effective tax rate</p>
                                        </div>
                                    </div>
                                    <span className="text-xl font-bold text-primary-700">{formatCurrency(estimatedTax)}</span>
                                </div>
                            </div>

                            <div className="mt-6 flex items-start gap-3 p-4 bg-blue-50 rounded-xl text-blue-800 text-sm">
                                <Info className="h-5 w-5 flex-shrink-0 mt-0.5" />
                                <p>
                                    <strong>Disclaimer:</strong> This is a rough estimation tool and does not constitute financial or legal advice.
                                    Actual tax liability depends on your specific location, deductions, depreciation, and tax bracket.
                                    Please consult with a qualified accountant for accurate filing.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TaxView;
