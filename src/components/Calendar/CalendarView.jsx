import React, { useState } from 'react'
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, DollarSign, Wrench, Clock } from 'lucide-react'

const CalendarView = ({ leases, payments, maintenanceRequests }) => {
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [selectedDate, setSelectedDate] = useState(new Date())

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))

    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)

    const dateFormat = "d"
    const days = eachDayOfInterval({
        start: startDate,
        end: endDate
    })

    // Helper to get events for a day
    const getDayEvents = (day) => {
        const events = []

        // Leases expiring
        leases?.forEach(lease => {
            if (lease.end_date && isSameDay(new Date(lease.end_date), day)) {
                events.push({ type: 'lease', data: lease })
            }
        })

        // Payments due (pending)
        payments?.forEach(payment => {
            if (payment.due_date && isSameDay(new Date(payment.due_date), day) && payment.status === 'pending') {
                events.push({ type: 'payment', data: payment })
            }
        })

        // Maintenance scheduled
        maintenanceRequests?.forEach(req => {
            if (req.scheduled_date && isSameDay(new Date(req.scheduled_date), day)) {
                events.push({ type: 'maintenance', data: req })
            }
        })

        return events
    }

    const selectedDayEvents = getDayEvents(selectedDate)

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)]">
            {/* Calendar Grid */}
            <div className="flex-1 bg-white rounded-xl shadow-md flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <div className="flex items-center space-x-4">
                        <h2 className="text-lg font-bold text-gray-900">
                            {format(currentMonth, "MMMM yyyy")}
                        </h2>
                        <div className="flex space-x-1">
                            <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                                <ChevronLeft className="h-5 w-5 text-gray-600" />
                            </button>
                            <button onClick={() => setCurrentMonth(new Date())} className="px-2 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-md transition-colors">
                                Today
                            </button>
                            <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
                                <ChevronRight className="h-5 w-5 text-gray-600" />
                            </button>
                        </div>
                    </div>

                    <div className="hidden sm:flex items-center space-x-4 text-xs text-gray-500">
                        <div className="flex items-center">
                            <span className="w-2 h-2 rounded-full bg-red-500 mr-1"></span>
                            Lease Expiry
                        </div>
                        <div className="flex items-center">
                            <span className="w-2 h-2 rounded-full bg-green-500 mr-1"></span>
                            Rent Due
                        </div>
                        <div className="flex items-center">
                            <span className="w-2 h-2 rounded-full bg-orange-500 mr-1"></span>
                            Maintenance
                        </div>
                    </div>
                </div>

                {/* Days Header */}
                <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <div key={day} className="py-2 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar Cells */}
                <div className="grid grid-cols-7 flex-1 auto-rows-fr">
                    {days.map((day, dayIdx) => {
                        const events = getDayEvents(day)
                        const hasLease = events.some(e => e.type === 'lease')
                        const hasPayment = events.some(e => e.type === 'payment')
                        const hasMaintenance = events.some(e => e.type === 'maintenance')
                        const isSelected = isSameDay(day, selectedDate)

                        return (
                            <div
                                key={day.toString()}
                                onClick={() => setSelectedDate(day)}
                                className={`
                  min-h-[80px] p-2 border-b border-r border-gray-100 cursor-pointer transition-colors relative
                  ${!isSameMonth(day, monthStart) ? 'bg-gray-50 text-gray-400' : 'bg-white'}
                  ${isSelected ? 'ring-2 ring-inset ring-primary-500 z-10' : 'hover:bg-gray-50'}
                `}
                            >
                                <div className={`
                  text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full mb-1
                  ${isToday(day) ? 'bg-primary-600 text-white' : ''}
                `}>
                                    {format(day, dateFormat)}
                                </div>

                                <div className="space-y-1">
                                    {hasLease && (
                                        <div className="h-1.5 w-full bg-red-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-red-500 w-full" />
                                        </div>
                                    )}
                                    {hasPayment && (
                                        <div className="h-1.5 w-full bg-emerald-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-emerald-500 w-full" />
                                        </div>
                                    )}
                                    {hasMaintenance && (
                                        <div className="h-1.5 w-full bg-orange-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-orange-400 w-full" />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Sidebar / Details Panel */}
            <div className="w-full lg:w-80 bg-white rounded-xl shadow-md flex flex-col h-full border-l border-gray-100">
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                    <h3 className="font-bold text-gray-900 flex items-center">
                        <CalendarIcon className="h-5 w-5 mr-2 text-primary-600" />
                        {format(selectedDate, "EEEE, MMMM do")}
                    </h3>
                </div>

                <div className="p-4 flex-1 overflow-y-auto space-y-4">
                    {selectedDayEvents.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            <p className="text-sm">No events scheduled for this day.</p>
                        </div>
                    ) : (
                        selectedDayEvents.map((event, idx) => (
                            <div key={idx} className="bg-white border border-gray-200 rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow">
                                {event.type === 'lease' && (
                                    <div className="flex items-start">
                                        <div className="p-2 bg-red-100 rounded-lg text-red-600 mr-3">
                                            <Clock className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Lease Expiring</p>
                                            <p className="text-xs text-gray-600 mt-1">{event.data.property?.title}</p>
                                            <p className="text-xs text-gray-500">{event.data.tenant?.name}</p>
                                        </div>
                                    </div>
                                )}

                                {event.type === 'payment' && (
                                    <div className="flex items-start">
                                        <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600 mr-3">
                                            <DollarSign className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Rent Due</p>
                                            <p className="text-xs text-gray-600 mt-1">{event.data.tenant?.name}</p>
                                            <p className="text-sm font-semibold text-emerald-600">${event.data.amount}</p>
                                        </div>
                                    </div>
                                )}

                                {event.type === 'maintenance' && (
                                    <div className="flex items-start">
                                        <div className="p-2 bg-orange-100 rounded-lg text-orange-600 mr-3">
                                            <Wrench className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">Maintenance</p>
                                            <p className="text-xs text-gray-600 mt-1">{event.data.title}</p>
                                            <p className="text-xs text-gray-500">{event.data.property?.title}</p>
                                            <span className={`inline-block px-2 py-0.5 text-[10px] rounded-full mt-1 uppercase tracking-wide font-medium border ${event.data.priority === 'urgent' ? 'bg-red-50 text-red-700 border-red-200' :
                                                    event.data.priority === 'high' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                                        'bg-blue-50 text-blue-700 border-blue-200'
                                                }`}>
                                                {event.data.priority}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}

export default CalendarView
