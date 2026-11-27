import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const COLUMNS = [
    {
        title: 'Landlords',
        links: [
            { name: 'Why RentPulse', to: '/landlords' },
            { name: 'Features', to: '/landlords#features' },
            { name: 'Pricing', to: '/landlords#pricing' },
            { name: 'Start free', to: '/auth?mode=signup' },
        ],
    },
    {
        title: 'Renters',
        links: [
            { name: 'For renters', to: '/renters' },
            { name: 'Find a home', to: '/properties' },
            { name: 'Rent report', to: '/rent-report' },
            { name: 'Create an account', to: '/auth?mode=signup&role=tenant' },
        ],
    },
    {
        title: 'Company',
        links: [
            { name: 'About', to: '/about' },
            { name: 'Contact', to: '/contact' },
            { name: 'Terms & Conditions', to: '/terms' },
            { name: 'Privacy Policy', to: '/privacy' },
        ],
    },
];

const PublicFooter = () => (
    <footer className="bg-gray-950 text-gray-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
                <div className="col-span-2">
                    <Link to="/" className="flex items-center gap-2 mb-4">
                        <div className="h-9 w-9 bg-primary-gradient rounded-lg flex items-center justify-center">
                            <Home className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-bold text-white">RentPulse</span>
                    </Link>
                    <p className="text-sm leading-relaxed max-w-xs">
                        Property management for independent landlords: leases, rent, maintenance and paperwork in one place, and a simple portal for your tenants.
                    </p>
                </div>
                {COLUMNS.map((col) => (
                    <div key={col.title}>
                        <h3 className="text-sm font-semibold text-white mb-4">{col.title}</h3>
                        <ul className="space-y-2.5 text-sm">
                            {col.links.map((l) => (
                                <li key={l.name}>
                                    <Link to={l.to} className="hover:text-white transition-colors">{l.name}</Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <div className="mt-12 pt-8 border-t border-white/10 text-xs flex flex-col sm:flex-row justify-between gap-2">
                <p>© {new Date().getFullYear()} RentPulse. All rights reserved.</p>
                <p>Made for landlords and renters in Canada.</p>
            </div>
        </div>
    </footer>
);

export default PublicFooter;
