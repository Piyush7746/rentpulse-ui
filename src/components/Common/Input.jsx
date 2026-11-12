import React from 'react';

const Input = ({ label, error, className = '', ...props }) => {
    const inputId = props.id || props.name;
    return (
        <div className={className}>
            {label && (
                <label
                    htmlFor={inputId}
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                    {label}
                </label>
            )}
            <input
                id={inputId}
                className={`
          w-full px-4 py-2.5 bg-white border rounded-xl text-slate-900 placeholder-slate-400
          transition-all duration-300 transform
          focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 focus:shadow-lg focus:shadow-emerald-500/10 focus:-translate-y-0.5
          disabled:bg-slate-50 disabled:text-slate-500
          ${error
                        ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }
        `}
                {...props}
            />
            {error && (
                <p className="mt-1.5 text-sm text-red-600 flex items-center animate-fade-in">
                    {error}
                </p>
            )}
        </div>
    );
};

export const Select = ({ label, error, children, className = '', ...props }) => {
    const selectId = props.id || props.name;
    return (
        <div className={className}>
            {label && (
                <label
                    htmlFor={selectId}
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                    {label}
                </label>
            )}
            <div className="relative">
                <select
                    id={selectId}
                    className={`
            w-full px-4 py-2.5 bg-white border rounded-xl text-slate-900 appearance-none
            transition-all duration-300 transform
            focus:outline-none focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 focus:shadow-lg focus:shadow-emerald-500/10 focus:-translate-y-0.5
            disabled:bg-slate-50 disabled:text-slate-500
            ${error
                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20'
                            : 'border-slate-200 hover:border-slate-300'
                        }
          `}
                    {...props}
                >
                    {children}
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-500">
                    <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                        <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                    </svg>
                </div>
            </div>
            {error && (
                <p className="mt-1.5 text-sm text-red-600 animate-fade-in">
                    {error}
                </p>
            )}
        </div>
    );
};

export default Input;
