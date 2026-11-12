import React from 'react'
import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { BrowserRouter } from 'react-router-dom'
import authReducer from '../store/slices/authSlice'
import propertiesReducer from '../store/slices/propertiesSlice'
import tenantsReducer from '../store/slices/tenantsSlice'
import leasesReducer from '../store/slices/leasesSlice'
import paymentsReducer from '../store/slices/paymentsSlice'
import maintenanceReducer from '../store/slices/maintenanceSlice'
import documentsReducer from '../store/slices/documentsSlice'
import uiReducer from '../store/slices/uiSlice'
import historyReducer from '../store/slices/historySlice'
import expensesReducer from '../store/slices/expensesSlice'
import applicationsReducer from '../store/slices/applicationsSlice'
import subscriptionReducer from '../store/slices/subscriptionSlice'

export function renderWithProviders(
    ui,
    {
        preloadedState = {},
        store = configureStore({
            reducer: {
                auth: authReducer,
                properties: propertiesReducer,
                tenants: tenantsReducer,
                leases: leasesReducer,
                payments: paymentsReducer,
                maintenance: maintenanceReducer,
                documents: documentsReducer,
                ui: uiReducer,
                history: historyReducer,
                expenses: expensesReducer,
                applications: applicationsReducer,
                subscription: subscriptionReducer,
            },
            preloadedState,
        }),
        ...renderOptions
    } = {}
) {
    function Wrapper({ children }) {
        return (
            <Provider store={store}>
                <BrowserRouter>
                    {children}
                </BrowserRouter>
            </Provider>
        )
    }
    return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) }
}
