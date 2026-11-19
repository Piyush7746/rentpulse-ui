import React from 'react'
import { render } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AppStateProvider, useAppStore } from '../state/AppStateProvider'

/**
 * Renders `ui` inside the app state provider and a router.
 * Returns the testing-library result plus `store` ({ getState, dispatch }).
 */
export function renderWithProviders(ui, { preloadedState = {}, ...renderOptions } = {}) {
    const store = {}

    function CaptureStore() {
        Object.assign(store, useAppStore())
        return null
    }

    function Wrapper({ children }) {
        return (
            <AppStateProvider initialState={preloadedState}>
                <CaptureStore />
                <BrowserRouter>
                    {children}
                </BrowserRouter>
            </AppStateProvider>
        )
    }
    return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) }
}
