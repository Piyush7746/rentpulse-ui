import React, { useState, useRef, useEffect } from 'react';
import { Building2, ChevronDown, Check, ShieldCheck, UserCheck, Briefcase, Plus } from 'lucide-react';
import { useOrganization } from '../../contexts/OrganizationContext';

const OrganizationSwitcher = ({ className = '' }) => {
    const { organizations, activeOrganization, activeOrganizationId, activeRole, switchOrganization, loading } = useOrganization();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    if (loading) {
        return (
            <div className={`flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-xl animate-pulse text-xs text-gray-400 ${className}`}>
                <Building2 className="h-4 w-4 text-gray-300" />
                <span className="w-24 h-3 bg-gray-200 rounded"></span>
            </div>
        );
    }

    if (!organizations || organizations.length === 0) {
        return null;
    }

    const formatRole = (role) => {
        if (!role) return 'Member';
        return role.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    };

    const getRoleBadgeClass = (role) => {
        switch (role) {
            case 'owner':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200';
            case 'admin':
                return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'property_manager':
                return 'bg-purple-50 text-purple-700 border-purple-200';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    // Single organization: display clean indicator without dropdown
    if (organizations.length === 1) {
        return (
            <div className={`flex items-center gap-2.5 px-3 py-2 bg-gradient-to-br from-gray-50 to-white rounded-xl border border-gray-200/80 shadow-xs ${className}`}>
                <div className="p-1.5 bg-primary-50 rounded-lg text-primary-600">
                    <Building2 className="h-4 w-4" />
                </div>
                <div className="text-left">
                    <p className="text-xs font-bold text-gray-900 leading-tight truncate max-w-[160px]">
                        {activeOrganization?.name || organizations[0].name}
                    </p>
                    <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wider">
                        {formatRole(activeRole)}
                    </span>
                </div>
            </div>
        );
    }

    // Multiple organizations: display interactive dropdown switcher
    return (
        <div className={`relative ${className}`} ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen(prev => !prev)}
                className="flex items-center gap-2.5 px-3 py-2 bg-gradient-to-br from-gray-50 to-white hover:from-gray-100 hover:to-gray-50 rounded-xl border border-gray-200 shadow-xs transition-all duration-200 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                aria-haspopup="true"
                aria-expanded={isOpen}
            >
                <div className="p-1.5 bg-primary-50 text-primary-600 rounded-lg group-hover:scale-105 transition-transform">
                    <Building2 className="h-4 w-4" />
                </div>
                <div className="text-left">
                    <p className="text-xs font-bold text-gray-900 leading-tight truncate max-w-[140px] sm:max-w-[170px]">
                        {activeOrganization?.name || 'Select Organization'}
                    </p>
                    <span className="text-[10px] font-medium text-gray-500 uppercase tracking-wider block leading-tight">
                        {formatRole(activeRole)}
                    </span>
                </div>
                <ChevronDown className={`h-4 w-4 text-gray-400 group-hover:text-gray-600 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Organizations</p>
                        <p className="text-xs text-gray-500 mt-0.5">Switch active workspace</p>
                    </div>

                    <div className="max-h-60 overflow-y-auto py-1 divide-y divide-gray-50">
                        {organizations.map((org) => {
                            const isSelected = org.id === activeOrganizationId;
                            return (
                                <button
                                    key={org.id}
                                    type="button"
                                    onClick={() => {
                                        switchOrganization(org.id);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors cursor-pointer ${
                                        isSelected ? 'bg-primary-50/60 text-primary-900 font-semibold' : 'hover:bg-gray-50 text-gray-700'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0 pr-2">
                                        <div className={`p-1.5 rounded-lg shrink-0 ${isSelected ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
                                            <Building2 className="h-3.5 w-3.5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm truncate">{org.name}</p>
                                            <span className={`inline-block text-[10px] font-medium px-1.5 py-0.2 border rounded-md mt-0.5 ${getRoleBadgeClass(org.role)}`}>
                                                {formatRole(org.role)}
                                            </span>
                                        </div>
                                    </div>
                                    {isSelected && (
                                        <Check className="h-4 w-4 text-primary-600 shrink-0" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrganizationSwitcher;
