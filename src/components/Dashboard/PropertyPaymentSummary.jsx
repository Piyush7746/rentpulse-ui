import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Home, DollarSign, Receipt, Search } from 'lucide-react';

const PropertyPaymentSummary = ({ propertyBreakdown = [], totalPaidAmount = 0 }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Filter properties based on search
    const filteredProperties = propertyBreakdown.filter(prop =>
        prop.property_title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    return (
        <div className="bg-white rounded-xl shadow-md border border-gray-100 mb-6">
            {/* Header */}
            <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <Home className="h-5 w-5 text-primary-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Property Breakdown</h3>
                        <p className="text-sm text-gray-500">
                            {propertyBreakdown.length} {propertyBreakdown.length === 1 ? 'property' : 'properties'} • Total: {formatCurrency(totalPaidAmount)}
                        </p>
                    </div>
                </div>
                <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    {isExpanded ? (
                        <ChevronUp className="h-5 w-5 text-gray-600" />
                    ) : (
                        <ChevronDown className="h-5 w-5 text-gray-600" />
                    )}
                </button>
            </div>

            {/* Expandable Content */}
            {isExpanded && (
                <div className="border-t border-gray-100">
                    {/* Search Bar (only show if more than 5 properties) */}
                    {propertyBreakdown.length > 5 && (
                        <div className="p-4 border-b border-gray-100">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search properties..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
                                />
                            </div>
                        </div>
                    )}

                    {/* Property Grid */}
                    <div
                        className={`p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${filteredProperties.length > 6 ? 'max-h-96 overflow-y-auto' : ''
                            }`}
                    >
                        {filteredProperties.length === 0 ? (
                            <div className="col-span-full text-center py-8 text-gray-500">
                                No properties found matching "{searchTerm}"
                            </div>
                        ) : (
                            filteredProperties.map((property) => (
                                <div
                                    key={property.property_id}
                                    className="bg-gradient-to-br from-gray-50 to-white p-4 rounded-xl border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all group"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-semibold text-gray-900 truncate group-hover:text-primary-600 transition-colors">
                                                {property.property_title}
                                            </h4>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {property.payment_count} {property.payment_count === 1 ? 'payment' : 'payments'}
                                            </p>
                                        </div>
                                        <div className="ml-2 p-2 bg-primary-100 rounded-lg group-hover:bg-primary-200 transition-colors">
                                            <Receipt className="h-4 w-4 text-primary-600" />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="h-5 w-5 text-green-600" />
                                        <span className="text-xl font-bold text-gray-900">
                                            {formatCurrency(property.total_amount)}
                                        </span>
                                    </div>
                                    <div className="mt-2 h-1 bg-gray-200 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-primary-500 to-primary-600"
                                            style={{
                                                width: `${Math.min(100, (property.total_amount / totalPaidAmount) * 100)}%`
                                            }}
                                        ></div>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        {((property.total_amount / totalPaidAmount) * 100).toFixed(1)}% of total
                                    </p>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PropertyPaymentSummary;
