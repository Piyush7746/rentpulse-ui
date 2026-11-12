import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    notifications: [],
    nextId: 1
}

const notificationSlice = createSlice({
    name: 'notifications',
    initialState,
    reducers: {
        showNotification: (state, action) => {
            const { type = 'info', message, title, duration = 5000 } = action.payload

            state.notifications.push({
                id: state.nextId++,
                type,
                message,
                title,
                duration,
                timestamp: Date.now()
            })
        },

        removeNotification: (state, action) => {
            state.notifications = state.notifications.filter(
                notification => notification.id !== action.payload
            )
        },

        clearAllNotifications: (state) => {
            state.notifications = []
        }
    }
})

export const { showNotification, removeNotification, clearAllNotifications } = notificationSlice.actions
export default notificationSlice.reducer
