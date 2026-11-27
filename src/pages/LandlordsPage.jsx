import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    ArrowRight, Check, Megaphone, ClipboardCheck, History, FileSignature, FolderLock, CalendarClock,
    CreditCard, Receipt, Calculator, Wrench, BellRing, MessageSquare, Building2, Users, Sparkles,
} from 'lucide-react';
import PublicHeader from '../components/Layout/PublicHeader';
import PublicFooter from '../components/Public/PublicFooter';
import PricingSection from '../components/Public/PricingSection';
import FaqList from '../components/Public/FaqList';
import CtaBand from '../components/Public/CtaBand';

const FEATURE_GROUPS = [
    {
        title: 'Fill vacancies faster',
        blurb: 'Advertise, screen and choose tenants without the email back-and-forth.',
        items: [
            { icon: Megaphone, name: 'Public listings', text: 'Publish a vacant unit to the RentPulse “Find a Home” page with photos, rent and details.' },
            { icon: ClipboardCheck, name: 'Online applications', text: 'Renters apply in minutes; you review every application side by side in one inbox.' },
            { icon: History, name: 'Rental history checks', text: 'Ask a previous landlord for a reference, with the applicant’s consent, right from the application.' },
        ],
    },
    {
        title: 'Leases and paperwork',
        blurb: 'Every document where you can find it, and nothing that expires by surprise.',
        items: [
            { icon: FileSignature, name: 'Leases and e-signature', text: 'Build leases from templates and send them for online review and signature.' },
            { icon: FolderLock, name: 'Document centre', text: 'Store leases, IDs, inspections and notices per property and tenant.' },
            { icon: CalendarClock, name: 'Lease calendar', text: 'See renewals, move-ins and expiries ahead of time on one calendar.' },
        ],
    },
    {
        title: 'Rent and money',
        blurb: 'Know who has paid, what you spent and what you owe at tax time.',
        items: [
            { icon: CreditCard, name: 'Online rent payments', text: 'Tenants pay by card from their portal and payments are marked paid automatically.' },
            { icon: Receipt, name: 'Expenses and reports', text: 'Log costs per property and see income, expenses and overdue rent at a glance.' },
            { icon: Calculator, name: 'Tax estimator', text: 'Estimate rental income tax from the numbers you already track.' },
        ],
    },
    {
        title: 'Tenants and upkeep',
        blurb: 'Fewer phone calls, clearer communication, faster repairs.',
        items: [
            { icon: Wrench, name: 'Maintenance requests', text: 'Tenants report issues from their portal; you track each one to done.' },
            { icon: BellRing, name: 'Email and SMS reminders', text: 'Send rent and chore reminders by email or text message.' },
            { icon: MessageSquare, name: 'Announcements', text: 'Notify every tenant in a building at once about water shut-offs, inspections or news.' },
        ],
    },
];

const STEPS = [
    { title: 'Add your properties', text: 'Whole homes, multi-unit buildings or room-by-room rentals. It takes a couple of minutes each.' },
    { title: 'Invite your tenants', text: 'They get their own free portal to pay rent, request repairs and see their lease.' },
    { title: 'Run it from one place', text: 'Rent, leases, maintenance and documents stay organised, with reminders doing the chasing.' },
];

const FAQ = [
    { q: 'Is RentPulse really free for one property?', a: 'Yes. The Free plan covers one property and up to two tenants with no time limit and no credit card. Upgrade only when you need more properties or the paid features.' },
    { q: 'Do my tenants have to pay anything?', a: 'No. Tenants and applicants always use RentPulse for free. You only pay for your own plan.' },
    { q: 'Can I manage a building with several units, or rent by the room?', a: 'Yes. Each property can be rented as a whole unit, split into units, or rented room by room, and rent is tracked per unit or room.' },
    { q: 'Can someone else help me manage my properties?', a: 'Yes. Organisations let you share properties with a co-owner, family member or property manager.' },
    { q: 'Can I cancel or change plans later?', a: 'Any time, from Settings. If you downgrade, your data is kept; anything over the new plan’s limits becomes read-only until you upgrade again or remove it.' },
    { q: 'Where is my data stored?', a: 'In a secured, access-controlled database. Each landlord only ever sees their own properties, tenants and documents.' },
];

