import React from 'react';

const Badge = ({ children, variant = 'default', className = '' }) => {
    const baseStyles = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset";

    const variants = {
        default: "bg-slate-50 text-slate-600 ring-slate-500/10",
        success: "bg-green-50 text-green-700 ring-green-600/20",
        warning: "bg-yellow-50 text-yellow-800 ring-yellow-600/20",
        danger: "bg-red-50 text-red-700 ring-red-600/10",
        primary: "bg-primary-50 text-primary-700 ring-primary-700/10",
        secondary: "bg-secondary-50 text-secondary-700 ring-secondary-700/10",
    };

    return (
        <span className={`${baseStyles} ${variants[variant]} ${className}`}>
            {children}
        </span>
    );
};

export default Badge;
