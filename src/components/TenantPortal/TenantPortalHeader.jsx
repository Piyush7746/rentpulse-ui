import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '../../state/AppStateProvider'
import { useAuth } from '../../contexts/AuthContext'
import { Home, LogOut, User } from 'lucide-react'
import NotificationDropdown from '../Common/NotificationDropdown'
import { showConfirmMessage, hideMessageModal } from '../../state/ui'

const TenantPortalHeader = () => {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const handleSignOut = () => {
    dispatch(showConfirmMessage({
      message: 'Are you sure you want to sign out?',
      onConfirm: async () => {
        dispatch(hideMessageModal())
        navigate('/')
        await signOut()
      }
    }))
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex items-center space-x-3">
              <div className="h-10 w-10 bg-primary-gradient rounded-xl flex items-center justify-center shadow-lg">
                <Home className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-primary-gradient bg-clip-text text-transparent tracking-tight">
                  RentPulse Portal
                </h1>
                <p className="hidden sm:block text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                  Fell like home
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center gap-3 px-4 py-2 bg-gray-50 rounded-xl border border-gray-100">
              <div className="p-1.5 bg-white rounded-lg shadow-sm">
                <User className="h-4 w-4 text-primary-600" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-gray-900 leading-none">Resident</p>
                <p className="text-[10px] text-gray-400 mt-1 leading-none">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center">
              <NotificationDropdown />
            </div>

            <button
              onClick={handleSignOut}
              className="group p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
              title="Sign out"
            >
              <LogOut className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default TenantPortalHeader