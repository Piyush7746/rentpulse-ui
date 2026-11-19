import { createAction, createReducer } from './core'

export const showNotification = createAction('notifications/showNotification')
export const removeNotification = createAction('notifications/removeNotification')
export const clearAllNotifications = createAction('notifications/clearAllNotifications')

const initialState = {
    notifications: [],
    nextId: 1
}

export default createReducer(initialState, {
    [showNotification.type]: (state, action) => {
        const { type = 'info', message, title, duration = 5000 } = action.payload
        return {
            ...state,
            notifications: [...state.notifications, {
                id: state.nextId,
                type,
                message,
                title,
                duration,
                timestamp: Date.now()
            }],
            nextId: state.nextId + 1,
        }
    },
    [removeNotification.type]: (state, action) => ({
        ...state,
        notifications: state.notifications.filter(notification => notification.id !== action.payload),
    }),
    [clearAllNotifications.type]: (state) => ({ ...state, notifications: [] }),
})
