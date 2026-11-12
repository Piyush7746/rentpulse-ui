import { CheckCircle, AlertCircle, X, Loader2 } from 'lucide-react'

const MessageModal = ({ isOpen, type, title, message, onClose, onConfirm, confirmText = 'OK', cancelText = 'Cancel', isLoading = false }) => {
  if (!isOpen) return null

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-12 w-12 text-green-600" />
      case 'error':
        return <AlertCircle className="h-12 w-12 text-red-600" />
      case 'confirm':
        return <AlertCircle className="h-12 w-12 text-orange-600" />
      default:
        return <AlertCircle className="h-12 w-12 text-blue-600" />
    }
  }

  const getButtonColor = () => {
    switch (type) {
      case 'success':
        return 'bg-green-600 hover:bg-green-700'
      case 'error':
        return 'bg-red-600 hover:bg-red-700'
      case 'confirm':
        return 'bg-orange-600 hover:bg-orange-700'
      default:
        return 'bg-blue-600 hover:bg-blue-700'
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-center mb-4">
            {getIcon()}
          </div>

          <div className="text-center">
            <h3 className="text-lg font-bold text-gray-900 mb-2">{title}</h3>
            <p className="text-gray-600 mb-6">{message}</p>
          </div>

          <div className="flex justify-center space-x-3">
            {type === 'confirm' && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (onClose && !isLoading) onClose();
                }}
                disabled={isLoading}
                className={`px-4 py-2 border border-gray-300 rounded-lg text-gray-700 transition-colors ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}`}
              >
                {cancelText}
              </button>
            )}
            <button
              onClick={onConfirm || onClose}
              disabled={isLoading}
              className={`px-4 py-2 text-white rounded-lg transition-colors flex items-center justify-center min-w-[80px] ${getButtonColor()} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                confirmText
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MessageModal