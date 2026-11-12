import { useState } from 'react'
import {
    format,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths,
    isToday
} from 'date-fns'
import {
    ChevronLeft,
    ChevronRight,
    Calendar as CalendarIcon,
    DollarSign,
    Wrench,
    Clock,
    Plus
} from 'lucide-react'
import Tooltip from '../Common/Tooltip'

const ModernCalendar = ({
    leases,
    payments,
    maintenanceRequests,
    onAddLease,
    onAddPayment,
    onAddMaintenance,
    isReadOnly
}) => {
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [selectedDate, setSelectedDate] = useState(new Date())
    const [showAddMenu, setShowAddMenu] = useState(false)

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1))
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1))

    const monthStart = startOfMonth(currentMonth)
    const monthEnd = endOfMonth(monthStart)
    const startDate = startOfWeek(monthStart)
    const endDate = endOfWeek(monthEnd)

    const days = eachDayOfInterval({ start: startDate, end: endDate })

    // Helper to get events for a day
    const getDayEvents = (day) => {
        const events = []

        // Leases
        leases?.forEach(lease => {
            if (lease.end_date && isSameDay(new Date(lease.end_date), day)) {
                events.push({
                    id: `lease-${lease.id}`,
                    type: 'lease',
                    title: 'Lease Expiring',
                    detail: lease.property?.title,
                    priority: 'high'
                })
            }
        })

        // Payments
        payments?.forEach(payment => {
            const isMatch = payment.due_date &&
                isSameDay(new Date(payment.due_date), day) &&
                payment.status === 'pending'
            if (isMatch) {
                events.push({
                    id: `pay-${payment.id}`,
                    type: 'payment',
                    title: 'Rent Due',
                    detail: `$${payment.amount} - ${payment.tenant?.name}`,
                    priority: 'medium'
                })
            }
        })

        // Maintenance
        maintenanceRequests?.forEach(req => {
            if (req.scheduled_date && isSameDay(new Date(req.scheduled_date), day)) {
                events.push({
                    id: `maint-${req.id}`,
                    type: 'maintenance',
                    title: req.title,
                    detail: req.property?.title,
                    priority: req.priority
                })
            }
        })

        return events
    }

    const selectedDayEvents = getDayEvents(selectedDate)

    const StatusDot = ({ type }) => {
        const colors = {
            lease: 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]',
            payment: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]',
            maintenance: 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]'
        }
        return (
            <div className={`h-1.5 w-1.5 rounded-full ${colors[type] || 'bg-gray-400'}`} />
        )
    }

    const EventPill = ({ event }) => {
        const colors = {
            lease: 'bg-red-50 text-red-700 border-red-100',
            payment: 'bg-emerald-50 text-emerald-700 border-emerald-100',
            maintenance: 'bg-orange-50 text-orange-700 border-orange-100'
        }
        return (
            <div className={`text-[10px] px-1.5 py-0.5 rounded border mb-0.5 truncate font-medium 
                ${colors[event.type] || 'bg-gray-100 text-gray-700'}`}>
                {event.type === 'payment' ? '$' : ''}{event.title}
            </div>
        )
    }

    return (
        <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-gray-200 
            overflow-hidden">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between 
                px-4 sm:px-6 py-4 border-b border-gray-200 bg-white gap-3 sm:gap-0">
                <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center gap-2">
                        {format(currentMonth, "MMMM yyyy")}
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                        Manage your schedule and upcoming events
                    </p>
                </div>

                <div className="flex items-center space-x-2 bg-gray-50 p-1 rounded-lg border 
                    border-gray-200">
                    <button
                        onClick={prevMonth}
                        className="p-2 hover:bg-white hover:shadow-sm rounded-md 
                            transition-all text-gray-600"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                        onClick={() => setCurrentMonth(new Date())}
                        className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold 
                            text-gray-700 hover:bg-white hover:shadow-sm rounded-md transition-all"
                    >
                        Today
                    </button>
                    <button
                        onClick={nextMonth}
                        className="p-2 hover:bg-white hover:shadow-sm rounded-md 
                            transition-all text-gray-600"
                    >
                        <ChevronRight className="h-5 w-5" />
                    </button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
                {/* Main Calendar Grid */}
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Weekday Headers */}
                    <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50/50">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                            <div
                                key={day}
                                className="py-2 sm:py-3 text-center text-[10px] sm:text-xs 
                                    font-semibold text-gray-500 uppercase tracking-wider"
                            >
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 flex-1 auto-rows-fr bg-gray-200 gap-px 
                        border-b border-gray-200">
                        {days.map((day, dayIdx) => {
                            const events = getDayEvents(day)
                            const isSelected = isSameDay(day, selectedDate)
                            const isCurrentMonth = isSameMonth(day, monthStart)

                            return (
                                <div
                                    key={day.toString()}
                                    onClick={() => setSelectedDate(day)}
                                    className={`
                                        bg-white min-h-[60px] sm:min-h-[100px] p-1 sm:p-2 
                                        cursor-pointer transition-colors relative group
                                        ${!isCurrentMonth ? 'bg-gray-50/50' : ''}
                                        ${isSelected ? 'ring-2 ring-inset ring-primary-500 z-10'
                                            : 'hover:bg-gray-50'}
                                    `}
                                >
                                    <div className="flex justify-between items-start mb-1">
                                        <span className={`
                                            text-xs sm:text-sm font-bold h-6 w-6 sm:h-7 sm:w-7 
                                            flex items-center justify-center rounded-full transition-all
                                            ${isToday(day)
                                                ? 'bg-primary-600 text-white shadow-md'
                                                : isCurrentMonth
                                                    ? isSelected
                                                        ? 'bg-primary-50 text-primary-700'
                                                        : 'text-gray-900 group-hover:bg-gray-100'
                                                    : 'text-gray-400'}
                                        `}>
                                            {format(day, "d")}
                                        </span>
                                    </div>

                                    {/* Mobile View: Dots */}
                                    <div className="flex sm:hidden gap-1 mt-1 flex-wrap h-2 items-center justify-center">
                                        {events.slice(0, 3).map((event, idx) => (
                                            <StatusDot key={idx} type={event.type} />
                                        ))}
                                        {events.length > 3 && (
                                            <div className="h-1 w-1 rounded-full bg-gray-300" />
                                        )}
                                    </div>

                                    {/* Desktop View: Text Pills */}
                                    <div className="hidden sm:block space-y-0.5 sm:space-y-1 overflow-y-auto 
                                        max-h-[40px] sm:max-h-[80px] custom-scrollbar">
                                        {events.slice(0, 2).map((event, idx) => (
                                            <EventPill key={idx} event={event} />
                                        ))}
                                        {events.length > 2 && (
                                            <div className="text-[9px] sm:text-[10px] text-gray-400 
                                                pl-1 font-medium">
                                                + {events.length - 2} more
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Right Detailed Sidebar */}
                <div className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-gray-200 
                    bg-white flex flex-col shadow-[0_-4px_15px_-3px_rgba(0,0,0,0.05)] 
                    lg:shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] z-20 max-h-[350px] lg:max-h-none overflow-hidden">
                    <div className="p-4 sm:p-6 border-b border-gray-100 bg-gradient-to-br 
                        from-primary-50/50 via-white to-white flex-shrink-0">
                        <h3 className="text-base sm:text-lg font-bold text-gray-900">
                            {format(selectedDate, "EEEE")}
                        </h3>
                        <p className="text-sm sm:text-base text-primary-600 font-bold">
                            {format(selectedDate, "MMMM do, yyyy")}
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                        {selectedDayEvents.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 lg:h-full 
                                text-gray-400 text-center animate-fade-in">
                                <div className="w-16 h-16 bg-gray-50 rounded-2xl flex 
                                    items-center justify-center mb-4 border border-gray-100 shadow-inner">
                                    <CalendarIcon className="h-8 w-8 text-gray-200" />
                                </div>
                                <h4 className="text-gray-900 font-bold text-sm mb-1">Clear Schedule</h4>
                                <p className="text-xs max-w-[160px] mx-auto text-gray-400 px-4">No events or reminders for this day.</p>
                                <div className="relative mt-6">
                                    <Tooltip
                                        text={isReadOnly ? "Subscription ended. Upgrade to add events." : ""}
                                        disabled={!isReadOnly}
                                        position="top"
                                    >
                                        <button
                                            onClick={() => !isReadOnly && setShowAddMenu(!showAddMenu)}
                                            className={`px-4 py-2 bg-gray-50 rounded-xl border border-gray-200 text-xs font-bold flex items-center gap-2 transition-all ${isReadOnly ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:shadow-md text-primary-600'}`}
                                        >
                                            <Plus className="h-3.5 w-4" />
                                            Add Something
                                        </button>
                                    </Tooltip>
                                    {showAddMenu && !isReadOnly && (
                                        <div className="absolute bottom-full mb-2 left-1/2 
                                            -translate-x-1/2 bg-white rounded-2xl shadow-2xl 
                                            border border-gray-100 py-2 w-52 z-50 animate-slide-up">
                                            <button
                                                onClick={() => {
                                                    setShowAddMenu(false)
                                                    onAddLease?.(selectedDate)
                                                }}
                                                className="w-full px-4 py-2.5 text-left text-xs font-bold
                                                    hover:bg-primary-50 hover:text-primary-700 flex items-center gap-3 transition-colors text-gray-600"
                                            >
                                                <div className="p-1.5 bg-red-50 rounded-lg"><Clock className="h-3.5 w-3.5 text-red-500" /></div>
                                                Add Lease
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setShowAddMenu(false)
                                                    onAddPayment?.(selectedDate)
                                                }}
                                                className="w-full px-4 py-2.5 text-left text-xs font-bold
                                                    hover:bg-primary-50 hover:text-primary-700 flex items-center gap-3 transition-colors text-gray-600"
                                            >
                                                <div className="p-1.5 bg-emerald-50 rounded-lg"><DollarSign className="h-3.5 w-3.5 text-emerald-500" /></div>
                                                Add Payment
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setShowAddMenu(false)
                                                    onAddMaintenance?.(selectedDate)
                                                }}
                                                className="w-full px-4 py-2.5 text-left text-xs font-bold
                                                    hover:bg-primary-50 hover:text-primary-700 flex items-center gap-3 transition-colors text-gray-600"
                                            >
                                                <div className="p-1.5 bg-orange-50 rounded-lg"><Wrench className="h-3.5 w-3.5 text-orange-500" /></div>
                                                Add Maintenance
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4 animate-slide-up">
                                {selectedDayEvents.map((event, idx) => (
                                    <div key={idx} className={`
                                        rounded-2xl p-4 border-2 transition-all hover:scale-[1.02] active:scale-[0.98]
                                        ${event.type === 'lease'
                                            ? 'bg-red-50/30 border-red-100/40 text-red-900 shadow-sm' :
                                            event.type === 'payment'
                                                ? 'bg-emerald-50/30 border-emerald-100/40 text-emerald-900 shadow-sm' :
                                                'bg-orange-50/30 border-orange-100/40 text-orange-900 shadow-sm'}
                                    `}>
                                        <div className="flex items-start gap-4">
                                            <div className={`p-2.5 rounded-xl shrink-0 shadow-sm
                                                ${event.type === 'lease'
                                                    ? 'bg-white text-red-600' :
                                                    event.type === 'payment'
                                                        ? 'bg-white text-emerald-600'
                                                        : 'bg-white text-orange-600'
                                                }`}>
                                                {event.type === 'lease'
                                                    ? <Clock className="h-5 w-5" /> :
                                                    event.type === 'payment'
                                                        ? <DollarSign className="h-5 w-5" />
                                                        : <Wrench className="h-5 w-5" />}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2 mb-1">
                                                    <p className="text-sm font-bold truncate">
                                                        {event.title}
                                                    </p>
                                                    <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-tighter
                                                        ${event.type === 'lease' ? 'bg-red-100' : event.type === 'payment' ? 'bg-emerald-100' : 'bg-orange-100'}`}>
                                                        {event.type}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-600 font-medium leading-relaxed">
                                                    {event.detail}
                                                </p>
                                                {event.priority && (
                                                    <div className="flex items-center gap-1.5 mt-3">
                                                        <div className={`h-1.5 w-1.5 rounded-full ${event.priority === 'high' ? 'bg-red-500' : 'bg-orange-500'}`} />
                                                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                                                            {event.priority} Priority
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ModernCalendar
