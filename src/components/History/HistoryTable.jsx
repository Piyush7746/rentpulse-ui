import React from 'react'
import { User, DollarSign, Wrench, FileText, Home, Activity, Clock } from 'lucide-react'
import TableRowSkeleton from '../Common/TableRowSkeleton'

const HistoryTable = ({ loading, records, activeTab, formatDate }) => {
    const getIcon = (type) => {
        switch (type) {
            case 'tenant_moved_in':
            case 'move_in':
                return <User className="h-4 w-4 text-green-600" />
            case 'tenant_moved_out':
            case 'move_out':
                return <User className="h-4 w-4 text-red-600" />
            case 'payment_received':
                return <DollarSign className="h-4 w-4 text-green-600" />
            case 'payment_overdue':
                return <DollarSign className="h-4 w-4 text-red-600" />
            case 'maintenance_requested':
                return <Wrench className="h-4 w-4 text-orange-600" />
            case 'maintenance_completed':
                return <Wrench className="h-4 w-4 text-green-600" />
            case 'lease_created':
                return <FileText className="h-4 w-4 text-blue-600" />
            case 'property_created':
            case 'property_updated':
                return <Home className="h-4 w-4 text-blue-600" />
            default:
                return <Activity className="h-4 w-4 text-gray-600" />
        }
    }

    const getValues = (item) => {
        let oldVal = '-';
        let newVal = '-'
        if (item.activity_type.includes('created')) {
            newVal = item.tenant_snapshot?.name ||
                item.property_snapshot?.title ||
                item.title
        } else if (item.activity_type.includes('deleted')) {
            oldVal = item.tenant_snapshot?.name ||
                item.property_snapshot?.title ||
                item.title;
            newVal = 'Deleted'
        } else if (item.activity_type.includes('updated')) {
            const oldS = item.metadata?.old_snapshot;
            const newS = item.metadata?.new_snapshot
            if (oldS && newS) {
                if (activeTab === 'tenant') {
                    if (oldS.name !== newS.name) {
                        oldVal = oldS.name;
                        newVal = newS.name
                    } else {
                        oldVal = 'Details updated';
                        newVal = 'See snapshot'
                    }
                } else {
                    if (oldS.title !== newS.title) {
                        oldVal = oldS.title;
                        newVal = newS.title
                    } else {
                        oldVal = 'Details updated';
                        newVal = 'See snapshot'
                    }
                }
            } else {
                oldVal = 'Previous state';
                newVal = item.tenant_snapshot?.name ||
                    item.property_snapshot?.title ||
                    'Updated'
            }
        } else {
            oldVal = item.description || '-';
            newVal = item.title || '-'
        }
        return { oldVal, newVal }
    }

    return (
        <div className="p-6">
            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {['Entity', 'Action', 'From', 'To', 'Time', 'By'].map(h => (
                                <th
                                    key={h}
                                    className="px-6 py-3 text-left text-xs font-medium 
                                        text-gray-500 uppercase"
                                >
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y">
                        {loading ? (
                            <TableRowSkeleton rows={5} columns={6} />
                        ) : records.map(item => {
                            const { date, time } = formatDate(item.created_at);
                            const { oldVal, newVal } = getValues(item)
                            return (
                                <tr key={item.id} className="hover:bg-gray-50 text-sm">
                                    <td className="px-6 py-4 flex items-center">
                                        {getIcon(item.activity_type)}
                                        <span className="ml-2 font-medium capitalize">
                                            {activeTab}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="px-2 py-1 rounded-full text-xs font-semibold 
                                            bg-gray-100">
                                            {item.activity_type.replace(/_/g, ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 truncate max-w-xs">{oldVal}</td>
                                    <td className="px-6 py-4 truncate max-w-xs">{newVal}</td>
                                    <td className="px-6 py-4 text-gray-500">
                                        <div>{date}</div>
                                        <div className="text-xs">{time}</div>
                                    </td>
                                    <td className="px-6 py-4 flex items-center">
                                        <User className="h-4 w-4 text-gray-400 mr-2" />
                                        {item.tenant?.name || item.tenant_snapshot?.name || 'System'}
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
            {/* Mobile */}
            <div className="md:hidden space-y-4">
                {loading ? (
                    <div className="animate-pulse space-y-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 bg-gray-100 rounded-lg" />
                        ))}
                    </div>
                ) : records.map(item => {
                    const { date, time } = formatDate(item.created_at);
                    const { oldVal, newVal } = getValues(item)
                    return (
                        <div key={item.id} className="bg-white border rounded-lg p-4 shadow-sm text-sm">
                            <div className="flex justify-between mb-2 pb-2 border-b">
                                <div className="flex items-center">
                                    {getIcon(item.activity_type)}
                                    <span className="ml-2 font-semibold capitalize">
                                        {activeTab}
                                    </span>
                                </div>
                                <span className="text-xs bg-gray-100 px-2 py-1 rounded-full">
                                    {item.activity_type.replace(/_/g, ' ')}
                                </span>
                            </div>
                            <div className="grid grid-cols-2 gap-4 mb-2">
                                <div>
                                    <span className="text-xs text-gray-500 uppercase">From</span>
                                    <div className="font-medium truncate">{oldVal}</div>
                                </div>
                                <div>
                                    <span className="text-xs text-gray-500 uppercase">To</span>
                                    <div className="font-medium truncate">{newVal}</div>
                                </div>
                            </div>
                            <div className="flex justify-between text-xs text-gray-500">
                                <div className="flex items-center">
                                    <Clock className="h-3 w-3 mr-1" /> {date} {time}
                                </div>
                                <div className="flex items-center">
                                    <User className="h-3 w-3 mr-1" />
                                    {item.tenant?.name || 'System'}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default HistoryTable
