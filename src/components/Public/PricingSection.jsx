import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { PLANS, FREE_PLAN, DURATIONS } from '../../config/plans';

const PER = { monthly: '/month', 'half-yearly': '/6 months', yearly: '/year' };
const MONTHS = { monthly: 1, 'half-yearly': 6, yearly: 12 };

/** Public pricing: free plan plus the paid plans from config/plans.js. */
const PricingSection = ({ id = 'pricing' }) => {
    const navigate = useNavigate();
    const [duration, setDuration] = useState('monthly');

    const cards = [
        { ...FREE_PLAN, amount: 0, cta: 'Start free' },
        ...PLANS.map((p) => ({ ...p, amount: p.prices[duration].amount, discount: p.prices[duration].discount, cta: `Choose ${p.name}` })),
    ];

    return (
        <section id={id} className="py-24 bg-gray-50 scroll-mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <p className="text-sm font-bold text-primary-700 uppercase tracking-widest mb-3">Pricing</p>
                    <h2 className="text-4xl font-bold text-gray-900 mb-4">Start free. Upgrade when your portfolio grows.</h2>
                    <p className="text-lg text-gray-600">Plans are priced by the number of properties, never by tenant. Renters always use RentPulse for free.</p>
                </div>

                <div className="flex justify-center mb-10">
                    <div role="radiogroup" aria-label="Billing period" className="inline-flex p-1 bg-white rounded-xl border border-gray-200 shadow-sm">
                        {DURATIONS.map((d) => (
                            <button
                                key={d.id}
                                role="radio"
                                aria-checked={duration === d.id}
                                onClick={() => setDuration(d.id)}
                                className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all ${duration === d.id ? 'bg-primary-gradient text-white shadow' : 'text-gray-600 hover:text-gray-900'}`}
                            >
                                {d.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {cards.map((plan) => {
                        const featured = plan.id === 'growth';
                        const perMonth = plan.amount && duration !== 'monthly' ? Math.round((plan.amount / MONTHS[duration]) * 100) / 100 : null;
                        return (
                            <div
                                key={plan.id}
                                className={`relative flex flex-col rounded-3xl p-7 bg-white border transition-shadow hover:shadow-xl ${featured ? 'border-primary-600 ring-2 ring-primary-600/20 shadow-lg' : 'border-gray-200'}`}
                            >
                                {featured && (
                                    <span className="absolute -top-3 left-7 px-3 py-1 text-xs font-bold text-white bg-primary-gradient rounded-full">Most popular</span>
                                )}
                                <h3 className="text-lg font-bold text-gray-900">{plan.name}</h3>
                                <div className="mt-4 mb-1 flex items-baseline gap-1">
                                    <span className="text-4xl font-bold text-gray-900">${plan.amount}</span>
                                    <span className="text-sm text-gray-500">{plan.amount ? PER[duration] : 'forever'}</span>
                                </div>
                                <p className="h-5 text-xs font-semibold text-primary-700">
                                    {perMonth ? `$${perMonth}/month` : ''}{plan.discount ? ` · ${plan.discount.replace(' Save', ' saved')}` : ''}
                                </p>
                                <ul className="mt-6 mb-8 space-y-3 text-sm text-gray-700 flex-1">
                                    {plan.features.map((f) => (
                                        <li key={f} className="flex gap-2.5">
                                            <Check className="h-4 w-4 mt-0.5 shrink-0 text-primary-600" aria-hidden="true" />
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                                <button
                                    onClick={() => navigate('/auth?mode=signup')}
                                    className={`w-full py-3 rounded-xl font-semibold transition-all active:scale-95 ${featured ? 'bg-primary-gradient text-white shadow-lg shadow-green-900/20 hover:brightness-110' : 'bg-gray-900 text-white hover:bg-black'}`}
                                >
                                    {plan.cta}
                                </button>
                            </div>
                        );
                    })}
                </div>
                <p className="text-center text-sm text-gray-500 mt-8">Prices in USD. Paid plans unlock payments, maintenance, documents, expenses, reports and reminders. Cancel anytime.</p>
            </div>
        </section>
    );
};

export default PricingSection;
