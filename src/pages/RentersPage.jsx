import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    ArrowRight, Search, ClipboardList, FileSignature, KeyRound, CreditCard, Wrench, History, BellRing,
    Check, Wallet, FileText, Camera, ShieldCheck, Home,
} from 'lucide-react';
import PublicHeader from '../components/Layout/PublicHeader';
import PublicFooter from '../components/Public/PublicFooter';
import FaqList from '../components/Public/FaqList';
import CtaBand from '../components/Public/CtaBand';
import useRentReport, { BUCKET_LABELS, formatRent } from '../components/Public/useRentReport';

const JOURNEY = [
    { icon: Search, title: 'Find', text: 'Browse homes listed by RentPulse landlords, filtered by city, type and budget.' },
    { icon: ClipboardList, title: 'Apply', text: 'Send an application online in minutes. No account needed to apply.' },
    { icon: FileSignature, title: 'Sign', text: 'Review your lease online and sign it from any device.' },
    { icon: KeyRound, title: 'Live', text: 'Pay rent, request repairs and keep your records in your tenant portal.' },
];

const PORTAL = [
    { icon: CreditCard, name: 'Pay rent online', text: 'Pay by card in a few taps and get an instant, permanent record of every payment.' },
    { icon: Wrench, name: 'Request repairs', text: 'Report a problem any time and follow it from “received” to “fixed”.' },
    { icon: FileSignature, name: 'Your lease, online', text: 'Read and sign your lease online, and find it again whenever you need it.' },
    { icon: History, name: 'Build your rental history', text: 'A track record of on-time rent you can share when you apply for your next home.' },
    { icon: BellRing, name: 'Reminders and notices', text: 'Get reminders and building announcements from your landlord by email or text.' },
    { icon: ShieldCheck, name: 'Private by default', text: 'Your landlord sees what they need to manage your tenancy, and nothing else.' },
];

const CHECKLIST = [
    { icon: Wallet, title: 'Set your budget', text: 'A common guideline is to keep rent around 30% of your gross monthly income. Remember utilities, internet, parking and tenant insurance.' },
    { icon: FileText, title: 'Have your documents ready', text: 'Photo ID, proof of income (pay stubs or an employment letter) and a previous landlord’s contact details speed up any application.' },
    { icon: Camera, title: 'Document the move-in', text: 'Walk through the unit with your landlord, and take dated photos of any existing damage before you move your things in.' },
    { icon: ShieldCheck, title: 'Know your rights', text: 'Deposits, notice periods and rent increases are set by your province’s tenancy laws. Check your local residential tenancy office before you sign.' },
];

const FAQ = [
    { q: 'Is RentPulse free for renters?', a: 'Yes, always. Searching, applying and using the tenant portal cost you nothing.' },
    { q: 'Do I need an account to apply for a home?', a: 'No. You can apply to any listing with just your details. An account lets you track your tenancy once you move in.' },
    { q: 'How do I get access to the tenant portal?', a: 'Your landlord adds you as a tenant in RentPulse. Sign up with the same email address and your lease, payments and requests appear automatically.' },
    { q: 'My landlord doesn’t use RentPulse. Can I still use it?', a: 'You can search listings and read the rent report. The portal features need your landlord to manage your home on RentPulse. Feel free to recommend it!' },
    { q: 'Who can see my information?', a: 'Only the landlord you apply to or rent from. Rental-history references are only requested with your consent.' },
];

