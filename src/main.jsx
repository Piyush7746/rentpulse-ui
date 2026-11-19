import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppStateProvider } from './state/AppStateProvider.jsx'
import App from './App.jsx'
import ErrorBoundary from './components/Common/ErrorBoundary.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <AppStateProvider>
    <App />
  </AppStateProvider>
)