import React, { useEffect, useState } from 'react'
import { CheckCircle, AlertCircle, X, Info } from 'lucide-react'

const Toast = ({ id, type, title, message, onClose, duration = 4000 }) => {
    const [isExiting, setIsExiting] = useState(false)

    useEffect(() => {
        const timer = setTimeout(() => {
            handleClose()
        }, duration)

        return () => clearTimeout(timer)
    }, [duration])

    const handleClose = () => {
        setIsExiting(true)
        setTimeout(() => {
            onClose(id)
        }, 300) // Match exit animation duration
    }

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <CheckCircle className="h-5 w-5 text-green-500" />
            case 'error':
                return <AlertCircle className="h-5 w-5 text-red-500" />
            case 'info':
                return <Info className="h-5 w-5 text-blue-500" />
            default:
                return <CheckCircle className="h-5 w-5 text-green-500" />
        }
    }

    const getColors = () => {
        switch (type) {
            case 'success':
                return 'bg-green-50 border-green-200'
            case 'error':
                return 'bg-red-50 border-red-200'
            case 'info':
                return 'bg-blue-50 border-blue-200'
            default:
                return 'bg-white border-gray-200'
        }
    }

    return (
        <div
            className={`
        flex items-start p-4 mb-3 rounded-lg border shadow-lg max-w-sm w-full transition-all duration-300 transform
        ${getColors()}
        ${isExiting ? 'opacity-0 translate-x-full' : 'opacity-100 translate-x-0'}
      `}
            role="alert"
        >
            <div className="flex-shrink-0 pt-0.5">
                {getIcon()}
            </div>
            <div className="ml-3 flex-1">
                <h3 className={`text-sm font-medium ${type === 'error' ? 'text-red-800' :
                        type === 'success' ? 'text-green-800' :
                            'text-gray-900'
                    }`}>
                    {title}
                </h3>
                {message && (
                    <div className={`mt-1 text-sm ${type === 'error' ? 'text-red-700' :
                            type === 'success' ? 'text-green-700' :
                                'text-gray-500'
                        }`}>
                        {message}
                    </div>
                )}
            </div>
            <button
                onClick={handleClose}
                className={`ml-4 flex-shrink-0 inline-flex rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${type === 'error' ? 'text-red-500 hover:bg-red-100 focus:ring-red-500' :
                        type === 'success' ? 'text-green-500 hover:bg-green-100 focus:ring-green-500' :
                            'text-gray-400 hover:bg-gray-100 focus:ring-gray-500'
                    }`}
            >
                <span className="sr-only">Close</span>
                <X className="h-4 w-4" />
            </button>
        </div>
    )
}

export default Toast
