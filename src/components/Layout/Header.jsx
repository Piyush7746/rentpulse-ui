import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useAuth } from '../../contexts/AuthContext'
import { useAdmin } from '../../contexts/AdminContext'
import { Home, LogOut, User, Menu, Shield } from 'lucide-react'
import { showPricingModal, setActiveTab } from '../../store/slices/uiSlice'
import OrganizationSwitcher from '../Common/OrganizationSwitcher'

const Header = () => {
  const { user, signOut } = useAuth()
  const { isAdmin } = useAdmin()
  const dispatch = useDispatch()
  const subscription = useSelector((state) => state.subscription)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    navigate('/')
    await signOut()
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div
              className="flex items-center space-x-3 cursor-pointer group transition-all"
              onClick={() => {
                navigate('/dashboard');
                dispatch(setActiveTab('dashboard'));
              }}
            >
              <div className="h-10 w-10 bg-primary-gradient rounded-xl flex items-center justify-center shadow-lg shadow-green-900/20 group-hover:scale-110 transition-transform duration-300">
                <Home className="h-5 w-5 text-white transition-transform duration-300" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-primary-gradient bg-clip-text text-transparent leading-none">RentPulse</h1>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none mt-0.5">Property Management</p>
              </div>
            </div>

            <div className="hidden md:block">
              <OrganizationSwitcher />
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-4">
            <div className="md:hidden">
              <OrganizationSwitcher />
            </div>
            <div className="hidden lg:flex items-center gap-3 px-4 py-2.5 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200 shadow-sm">
              <div className="p-2 bg-white rounded-lg shadow-sm">
                <User className="h-4 w-4 text-primary-600" />
              </div>
              <div className="text-left">
                <span className="text-sm font-bold text-gray-900 leading-none block">{user?.email}</span>
                <button
                  onClick={() => dispatch(showPricingModal())}
                  className={`text-[10px] font-bold uppercase mt-1.5 transition-all hover:scale-105 active:scale-95 text-left leading-none backdrop-blur-sm px-2 py-0.5 rounded-full ${subscription.plan === 'free' ? 'text-gray-400 hover:text-gray-600' : 'bg-primary-gradient text-white shadow-sm'}`}
                >
                  {subscription.plan} Plan
                </button>
              </div>
            </div>
            <div className="lg:hidden flex items-center p-2 bg-gray-50 rounded-lg">
              <User className="h-5 w-5 text-primary-600" />
            </div>
            {isAdmin && (
              <button
                onClick={() => navigate('/admin')}
                className="inline-flex items-center px-3 py-2 bg-primary-gradient shadow-lg shadow-green-900/20 text-sm leading-4 font-medium rounded-xl text-white hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all group"
              >
                <Shield className="h-4 w-4 sm:mr-2 group-hover:scale-110 transition-transform" />
                <span className="hidden sm:inline">Admin Portal</span>
              </button>
            )}
            <button
              onClick={handleSignOut}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-xl text-gray-700 bg-white hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-all group"
            >
              <LogOut className="h-4 w-4 sm:mr-2 group-hover:translate-x-0.5 transition-transform" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header