import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    Home,
    Building,
    Users,
    FileText,
    CreditCard,
    Wrench,
    BarChart3,
    History,
    UserCheck,
    LogOut,
    Shield,
    Calendar,
    Settings,
    DollarSign,
    Calculator,
    Lock,
    Bell,
    FileSearch,
    Megaphone
} from 'lucide-react';
import NotificationDropdown from '../Common/NotificationDropdown';
import Tooltip from '../Common/Tooltip';
import OrganizationSwitcher from '../Common/OrganizationSwitcher';
import { setActiveTab, showPricingModal } from '../../store/slices/uiSlice';
import { useAuth } from '../../contexts/AuthContext';
import { useAdmin } from '../../contexts/AdminContext';
import { useNavigate } from 'react-router-dom';

const Sidebar = ({ isOpen, onClose }) => {
    const dispatch = useDispatch();
    const activeTab = useSelector((state) => state.ui.activeTab);
    const subscription = useSelector((state) => state.subscription);
    const { signOut, user } = useAuth();
    const { isAdmin } = useAdmin();
    const navigate = useNavigate();

    const tabs = [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'properties', label: 'Properties', icon: Building },
        { id: 'tenants', label: 'Tenants', icon: Users },
        { id: 'leases', label: 'Leases', icon: FileText },
        { id: 'calendar', label: 'Calendar', icon: Calendar },
        { id: 'payments', label: 'Payments', icon: CreditCard },
        { id: 'rental-history', label: 'Rental History', icon: FileSearch },
        { id: 'maintenance', label: 'Maintenance', icon: Wrench },
        { id: 'documents', label: 'Documents', icon: FileText },
        { id: 'applications', label: 'Applications', icon: Users },
        { id: 'reports', label: 'Reports', icon: BarChart3 },
        { id: 'expenses', label: 'Expenses', icon: DollarSign },
        { id: 'reminders', label: 'Reminders', icon: Bell },
        { id: 'announcements', label: 'Announcements', icon: Megaphone },
        { id: 'tax', label: 'Tax Estimator', icon: Calculator },
        { id: 'history', label: 'History', icon: History },
        { id: 'tenant-portal', label: 'Tenant Portal', icon: UserCheck },
        { id: 'settings', label: 'Settings', icon: Settings }
    ];

    const handleTabClick = (tabId) => {
        dispatch(setActiveTab(tabId));
        if (window.location.pathname !== '/dashboard') {
            navigate('/dashboard');
        }

        if (window.innerWidth < 768) {
            onClose();
        }
    };

    const handleSignOut = async () => {
        navigate('/');
        await signOut();
    };

    return (
        <>
            {/* Mobile Overlay */}
            <div
                className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                onClick={onClose}
            />

            {/* Sidebar Container */}
            <aside
                className={`fixed top-0 left-0 z-50 h-screen w-72 bg-white md:bg-gradient-to-b md:from-white md:via-gray-50/30 md:to-white border-r border-gray-200 transition-transform duration-300 ease-in-out md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                {/* Logo Area */}
                <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200 bg-white/50 backdrop-blur-sm relative z-30">
                    <div
                        className="flex items-center cursor-pointer group transition-all"
                        onClick={() => handleTabClick('dashboard')}
                    >
                        <div className="h-8 w-8 bg-primary-gradient rounded-xl flex items-center justify-center shadow-lg shadow-green-900/20 text-white group-hover:scale-110 transition-transform duration-300">
                            <Home className="h-5 w-5 transition-transform duration-300" />
                        </div>
                        <span className="ml-3 text-xl font-display font-bold bg-primary-gradient bg-clip-text text-transparent">RentPulse</span>
                    </div>
                    <NotificationDropdown align="left" />
                </div>

                {/* Navigation Items */}
                <div className="flex flex-col h-[calc(100vh-4rem)] justify-between py-6 px-4 overflow-y-auto">
                    <div className="mb-3">
                        <OrganizationSwitcher className="w-full" />
                    </div>
                    <nav className="space-y-1">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            const isLocked = subscription.plan === 'free' &&
                                !['dashboard', 'properties', 'tenants', 'leases', 'settings'].includes(tab.id);

                            return (
                                <Tooltip
                                    key={tab.id}
                                    text={isLocked ? `Unlock ${tab.label} by upgrading to a paid plan` : ''}
                                    disabled={!isLocked}
                                    position="right"
                                >
                                    <button
                                        onClick={() => !isLocked && handleTabClick(tab.id)}
                                        disabled={isLocked}
                                        className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-300 group relative ${isActive
                                            ? 'bg-primary-gradient text-white shadow-lg shadow-green-900/20'
                                            : isLocked
                                                ? 'opacity-50 cursor-not-allowed grayscale'
                                                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 hover:scale-105'
                                            }`}
                                    >

                                        <div className="flex items-center flex-1">
                                            <Icon
                                                strokeWidth={isActive ? 2.5 : 2}
                                                className={`h-5 w-5 mr-3 transition-all duration-300 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-primary-600 group-hover:scale-110'
                                                    }`}
                                            />
                                            {tab.label}
                                        </div>
                                        {isLocked && <Lock className="h-3.5 w-3.5 text-gray-400" />}
                                    </button>
                                </Tooltip>
                            );
                        })}
                    </nav>

                    {/* Bottom Actions */}
                    <div className="pt-6 border-t border-gray-200 space-y-2">
                        {isAdmin && (
                            <button
                                onClick={() => navigate('/admin')}
                                className="w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-xl text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all"
                            >
                                <Shield className="h-5 w-5 mr-3 text-gray-400" />
                                Admin Portal
                            </button>
                        )}

                        <div className="px-3 py-3 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200">
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Signed in as</p>
                            <p className="text-sm font-medium text-gray-900 truncate">{user?.email}</p>
                            <div className="mt-2 flex items-center">
                                <button
                                    onClick={() => dispatch(showPricingModal())}
                                    className={`px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full transition-all hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-sm ${subscription.plan === 'free'
                                        ? 'bg-gray-100/80 text-gray-600 hover:bg-gray-200'
                                        : 'bg-primary-gradient text-white shadow-lg shadow-green-900/20 hover:brightness-110'
                                        }`}
                                >
                                    {subscription.plan} Plan
                                </button>
                            </div>
                        </div>

                        <button
                            onClick={handleSignOut}
                            className="w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-xl text-red-600 hover:bg-gradient-to-r hover:from-red-500 hover:to-red-600 hover:text-white hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 group"
                        >
                            <LogOut className="h-5 w-5 mr-3 group-hover:translate-x-1 transition-transform" />
                            Sign out
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