/** Decorative product illustration (not live data). */
const DashboardMock = () => (
    <div className="relative" aria-hidden="true">
        <div className="absolute -inset-6 bg-primary-100/60 blur-3xl rounded-full" />
        <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 space-y-5">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">This month</p>
                    <p className="text-lg font-bold text-gray-900">Rent collected</p>
                </div>
                <span className="text-xs font-bold text-primary-700 bg-primary-50 px-2.5 py-1 rounded-full">92%</span>
            </div>
            <div>
                <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-bold text-gray-900">$8,450</span>
                    <span className="text-sm text-gray-400">of $9,200</span>
                </div>
                <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full w-[92%] bg-primary-gradient rounded-full" />
                </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
                {[['11/12', 'Occupied'], ['2', 'Open repairs'], ['1', 'Renewal due']].map(([v, l]) => (
                    <div key={l} className="bg-gray-50 rounded-2xl py-3">
                        <p className="text-lg font-bold text-gray-900">{v}</p>
                        <p className="text-[11px] text-gray-500">{l}</p>
                    </div>
                ))}
            </div>
            <div className="space-y-2.5">
                {[
                    { dot: 'bg-amber-400', t: 'Lease renewal · Unit 2B', s: 'in 14 days' },
                    { dot: 'bg-sky-400', t: 'Leaking tap · 41 Elm St', s: 'In progress' },
                    { dot: 'bg-primary-500', t: 'Rent reminder sent by SMS', s: '3 tenants' },
                ].map((r) => (
                    <div key={r.t} className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2.5 text-gray-700"><span className={`h-2 w-2 rounded-full ${r.dot}`} />{r.t}</span>
                        <span className="text-gray-400 text-xs">{r.s}</span>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const LandlordsPage = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-white">
            <PublicHeader />

            {/* Hero */}
            <section className="relative pt-36 pb-24 overflow-hidden">
                <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-green-50 rounded-full blur-3xl -z-10 translate-x-1/3 -translate-y-1/3" aria-hidden="true" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-16 items-center">
                    <div>
                        <p className="inline-flex items-center gap-2 text-sm font-semibold text-primary-800 bg-primary-50 border border-primary-100 px-3 py-1.5 rounded-full mb-6">
                            <Building2 className="h-4 w-4" aria-hidden="true" /> For landlords and property managers
                        </p>
                        <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 leading-[1.08] mb-6">
                            Run every rental from <span className="text-primary-700">one calm dashboard.</span>
                        </h1>
                        <p className="text-xl text-gray-600 mb-10 max-w-xl">
                            Listings, applications, leases, rent, repairs and paperwork, finally in one place. Built for independent landlords, not enterprise property firms.
                        </p>
                        <div className="flex flex-wrap gap-4 mb-8">
                            <button
                                onClick={() => navigate('/auth?mode=signup')}
                                className="px-8 py-4 bg-primary-gradient text-white font-bold rounded-xl hover:brightness-110 transition-all shadow-lg shadow-green-900/20 active:scale-95 flex items-center gap-2"
                            >
                                Start free <ArrowRight className="h-5 w-5" aria-hidden="true" />
                            </button>
                            <Link to="/landlords#pricing" className="px-8 py-4 font-semibold text-gray-800 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-all">
                                See pricing
                            </Link>
                        </div>
                        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-600">
                            {['Free for 1 property', 'No credit card needed', 'Tenants join free'].map((t) => (
                                <li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-primary-600" aria-hidden="true" />{t}</li>
                            ))}
                        </ul>
                    </div>
                    <DashboardMock />
                </div>
            </section>

            {/* Replaces */}
            <section className="border-y border-gray-100 bg-gray-50/60">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    {[
                        ['Spreadsheets', 'for rent tracking'],
                        ['Text threads', 'for repair requests'],
                        ['Paper leases', 'and lost documents'],
                        ['Sticky notes', 'for renewal dates'],
                    ].map(([a, b]) => (
                        <div key={a}>
                            <p className="text-sm text-gray-400">Replaces</p>
                            <p className="font-bold text-gray-900"><span className="line-through decoration-primary-500/60">{a}</span></p>
                            <p className="text-sm text-gray-500">{b}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section id="features" className="py-24 scroll-mt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl mb-16">
                        <p className="text-sm font-bold text-primary-700 uppercase tracking-widest mb-3">Features</p>
                        <h2 className="text-4xl font-bold text-gray-900 mb-4">Everything a rental needs, from vacancy to renewal.</h2>
                        <p className="text-lg text-gray-600">Each tool works on its own, and together they save you the hours you now spend switching between apps.</p>
                    </div>
                    <div className="space-y-16">
                        {FEATURE_GROUPS.map((group) => (
                            <div key={group.title} className="grid lg:grid-cols-[280px_1fr] gap-8">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">{group.title}</h3>
                                    <p className="text-gray-600">{group.blurb}</p>
                                </div>
                                <div className="grid sm:grid-cols-3 gap-5">
                                    {group.items.map(({ icon: Icon, name, text }) => (
                                        <div key={name} className="group p-6 rounded-2xl border border-gray-100 bg-white hover:border-primary-200 hover:shadow-lg transition-all">
                                            <div className="h-11 w-11 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center mb-4 group-hover:bg-primary-gradient group-hover:text-white transition-colors">
                                                <Icon className="h-5 w-5" aria-hidden="true" />
                                            </div>
                                            <h4 className="font-semibold text-gray-900 mb-1.5">{name}</h4>
                                            <p className="text-sm text-gray-600 leading-relaxed">{text}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How it works */}
            <section className="py-24 bg-gray-950 text-white relative overflow-hidden">
                <div className="absolute top-0 left-1/2 w-[700px] h-[400px] -translate-x-1/2 bg-primary-700/20 blur-[120px] rounded-full" aria-hidden="true" />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-4xl font-bold text-center mb-16">Up and running in an afternoon</h2>
                    <ol className="grid md:grid-cols-3 gap-8">
                        {STEPS.map((s, i) => (
                            <li key={s.title} className="p-8 rounded-3xl bg-white/5 border border-white/10">
                                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-gradient font-bold mb-6">{i + 1}</span>
                                <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                                <p className="text-gray-400 leading-relaxed">{s.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* Tenant portal + extras */}
            <section className="py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-10">
                    <div className="p-10 rounded-3xl bg-green-50 border border-green-100">
                        <Users className="h-8 w-8 text-primary-700 mb-5" aria-hidden="true" />
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Your tenants get a portal too</h2>
                        <p className="text-gray-700 mb-6">Fewer calls and texts for you, a better experience for them. Each tenant can:</p>
                        <ul className="space-y-3 text-gray-800 mb-8">
                            {['Pay rent online and see their payment history', 'Report maintenance issues and follow progress', 'Review and sign their lease online', 'Keep a rental history they can share with future landlords'].map((t) => (
                                <li key={t} className="flex gap-3"><Check className="h-5 w-5 shrink-0 text-primary-600" aria-hidden="true" />{t}</li>
                            ))}
                        </ul>
                        <Link to="/renters" className="inline-flex items-center gap-2 font-semibold text-primary-800 hover:gap-3 transition-all">
                            See what renters get <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </div>
                    <div className="p-10 rounded-3xl bg-gray-50 border border-gray-100">
                        <Sparkles className="h-8 w-8 text-primary-700 mb-5" aria-hidden="true" />
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Price your rentals with confidence</h2>
                        <p className="text-gray-700 mb-6">
                            The free RentPulse Rent Report shows average asking rents by city and bedroom count, built from rentals managed on RentPulse.
                            Check where your unit sits before you list it.
                        </p>
                        <Link to="/rent-report" className="inline-flex items-center gap-2 font-semibold text-primary-800 hover:gap-3 transition-all">
                            Open the rent report <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>

            <PricingSection />
            <FaqList items={FAQ} />
            <CtaBand
                title="Spend less time managing and more time growing."
                text="Set up your first property for free today. No credit card, no contract."
                primary={{ label: 'Create your free account', to: '/auth?mode=signup' }}
                secondary={{ label: 'Talk to us', to: '/contact' }}
            />
            <PublicFooter />
        </div>
    );
};

export default LandlordsPage;
