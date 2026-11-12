import React from 'react';

/**
 * A premium segmented control component with sliding indicator
 * @param {Object} props
 * @param {Array} props.options - Array of { label, value, icon: LucideIcon }
 * @param {string|number|boolean} props.value - Current selected value
 * @param {function} props.onChange - Callback when value changes
 * @param {string} props.className - Additional container classes
 */
const SegmentedToggle = ({ options, value, onChange, className = "" }) => {
    const activeIndex = options.findIndex(opt => opt.value === value);
    const itemWidth = 100 / options.length;

    return (
        <div className={`flex bg-gray-100 p-1 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden ${className}`}>
            {/* Sliding Indicator */}
            <div
                className="absolute top-1 bottom-1 bg-primary-gradient rounded-lg shadow-sm transition-all duration-300 ease-in-out"
                style={{
                    width: `calc(${itemWidth}% - 4px)`,
                    transform: `translateX(calc(${activeIndex * 100}% + 0px))`
                }}
            />

            {options.map((option) => (
                <button
                    key={String(option.value)}
                    onClick={() => onChange(option.value)}
                    className={`relative z-10 flex-1 px-4 py-1.5 text-xs font-bold transition-colors duration-300 rounded-lg flex items-center justify-center gap-1.5 
                        ${value === option.value ? 'text-white' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    {option.icon && (
                        <option.icon className={`h-3.5 w-3.5 ${value === option.value ? 'text-white/80' : 'text-gray-400'}`} />
                    )}
                    {option.label}
                </button>
            ))}
        </div>
    );
};

export default SegmentedToggle;
