import React from 'react'

const ActiveLeasesSection = ({ activeLeases, leaseDocuments, onViewDocument, formatDate }) => (
    <div className="glass-card rounded-2xl p-6 premium-card">
        <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <span className="p-2 bg-primary-gradient rounded-lg text-white">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
            </span>
            Active Leases
        </h3>
        {activeLeases.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                <p className="text-gray-500">No active leases found.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {activeLeases.map((lease) => (
                    <div key={lease.id} className="group bg-white rounded-xl p-5 border border-gray-100 hover:border-primary-200 transition-all shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h4 className="font-bold text-gray-900 text-lg group-hover:text-primary-700 transition-colors">
                                    {lease.property?.title}
                                </h4>
                                <p className="text-gray-500 text-sm flex items-center gap-1 mt-1">
                                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    {lease.property?.address}
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-primary-50 rounded-lg p-3">
                                <span className="text-[10px] text-primary-600 font-bold uppercase tracking-wider block mb-1">Monthly Rent</span>
                                <span className="text-lg font-bold text-primary-900">${lease.monthly_rent}</span>
                            </div>
                            <div className="bg-gray-50 rounded-lg p-3">
                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block mb-1">Status</span>
                                <span className="text-sm font-bold text-gray-700">Leased</span>
                            </div>
                        </div>

                        <div className="space-y-2 text-sm text-gray-600 mb-6">
                            <div className="flex justify-between items-center px-1">
                                <span>Start Date</span>
                                <span className="font-medium text-gray-900">{formatDate(lease.start_date)}</span>
                            </div>
                            <div className="flex justify-between items-center px-1">
                                <span>End Date</span>
                                <span className="font-medium text-gray-900">{formatDate(lease.end_date)}</span>
                            </div>
                        </div>

                        <div className="mt-auto">
                            {(() => {
                                const leaseDoc = leaseDocuments.find(doc => doc.lease_id === lease.id)
                                return leaseDoc ? (
                                    <button
                                        onClick={() => onViewDocument(leaseDoc)}
                                        className="w-full flex items-center justify-center gap-2 
                                            px-4 py-2.5 bg-gray-900 text-white rounded-xl 
                                            hover:bg-primary-gradient transition-all font-medium text-sm shadow-md"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        View Agreement
                                    </button>
                                ) : (
                                    <div className="text-center py-2 px-4 bg-gray-50 rounded-xl text-xs text-gray-400 italic">
                                        No agreement uploaded
                                    </div>
                                )
                            })()}
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
)

export default ActiveLeasesSection
