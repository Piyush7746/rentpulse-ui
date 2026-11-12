import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';

const Modal = ({
    isOpen,
    onClose,
    title,
    children,
    maxWidth = 'max-w-2xl',
    footer,
    fullScreenOnMobile = false
}) => {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return createPortal(
        <div className={`fixed inset-0 z-50 flex items-center justify-center ${fullScreenOnMobile ? 'p-0 sm:p-4 sm:p-6' : 'p-4 sm:p-6'}`}>
            {/* Backdrop */}
            <div
                onClick={onClose}
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-backdrop-fade cursor-pointer"
            />

            {/* Modal Content */}
            <div
                className={`relative w-full ${fullScreenOnMobile ? 'h-full sm:h-auto sm:max-h-[90vh]' : 'max-h-[90vh]'} ${maxWidth} bg-white ${fullScreenOnMobile ? 'rounded-none sm:rounded-2xl' : 'rounded-2xl'} shadow-2xl animate-modal-pop flex flex-col z-10 border border-slate-100`}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100">
                    {typeof title === 'string' ? (
                        <h3 className="text-lg sm:text-xl font-display font-bold text-slate-900">
                            {title}
                        </h3>
                    ) : (
                        title
                    )}
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-colors flex-shrink-0"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Body */}
                <div className="px-4 py-4 sm:px-6 sm:py-6 overflow-y-auto custom-scrollbar flex-1">
                    {children}
                </div>

                {/* Footer */}
                {footer && (
                    <div className="px-4 py-3 sm:px-6 sm:py-4 bg-slate-50 border-t border-slate-100 rounded-b-2xl flex justify-end">
                        {footer}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};

export default Modal;
