import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const SlideDrawer = ({ 
    isOpen, 
    onClose, 
    title, 
    subtitle,
    children, 
    width = 'max-w-xl' 
}) => {
    const drawerRef = useRef(null);

    // Close on escape key
    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === 'Escape') onClose();
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop */}
            <div 
                className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity duration-300 animate-fadeIn"
                onClick={onClose}
                aria-hidden="true"
            />
            
            {/* Slide-over container */}
            <div className="fixed inset-y-0 right-0 flex max-w-full pointer-events-none">
                <div 
                    ref={drawerRef}
                    className={`pointer-events-auto w-screen ${width} bg-white shadow-2xl flex flex-col transform transition-transform ease-out duration-300 animate-slideLeft border-l border-gray-200`}
                >
                    {/* Optional Drawer Header */}
                    {title && (
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white flex-shrink-0">
                            <div>
                                <h2 className="text-base font-bold text-gray-900 leading-tight">
                                    {title}
                                </h2>
                                {subtitle && (
                                    <p className="text-xs text-gray-500 mt-0.5 font-medium">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                className="p-2 -mr-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors focus:outline-none"
                                onClick={onClose}
                            >
                                <span className="sr-only">Close panel</span>
                                <X className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>
                    )}

                    {/* Content wrapper with scroll */}
                    <div className="flex-1 overflow-y-auto bg-gray-50/50">
                        {children}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SlideDrawer;