/** Decorative tenant-portal illustration (not live data). */
const PortalMock = () => (
    <div className="relative" aria-hidden="true">
        <div className="absolute -inset-6 bg-sky-100/50 blur-3xl rounded-full" />
        <div className="relative space-y-4">
            <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-6">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Next rent payment</p>
                <div className="flex items-end justify-between">
                    <div>
                        <p className="text-3xl font-bold text-gray-900">$1,650</p>
                        <p className="text-sm text-gray-500">Due 1 April · Unit 3A</p>
                    </div>
                    <span className="px-5 py-2.5 rounded-xl bg-primary-gradient text-white text-sm font-semibold">Pay now</span>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-5">
                    <Wrench className="h-5 w-5 text-sky-600 mb-3" />
                    <p className="text-sm font-semibold text-gray-900">Dishwasher not draining</p>
                    <p className="text-xs text-sky-700 bg-sky-50 inline-block px-2 py-0.5 rounded-full mt-2">Scheduled Thu</p>
                </div>
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-5">
                    <FileSignature className="h-5 w-5 text-primary-600 mb-3" />
                    <p className="text-sm font-semibold text-gray-900">Lease 2026–27</p>
                    <p className="text-xs text-primary-700 bg-primary-50 inline-block px-2 py-0.5 rounded-full mt-2">Signed ✓</p>
                </div>
            </div>
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-5 flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-primary-50 flex items-center justify-center"><History className="h-5 w-5 text-primary-700" /></div>
                <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900">12 of 12 payments on time</p>
                    <div className="mt-2 flex gap-1">{Array.from({ length: 12 }).map((_, i) => <span key={i} className="h-1.5 flex-1 rounded-full bg-primary-500" />)}</div>
                </div>
            </div>
        </div>
    </div>
);

