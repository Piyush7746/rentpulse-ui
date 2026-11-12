import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Bell, X, Check, Info, AlertTriangle, AlertCircle } from 'lucide-react';
import { removeNotification, setActiveTab } from '../../store/slices/uiSlice';

const NotificationDropdown = ({ align = 'right' }) => {
    const dispatch = useDispatch();
    const notifications = useSelector(state => state.ui.notifications) || [];
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleNotificationClick = (notification) => {
        setIsOpen(false);
        if (notification.meta?.tab) {
            dispatch(setActiveTab(notification.meta.tab));
        }
    }

    const handleDismiss = (id, e) => {
        e.stopPropagation();
        dispatch(removeNotification(id));
    };

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <Check className="h-5 w-5 text-green-500" />;
            case 'error': return <AlertTriangle className="h-5 w-5 text-red-500" />;
            case 'warning': return <AlertCircle className="h-5 w-5 text-yellow-500" />;
            default: return <Info className="h-5 w-5 text-blue-500" />;
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 rounded-full"
            >
                <span className="sr-only">View notifications</span>
                <Bell className="h-6 w-6" />
                {notifications.length > 0 && (
                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
                )}
            </button>

            {isOpen && (
                <div className={`origin-top-${align} absolute ${align === 'left' ? 'left-0' : 'right-0'} mt-2 w-72 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-[100]`}>
                    <div className="py-1" role="menu" aria-orientation="vertical" aria-labelledby="options-menu">
                        <div className="px-4 py-2 border-b border-gray-100 flex justify-between items-center bg-gray-50 rounded-t-md">
                            <span className="text-sm font-medium text-gray-700">Notifications</span>
                            <span className="text-xs text-gray-500">{notifications.length} unread</span>
                        </div>

                        <div className="max-h-96 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="px-4 py-6 text-center text-sm text-gray-500">
                                    No new notifications
                                </div>
                            ) : (
                                notifications.slice().reverse().map((notification) => (
                                    <div
                                        key={notification.id}
                                        onClick={() => handleNotificationClick(notification)}
                                        className="px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors duration-150 cursor-pointer"
                                    >
                                        <div className="flex items-start">
                                            <div className="flex-shrink-0 mt-0.5">
                                                {getIcon(notification.type)}
                                            </div>
                                            <div className="ml-3 w-0 flex-1 relative">
                                                <div className="flex justify-between items-start">
                                                    <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                                                    <button
                                                        onClick={(e) => handleDismiss(notification.id, e)}
                                                        className="text-gray-400 hover:text-gray-600 focus:outline-none ml-2"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </div>
                                                <p className="mt-1 text-sm text-gray-500 truncate">{notification.message}</p>
                                                <p className="mt-1 text-xs text-gray-400">
                                                    {new Date(notification.id).toLocaleTimeString()}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
