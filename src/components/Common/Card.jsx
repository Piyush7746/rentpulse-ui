import React from 'react';

const Card = ({ children, className = '', variant = 'default', ...props }) => {
    const baseStyles = "rounded-xl transition-all duration-300";

    const variants = {
        default: "bg-white shadow-soft border border-slate-100 hover:shadow-lg",
        glass: "bg-white/80 backdrop-blur-md border border-white/20 shadow-lg",
        flat: "bg-slate-50 border border-slate-100",
        interactive: "bg-white shadow-soft border border-slate-100 hover:shadow-lg hover:-translate-y-1 cursor-pointer",
        premium: "glass-card premium-card"
    };

    return (
        <div
            className={`${baseStyles} ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </div>
    );
};

export default Card;
