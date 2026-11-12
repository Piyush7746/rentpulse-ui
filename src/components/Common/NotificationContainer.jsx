import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import Toast from './Toast'
import { removeToast, showNotification, showInfoMessage } from '../../store/slices/uiSlice'
import { addMaintenanceRequest, updateMaintenanceRequestItem } from '../../store/slices/maintenanceSlice'
import { addPaymentItem } from '../../store/slices/paymentsSlice'
import { useSocket } from '../../contexts/SocketContext'
import { useAuth } from '../../contexts/AuthContext'

const NotificationContainer = () => {
    const dispatch = useDispatch()
    const toasts = useSelector(state => state.ui.toasts)
    const socket = useSocket()
    const { user } = useAuth()

    useEffect(() => {
        if (!socket || !user) return

        const handleNewMaintenance = (data) => {
            // Notify Landlord OR Tenant
            if (data.owner_id === user.id || data.tenant?.user_id === user.id) {
                dispatch(showNotification({
                    type: 'info',
                    title: 'New Maintenance Request',
                    message: `${data.tenant?.name || 'A tenant'} submitted a request: ${data.title}`,
                    meta: { tab: 'maintenance', id: data.id }
                }))
                // Update Data Store
                dispatch(addMaintenanceRequest(data))
            }
        }

        const handleUpdateMaintenance = (data) => {
            if (data.owner_id === user.id || data.tenant?.user_id === user.id) {
                // UPDATE: Use showInfoMessage (Toast Only) instead of showNotification (Bell + Toast)
                dispatch(showInfoMessage({
                    title: 'Maintenance Updated',
                    message: `Request "${data.title}" was updated to ${data.status.replace('_', ' ')}.`,
                }))
                // Update Data Store
                dispatch(updateMaintenanceRequestItem(data))
            }
        }

        const handleNewPayment = (data) => {
            if (data.owner_id === user.id || data.tenant?.user_id === user.id) {
                dispatch(showNotification({
                    type: 'success',
                    title: 'Payment Processed',
                    message: `Payment of $${data.amount} processed successfully.`,
                    meta: { tab: 'payments', id: data.id }
                }))
                // Update Data Store
                dispatch(addPaymentItem(data))
            }
        }

        socket.on('new_maintenance', handleNewMaintenance)
        socket.on('update_maintenance', handleUpdateMaintenance)
        socket.on('new_payment', handleNewPayment)

        return () => {
            socket.off('new_maintenance', handleNewMaintenance)
            socket.off('update_maintenance', handleUpdateMaintenance)
            socket.off('new_payment', handleNewPayment)
        }
    }, [socket, user, dispatch])

    if (!toasts || toasts.length === 0) return null

    return (
        <div className="fixed bottom-4 right-4 z-[9999] flex flex-col items-end pointer-events-none">
            <div className="pointer-events-auto">
                {toasts.map(notification => (
                    <Toast
                        key={notification.id}
                        {...notification}
                        onClose={(id) => dispatch(removeToast(id))}
                    />
                ))}
            </div>
        </div>
    )
}

export default NotificationContainer
