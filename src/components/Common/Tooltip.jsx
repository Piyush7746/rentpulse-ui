import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

const Tooltip = ({ text, children, position = 'right', disabled = false }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [coords, setCoords] = useState({ top: 0, left: 0 });
    const targetRef = useRef(null);

    const updateCoords = () => {
        if (targetRef.current) {
            const rect = targetRef.current.getBoundingClientRect();
            const scrollX = window.scrollX;
            const scrollY = window.scrollY;

            let top = 0;
            let left = 0;

            switch (position) {
                case 'top':
                    top = rect.top + scrollY - 10;
                    left = rect.left + scrollX + rect.width / 2;
                    break;
                case 'bottom':
                    top = rect.bottom + scrollY + 10;
                    left = rect.left + scrollX + rect.width / 2;
                    break;
                case 'left':
                    top = rect.top + scrollY + rect.height / 2;
                    left = rect.left + scrollX - 10;
                    break;
                case 'right':
                    top = rect.top + scrollY + rect.height / 2;
                    left = rect.right + scrollX + 10;
                    break;
            }
            setCoords({ top, left });
        }
    };

    useEffect(() => {
        if (isVisible) {
            updateCoords();
            window.addEventListener('scroll', updateCoords);
            window.addEventListener('resize', updateCoords);
        }
        return () => {
            window.removeEventListener('scroll', updateCoords);
            window.removeEventListener('resize', updateCoords);
        };
    }, [isVisible]);

    if (disabled || !text) return children;

    const positionClasses = {
        top: '-translate-x-1/2 -translate-y-full',
        bottom: '-translate-x-1/2',
        left: '-translate-x-full -translate-y-1/2',
        right: '-translate-y-1/2'
    };

    return (
        <>
            <div
                ref={targetRef}
                className="flex items-center w-full"
                onMouseEnter={() => setIsVisible(true)}
                onMouseLeave={() => setIsVisible(false)}
            >
                {children}
            </div>
            {isVisible && createPortal(
                <div
                    style={{ top: coords.top, left: coords.left }}
                    className={`fixed z-[9999] whitespace-nowrap bg-slate-900 border border-slate-800 text-white text-[11px] font-medium px-2.5 py-1.5 rounded-lg shadow-2xl animate-fade-in-fast pointer-events-none drop-shadow-lg ${positionClasses[position]}`}
                >
                    {text}
                </div >,
                document.body
            )}
        </>
    );
};

export default Tooltip;
