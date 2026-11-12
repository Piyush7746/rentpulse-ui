import React from 'react';
import { format } from 'date-fns';
import { CheckCircle, XCircle, AlertCircle, MessageSquare } from 'lucide-react';

const RentalHistoryRecordCard = ({ record, isTenantView = false, onDispute }) => {
    const { request } = record;

    const renderTextBadge = (value, labelsMap, colorsMap) => {
        if (value === null || value === undefined) return <span className="text-gray-400 text-sm italic">Not provided</span>;
        
        const key = typeof value === 'boolean' ? (value ? 'true' : 'false') : value;
        const label = labelsMap[key] || String(value);
        const colorClass = colorsMap[key] || 'bg-gray-100 text-gray-800 border-gray-200';
        
        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${colorClass}`}>
                {label}
            </span>
        );
    };

    return (
        <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            {/* Header */}
            <div className="p-5 border-b border-gray-150 bg-gray-50 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div>
                    <h4 className="font-extrabold text-gray-900 text-lg">
                        {record.property_address || 'Address not provided'}
                    </h4>
                    <div className="text-sm text-gray-500 mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                        <span>
                            <span className="font-semibold text-gray-700">Previous Landlord:</span> {record.previous_landlord_name || record.previous_landlord_email}
                        </span>
                        {record.tenancy_start_date && (
                            <span>
                                <span className="font-semibold text-gray-700">Tenancy:</span> {format(new Date(record.tenancy_start_date), 'MMM yyyy')} 
                                {record.tenancy_end_date ? ` - ${format(new Date(record.tenancy_end_date), 'MMM yyyy')}` : ' - Present'}
                            </span>
                        )}
                    </div>
                </div>
                
                <div className="flex items-center gap-2 md:flex-col md:items-end">
                    {record.status === 'submitted' ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Submitted {format(new Date(record.submitted_at), 'MMM d, yyyy')}
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            Pending Submission
                        </span>
                    )}
                    {record.attested && (
                        <span className="text-xs text-gray-500 flex items-center gap-1 font-medium mt-1">
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                            Attested
                        </span>
                    )}
                </div>
            </div>

            {/* Content (only if submitted) */}
            {record.status === 'submitted' && (
                <div className="p-6 bg-white">
                    <h5 className="text-sm font-bold text-gray-800 mb-4 uppercase tracking-wider">Reference Questionnaire Responses</h5>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        
                        {/* Q1 – Tenancy Length */}
                        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col justify-between gap-3 min-h-[90px]">
                            <span className="text-xs font-semibold text-gray-500 leading-relaxed">
                                1. How long did the tenant rent your property?
                            </span>
                            <div>
                                {renderTextBadge(record.tenancy_length, {
                                    'less_than_6mo': '< 6 Months',
                                    '6_to_12mo': '6 - 12 Months',
                                    '1_to_2yr': '1 - 2 Years',
                                    '2yr_plus': '2+ Years'
                                }, {
                                    'less_than_6mo': 'bg-gray-100 text-gray-800 border-gray-200',
                                    '6_to_12mo': 'bg-gray-100 text-gray-800 border-gray-200',
                                    '1_to_2yr': 'bg-blue-50 text-blue-700 border-blue-200',
                                    '2yr_plus': 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                })}
                            </div>
                        </div>

                        {/* Q2 – Rent Payment Pattern */}
                        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col justify-between gap-3 min-h-[90px]">
                            <span className="text-xs font-semibold text-gray-500 leading-relaxed">
                                2. Was rent paid on time?
                            </span>
                            <div>
                                {renderTextBadge(record.rent_payment_pattern, {
                                    'always': 'Always',
                                    'mostly': 'Mostly',
                                    'sometimes_late': 'Sometimes Late',
                                    'frequently_late': 'Frequently Late'
                                }, {
                                    'always': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    'mostly': 'bg-blue-50 text-blue-700 border-blue-200',
                                    'sometimes_late': 'bg-amber-50 text-amber-700 border-amber-200',
                                    'frequently_late': 'bg-rose-50 text-rose-700 border-rose-200'
                                })}
                            </div>
                        </div>
                        
                        {/* Q3 – Outstanding Rent */}
                        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col justify-between gap-3 min-h-[90px]">
                            <span className="text-xs font-semibold text-gray-500 leading-relaxed">
                                3. Was there any unpaid rent when the tenant left?
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                                {renderTextBadge(record.outstanding_rent, {
                                    'false': 'No',
                                    'true': 'Yes',
                                    'none': 'No',
                                    'yes': 'Yes'
                                }, {
                                    'false': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    'true': 'bg-rose-50 text-rose-700 border-rose-200',
                                    'none': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    'yes': 'bg-rose-50 text-rose-700 border-rose-200'
                                })}
                                {record.outstanding_rent_amount && Number(record.outstanding_rent_amount) > 0 && (
                                    <span className="text-sm font-extrabold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                                        Amount: ${record.outstanding_rent_amount}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Q4 – Property Condition */}
                        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col justify-between gap-3 min-h-[90px]">
                            <span className="text-xs font-semibold text-gray-500 leading-relaxed">
                                4. What was the condition of the property when the tenant moved out?
                            </span>
                            <div>
                                {renderTextBadge(record.property_condition, {
                                    'excellent': 'Excellent',
                                    'good': 'Good',
                                    'acceptable': 'Acceptable (normal wear)',
                                    'poor': 'Poor (damage beyond wear)'
                                }, {
                                    'excellent': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    'good': 'bg-blue-50 text-blue-700 border-blue-200',
                                    'acceptable': 'bg-amber-50 text-amber-700 border-amber-200',
                                    'poor': 'bg-rose-50 text-rose-700 border-rose-200'
                                })}
                            </div>
                        </div>

                        {/* Q5 – Lease Compliance */}
                        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col justify-between gap-3 min-h-[90px]">
                            <span className="text-xs font-semibold text-gray-500 leading-relaxed">
                                5. Did the tenant follow the lease agreement?
                            </span>
                            <div>
                                {renderTextBadge(record.lease_compliance, {
                                    'yes': 'Yes',
                                    'mostly': 'Mostly',
                                    'no': 'No'
                                }, {
                                    'yes': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    'mostly': 'bg-amber-50 text-amber-700 border-amber-200',
                                    'no': 'bg-rose-50 text-rose-700 border-rose-200'
                                })}
                            </div>
                        </div>

                        {/* Q6 – Formal Complaints */}
                        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col justify-between gap-3 min-h-[90px]">
                            <span className="text-xs font-semibold text-gray-500 leading-relaxed">
                                6. Were there any formal complaints or warnings?
                            </span>
                            <div className="flex flex-col gap-2">
                                <div>
                                    {renderTextBadge(record.formal_complaints, {
                                        'none': 'No',
                                        'yes': 'Yes'
                                    }, {
                                        'none': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                        'yes': 'bg-rose-50 text-rose-700 border-rose-200'
                                    })}
                                </div>
                                {record.formal_complaints === 'yes' && record.formal_complaints_reason && (
                                    <p className="text-xs text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-100 font-medium">
                                        <span className="font-semibold text-rose-900">Reason:</span> {record.formal_complaints_reason}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Q7 – Formal Eviction */}
                        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col justify-between gap-3 min-h-[90px]">
                            <span className="text-xs font-semibold text-gray-500 leading-relaxed">
                                7. Was there any eviction or tenancy board/legal action?
                            </span>
                            <div>
                                {renderTextBadge(record.formal_eviction, {
                                    'false': 'No',
                                    'true': 'Yes',
                                    'no': 'No',
                                    'yes': 'Yes'
                                }, {
                                    'false': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    'true': 'bg-rose-50 text-rose-700 border-rose-200',
                                    'no': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    'yes': 'bg-rose-50 text-rose-700 border-rose-200'
                                })}
                            </div>
                        </div>

                        {/* Q8 – Communication */}
                        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col justify-between gap-3 min-h-[90px]">
                            <span className="text-xs font-semibold text-gray-500 leading-relaxed">
                                8. How was communication with the tenant?
                            </span>
                            <div>
                                {renderTextBadge(record.communication_rating, {
                                    'excellent': 'Excellent',
                                    'good': 'Good',
                                    'average': 'Average',
                                    'poor': 'Poor'
                                }, {
                                    'excellent': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    'good': 'bg-blue-50 text-blue-700 border-blue-200',
                                    'average': 'bg-amber-50 text-amber-700 border-amber-200',
                                    'poor': 'bg-rose-50 text-rose-700 border-rose-200'
                                })}
                            </div>
                        </div>

                        {/* Q9 – Would Rent Again */}
                        <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col justify-between gap-3 min-h-[90px]">
                            <span className="text-xs font-semibold text-gray-500 leading-relaxed">
                                9. Would you rent to this tenant again?
                            </span>
                            <div>
                                {renderTextBadge(record.would_rent_again, {
                                    'false': 'No',
                                    'true': 'Yes',
                                    'no': 'No',
                                    'yes': 'Yes'
                                }, {
                                    'false': 'bg-rose-50 text-rose-700 border-rose-200',
                                    'true': 'bg-emerald-50 text-emerald-700 border-emerald-200',
                                    'no': 'bg-rose-50 text-rose-700 border-rose-200',
                                    'yes': 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                })}
                            </div>
                        </div>

                    </div>

                    {/* Tenant Dispute Section */}
                    {record.tenant_dispute ? (
                        <div className="mt-6 bg-orange-50 border border-orange-100 rounded-2xl p-4">
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2 mb-2">
                                    <AlertCircle className="w-5 h-5 text-orange-600" />
                                    <h5 className="font-bold text-orange-950 text-sm">Tenant Response / Dispute</h5>
                                </div>
                                {isTenantView && onDispute && (
                                    <button 
                                        onClick={() => onDispute(record)}
                                        className="text-xs font-bold text-orange-700 hover:text-orange-950 underline"
                                    >
                                        Edit Response
                                    </button>
                                )}
                            </div>
                            <p className="text-sm text-orange-900 leading-relaxed whitespace-pre-wrap pl-7">
                                "{record.tenant_dispute}"
                            </p>
                            <div className="text-xs text-orange-700 mt-2.5 opacity-80 pl-7">
                                Added {format(new Date(record.tenant_disputed_at), 'MMM d, yyyy')}
                            </div>
                        </div>
                    ) : (
                        isTenantView && onDispute && (
                            <div className="mt-6">
                                <button
                                    onClick={() => onDispute(record)}
                                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 font-bold px-4 py-2.5 bg-gray-50 hover:bg-gray-100 rounded-xl border border-gray-200 transition-colors"
                                >
                                    <MessageSquare className="w-4 h-4" />
                                    Add Factual Response / Dispute
                                </button>
                            </div>
                        )
                    )}
                </div>
            )}
        </div>
    );
};

export default RentalHistoryRecordCard;
