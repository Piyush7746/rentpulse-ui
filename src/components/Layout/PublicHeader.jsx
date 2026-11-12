import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, Menu, X } from 'lucide-react';

const PublicHeader = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const isActive = (path) => location.pathname === path;

    const navLinks = [
        { name: 'Home', path: '/' },
        { name: 'About Us', path: '/about' },
        { name: 'Properties', path: '/properties' },
        { name: 'Contact', path: '/contact' }
    ];

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    {/* Logo */}
                    <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => navigate('/')}
                    >
                        <div className="h-10 w-10 bg-primary-gradient rounded-xl flex items-center justify-center shadow-lg shadow-green-900/20">
                            <Home className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-2xl font-bold bg-clip-text text-transparent bg-primary-gradient">RentPulse</span>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-8 text-sm font-medium text-gray-600">
                        {navLinks.map((link) => (
                            <span
                                key={link.path}
                                onClick={() => navigate(link.path)}
                                className={`cursor-pointer transition-colors ${isActive(link.path)
                                    ? 'text-primary-600 font-bold'
                                    : 'hover:text-primary-600'
                                    }`}
                            >
                                {link.name}
                            </span>
                        ))}
                    </div>

                    {/* Auth Buttons */}
                    <div className="hidden md:flex items-center gap-4">
                        <button
                            onClick={() => navigate('/auth')}
                            className="text-sm font-semibold text-gray-700 hover:text-primary-600 transition-colors px-4 py-2"
                        >
                            Member Login
                        </button>
                        <button
                            onClick={() => navigate('/auth')}
                            className="bg-primary-gradient text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:brightness-110 transition-all shadow-md active:scale-95 shadow-lg shadow-green-900/20"
                        >
                            Get Started
                        </button>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
                            {isMenuOpen ? (
                                <X className="h-6 w-6 text-gray-600" />
                            ) : (
                                <Menu className="h-6 w-6 text-gray-600" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMenuOpen && (
                <div className="md:hidden bg-white border-b border-gray-100 p-4">
                    <div className="flex flex-col space-y-4">
                        {navLinks.map((link) => (
                            <span
                                key={link.path}
                                onClick={() => {
                                    navigate(link.path);
                                    setIsMenuOpen(false);
                                }}
                                className={`font-medium py-2 ${isActive(link.path) ? 'text-primary-600' : 'text-gray-600'
                                    }`}
                            >
                                {link.name}
                            </span>
                        ))}
                        <div className="pt-4 border-t border-gray-100 flex flex-col gap-3">
                            <button
                                onClick={() => navigate('/auth')}
                                className="w-full text-center font-semibold text-gray-700 py-2 border border-gray-200 rounded-xl"
                            >
                                Member Login
                            </button>
                            <button
                                onClick={() => navigate('/auth')}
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