/** A few headline averages from the rent report, when there is enough data. */
const RentSnapshot = () => {
    const { report, loading } = useRentReport();
    const national = report?.national?.byBedrooms || {};
    const shown = ['studio', '1', '2', '3'].filter((b) => national[b]);

    return (
        <section className="py-24 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-[1fr_1.2fr] gap-12 items-center">
                <div>
                    <p className="text-sm font-bold text-primary-700 uppercase tracking-widest mb-3">Rent report</p>
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">Know what a fair rent looks like</h2>
                    <p className="text-lg text-gray-600 mb-8">Compare average asking rents by city and number of bedrooms before you apply or negotiate.</p>
                    <Link to="/rent-report" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gray-900 text-white font-semibold hover:bg-black transition-all">
                        Open the rent report <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    {loading ? (
                        [0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-2xl bg-white animate-pulse" />)
                    ) : shown.length ? (
                        shown.map((b) => (
                            <div key={b} className="p-6 rounded-2xl bg-white border border-gray-100">
                                <p className="text-sm text-gray-500">{BUCKET_LABELS[b]} · average</p>
                                <p className="text-3xl font-bold text-gray-900 mt-1">{formatRent(national[b].average)}</p>
                                <p className="text-xs text-gray-400 mt-1">{national[b].listings} rentals</p>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-2 p-8 rounded-2xl bg-white border border-dashed border-gray-300 text-center">
                            <Home className="h-8 w-8 text-gray-300 mx-auto mb-3" aria-hidden="true" />
                            <p className="font-semibold text-gray-900">Averages appear as more rentals join</p>
                            <p className="text-sm text-gray-500 mt-1">We only publish a figure once there is enough data to keep every landlord anonymous.</p>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

const RentersPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-white">
            <PublicHeader />

            {/* Hero */}
            <section className="relative pt-36 pb-24 overflow-hidden">
                <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-sky-50 rounded-full blur-3xl -z-10 -translate-x-1/3 -translate-y-1/3" aria-hidden="true" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-16 items-center">
                    <div>
                        <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary-800 bg-primary-50 border border-primary-100 px-3 py-1.5 rounded-full mb-6">
                            <KeyRound className="h-4 w-4" aria-hidden="true" /> For renters · always free
                        </p>
                        <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-[1.08] mb-6">
                            Renting, <span className="text-primary-700">without the runaround.</span>
                        </h1>
                        <p className="text-xl text-gray-600 mb-10 max-w-xl">
                            Find a home, apply online and, once you move in, pay rent and request repairs from one simple portal.
                        </p>
                        <div className="flex flex-wrap gap-4 mb-8">
                            <button
                                onClick={() => navigate('/properties')}
                                className="px-8 py-4 bg-primary-gradient text-white font-bold rounded-xl hover:brightness-110 transition-all shadow-lg shadow-green-900/20 active:scale-95 flex items-center gap-2"
                            >
                                <Search className="h-5 w-5" aria-hidden="true" /> Find a home
                            </button>
                            <button
                                onClick={() => navigate('/auth?mode=signup&role=tenant')}
                                className="px-8 py-4 font-semibold text-gray-800 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all"
                            >
                                Create a renter account
                            </button>
                        </div>
                        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
                            {['Free forever', 'Apply without an account', 'Your data stays private'].map((t) => (
                                <li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-primary-600" aria-hidden="true" />{t}</li>
                            ))}
                        </ul>
                    </div>
                    <PortalMock />
                </div>
            </section>

            {/* Journey */}
            <section className="py-24 border-t border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-4xl font-bold text-gray-900 text-center mb-4">From search to settled in</h2>
                    <p className="text-lg text-gray-600 text-center max-w-2xl mx-auto mb-16">One place for every step of renting, instead of a dozen emails and paper forms.</p>
                    <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
                        {JOURNEY.map(({ icon: Icon, title, text }, i) => (
                            <li key={title} className="relative p-7 rounded-3xl bg-white border border-gray-100 hover:shadow-lg transition-shadow">
                                <span className="absolute top-6 right-6 text-5xl font-bold text-gray-100 select-none" aria-hidden="true">{i + 1}</span>
                                <div className="h-12 w-12 rounded-2xl bg-primary-gradient text-white flex items-center justify-center mb-5">
                                    <Icon className="h-6 w-6" aria-hidden="true" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
                                <p className="text-gray-600 leading-relaxed">{text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* Portal */}
            <section className="py-24 bg-gray-950 text-white relative overflow-hidden">
                <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-primary-700/20 blur-[120px] rounded-full" aria-hidden="true" />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl mb-14">
                        <p className="text-sm font-bold text-primary-400 uppercase tracking-widest mb-3">Tenant portal</p>
                        <h2 className="text-4xl font-bold mb-4">Your home, organised</h2>
                        <p className="text-lg text-gray-400">When your landlord uses RentPulse, everything about your tenancy lives in one place, on any device.</p>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {PORTAL.map(({ icon: Icon, name, text }) => (
                            <div key={name} className="p-7 rounded-3xl bg-white/5 border border-white/10 hover:border-primary-500/40 transition-colors">
                                <Icon className="h-6 w-6 text-primary-400 mb-4" aria-hidden="true" />
                                <h3 className="text-lg font-semibold mb-2">{name}</h3>
                                <p className="text-gray-400 leading-relaxed text-sm">{text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <RentSnapshot />

            {/* Checklist */}
            <section className="py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">Renter’s checklist</h2>
                    <p className="text-lg text-gray-600 max-w-2xl mb-12">A few things worth doing before you sign, wherever you rent.</p>
                    <div className="grid md:grid-cols-2 gap-6">
                        {CHECKLIST.map(({ icon: Icon, title, text }) => (
                            <div key={title} className="flex gap-5 p-7 rounded-3xl bg-green-50/60 border border-green-100">
                                <div className="h-12 w-12 shrink-0 rounded-2xl bg-white text-primary-700 flex items-center justify-center shadow-sm">
                                    <Icon className="h-6 w-6" aria-hidden="true" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-1.5">{title}</h3>
                                    <p className="text-gray-700 leading-relaxed">{text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <FaqList items={FAQ} />
            <CtaBand
                title="Your next home might already be listed."
                text="Browse available rentals now, or create your free account to be ready when you find the one."
                primary={{ label: 'Browse homes', to: '/properties' }}
                secondary={{ label: 'Create a renter account', to: '/auth?mode=signup&role=tenant' }}
            />
            <PublicFooter />
        </div>
    );
};

export default RentersPage;
