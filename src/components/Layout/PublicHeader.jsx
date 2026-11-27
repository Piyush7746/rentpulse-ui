import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Home, Menu, X } from 'lucide-react';

export const PUBLIC_NAV = [
    { name: 'For Landlords', path: '/landlords' },
    { name: 'For Renters', path: '/renters' },
    { name: 'Find a Home', path: '/properties' },
    { name: 'Rent Report', path: '/rent-report' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' }
];

const PublicHeader = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const isActive = (path) => location.pathname === path;
    const go = (path) => {
        setIsMenuOpen(false);
        navigate(path);
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2" aria-label="RentPulse home">
                        <div className="h-10 w-10 bg-primary-gradient rounded-xl flex items-center justify-center shadow-lg shadow-green-900/20">
                            <Home className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold bg-clip-text text-transparent bg-primary-gradient">RentPulse</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden lg:flex items-center gap-7 text-sm font-medium text-gray-600">
                        {PUBLIC_NAV.map((link) => (
                            <Link
                                key={link.path}
                                to={link.path}
                                aria-current={isActive(link.path) ? 'page' : undefined}
                                className={`transition-colors ${isActive(link.path) ? 'text-primary-700 font-bold' : 'hover:text-primary-600'}`}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>

                    {/* Auth Buttons */}
                    <div className="hidden lg:flex items-center gap-3">
                        <button
                            onClick={() => navigate('/auth')}
                            className="text-sm font-semibold text-gray-700 hover:text-primary-600 transition-colors px-4 py-2"
                        >
                            Log in
                        </button>
                        <button
                            onClick={() => navigate('/auth?mode=signup')}
                            className="bg-primary-gradient text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:brightness-110 transition-all active:scale-95 shadow-lg shadow-green-900/20"
                        >
                            Get Started
                        </button>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="lg:hidden">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
                            aria-expanded={isMenuOpen}
                        >
                            {isMenuOpen ? <X className="h-6 w-6 text-gray-600" /> : <Menu className="h-6 w-6 text-gray-600" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="lg:hidden bg-white border-b border-gray-100 p-4">
                    <div className="flex flex-col space-y-1">
                        {PUBLIC_NAV.map((link) => (
                            <button
                                key={link.path}
                                onClick={() => go(link.path)}
                                className={`text-left font-medium py-2.5 ${isActive(link.path) ? 'text-primary-700' : 'text-gray-600'}`}
                            >
                                {link.name}
                            </button>
                        ))}
                        <div className="pt-4 mt-2 border-t border-gray-100 flex flex-col gap-3">
                            <button
                                onClick={() => go('/auth')}
                                className="w-full text-center font-semibold text-gray-700 py-2 border border-gray-200 rounded-xl"
                            >
                                Log in
                            </button>
                            <button
                                onClick={() => go('/auth?mode=signup')}
                                className="w-full bg-primary-gradient text-white font-semibold py-3 rounded-xl shadow-lg shadow-green-900/20"
                            >
                                Get Started
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default PublicHeader;
