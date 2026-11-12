import React, { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, ChevronDown, X, Check } from 'lucide-react';

const MONTH_NAMES = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const FULL_MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

/**
 * Premium MonthPicker Component
 * @param {string} value - Format "YYYY-MM" or empty string ""
 * @param {function} onChange - Callback with new "YYYY-MM" or ""
 * @param {string} placeholder - Placeholder text when no month is selected
 * @param {boolean} disabled - Whether the picker is disabled
 * @param {string} ariaLabel - Accessible label
 */
const MonthPicker = ({
    id,
    value = '',
    onChange,
    placeholder = 'All Months',
    disabled = false,
    ariaLabel = 'Filter by Month',
    className = ''
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonthIndex = now.getMonth(); // 0-indexed

    // Parse current selected year and month
    let selectedYear = null;
    let selectedMonthIndex = null;
    if (value && value.includes('-')) {
        const [y, m] = value.split('-');
        const parsedYear = parseInt(y, 10);
        const parsedMonth = parseInt(m, 10) - 1;
        if (!isNaN(parsedYear) && !isNaN(parsedMonth)) {
            selectedYear = parsedYear;
            selectedMonthIndex = parsedMonth;
        }
    }

    // Viewing year inside the picker popover
    const [viewYear, setViewYear] = useState(selectedYear || currentYear);

    // Keep viewYear in sync when value changes externally
    useEffect(() => {
        if (selectedYear) {
            setViewYear(selectedYear);
        }
    }, [selectedYear]);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('keydown', handleEscape);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen]);

    const handleSelectMonth = (monthIndex) => {
        const formatted = `${viewYear}-${String(monthIndex + 1).padStart(2, '0')}`;
        onChange?.(formatted);
        setIsOpen(false);
    };

    const handleClear = (e) => {
        e?.stopPropagation();
        onChange?.('');
        setIsOpen(false);
    };

    const handleSelectThisMonth = (e) => {
        e?.stopPropagation();
        const formatted = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, '0')}`;
        onChange?.(formatted);
        setViewYear(currentYear);
        setIsOpen(false);
    };

    const isCurrentMonth = (mIndex) => {
        return viewYear === currentYear && mIndex === currentMonthIndex;
    };

    const isSelectedMonth = (mIndex) => {
        return viewYear === selectedYear && mIndex === selectedMonthIndex;
    };

    const formattedDisplay = selectedMonthIndex !== null && selectedYear !== null
        ? `${FULL_MONTH_NAMES[selectedMonthIndex]} ${selectedYear}`
        : placeholder;

    return (
        <div ref={containerRef} className={`relative inline-block w-full ${className}`}>
            {/* Accessible input that keeps standard test tools, forms, and screen readers in sync */}
            <input
                id={id}
                type="text"
                aria-label={ariaLabel}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                className="sr-only"
                tabIndex={-1}
            />

            {/* Main Trigger Button */}
            <div className="relative flex items-center">
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setIsOpen(!isOpen)}
                    aria-expanded={isOpen}
                    aria-haspopup="dialog"
                    className={`group flex items-center justify-between w-full h-[42px] px-3.5 py-2 text-sm rounded-lg border transition-all duration-150 ${
                        isOpen
                            ? 'border-primary-500 ring-2 ring-primary-500/20 bg-white shadow-sm'
                            : value
                                ? 'border-primary-300 bg-emerald-50/50 text-gray-900 hover:border-primary-500 hover:bg-emerald-50/70 shadow-xs'
                                : 'border-gray-300 bg-white text-gray-700 hover:border-gray-400 hover:bg-gray-50/50 shadow-xs'
                    } ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'cursor-pointer'}`}
                >
                    <div className="flex items-center gap-2.5 truncate">
                        <Calendar className={`w-4 h-4 shrink-0 transition-colors ${value ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-500'}`} />
                        <span className={`truncate text-sm font-medium ${value ? 'text-gray-900 font-semibold' : 'text-gray-500'}`}>
                            {formattedDisplay}
                        </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 ml-1">
                        {value && (
                            <span
                                role="button"
                                tabIndex={0}
                                onClick={handleClear}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        handleClear(e);
                                    }
                                }}
                                title="Clear month filter"
                                className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200/60 rounded-full transition-colors"
                            >
                                <X className="w-3.5 h-3.5" />
                            </span>
                        )}
                        <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180 text-primary-600' : ''}`} />
                    </div>
                </button>
            </div>

            {/* Dropdown Popover */}
            {isOpen && (
                <div
                    className="absolute left-0 mt-1.5 z-50 w-72 bg-white rounded-xl shadow-2xl border border-gray-100 p-3.5 animate-in fade-in zoom-in-95 duration-100"
                    role="dialog"
                    aria-modal="true"
                >
                    {/* Year Selector Header */}
                    <div className="flex items-center justify-between pb-3 mb-2 border-b border-gray-100">
                        <button
                            type="button"
                            onClick={() => setViewYear(prev => prev - 1)}
                            className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Previous Year"
                            aria-label="Previous Year"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        
                        <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-gray-900 tracking-tight">
                                {viewYear}
                            </span>
                            {viewYear === currentYear && (
                                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 rounded">
                                    Current
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => setViewYear(prev => prev + 1)}
                            className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Next Year"
                            aria-label="Next Year"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Month Grid */}
                    <div className="grid grid-cols-3 gap-2 py-1">
                        {MONTH_NAMES.map((name, index) => {
                            const isSelected = isSelectedMonth(index);
                            const isCurrent = isCurrentMonth(index);

                            return (
                                <button
                                    key={name}
                                    type="button"
                                    onClick={() => handleSelectMonth(index)}
                                    className={`relative py-2.5 px-2 text-xs font-semibold rounded-lg transition-all flex flex-col items-center justify-center gap-0.5 ${
                                        isSelected
                                            ? 'bg-primary-600 text-white shadow-sm ring-1 ring-primary-700'
                                            : isCurrent
                                                ? 'bg-primary-50/80 text-primary-700 hover:bg-primary-100 font-bold border border-primary-200'
                                                : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                                    }`}
                                >
                                    <span>{name}</span>
                                    {isCurrent && !isSelected && (
                                        <span className="w-1 h-1 rounded-full bg-primary-600" />
                                    )}
                                    {isSelected && (
                                        <Check className="w-3 h-3 text-white absolute bottom-1 right-1 opacity-80" />
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {/* Quick Presets / Footer */}
                    <div className="flex items-center justify-between pt-3 mt-2 border-t border-gray-100 text-xs">
                        <button
                            type="button"
                            onClick={handleSelectThisMonth}
                            className="font-medium text-primary-700 hover:text-primary-800 hover:underline px-1 py-0.5 rounded transition-colors"
                        >
                            This Month
                        </button>
                        {value && (
                            <button
                                type="button"
                                onClick={handleClear}
                                className="font-medium text-gray-500 hover:text-red-600 px-1 py-0.5 rounded transition-colors"
                            >
                                Clear Selection
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MonthPicker;
