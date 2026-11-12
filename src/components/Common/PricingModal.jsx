import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Check } from 'lucide-react'
import Modal from './Modal'
import Button from './Button'
import { createCheckoutSession, fetchSubscription } from '../../store/slices/subscriptionSlice'

// NOTE: Replace these placeholder Price IDs with actual Stripe Price IDs from your Stripe Dashboard
// 1. Go to https://dashboard.stripe.com/test/products
// 2. Create products for each plan
// 3. Copy the Price IDs (they start with price_...)
// 4. Replace the priceId values below
const PLANS = [
    {
        id: 'starter',
        name: 'Starter',
        features: ['Up to 3 properties', 'Unlimited tenants', 'Basic reports', 'Email support'],
        prices: {
            monthly: {
                amount: 10,
                priceId: import.meta.env.VITE_STRIPE_PRICE_STARTER_MONTHLY || '',
                label: '/month'
            },
            'half-yearly': {
                amount: 54,
                priceId: import.meta.env.VITE_STRIPE_PRICE_STARTER_6MONTHS || '',
                label: '/6 months',
                discount: '10% Save'
            },
            yearly: {
                amount: 96,
                priceId: import.meta.env.VITE_STRIPE_PRICE_STARTER_YEARLY || '',
                label: '/year',
                discount: '20% Save'
            }
        }
    },
    {
        id: 'growth',
        name: 'Growth',
        features: ['Up to 15 properties', 'Unlimited tenants', 'Advanced reports', 'Priority support'],
        prices: {
            monthly: {
                amount: 25,
                priceId: import.meta.env.VITE_STRIPE_PRICE_GROWTH_MONTHLY || '',
                label: '/month'
            },
            'half-yearly': {
                amount: 135,
                priceId: import.meta.env.VITE_STRIPE_PRICE_GROWTH_6MONTHS || '',
                label: '/6 months',
                discount: '10% Save'
            },
            yearly: {
                amount: 240,
                priceId: import.meta.env.VITE_STRIPE_PRICE_GROWTH_YEARLY || '',
                label: '/year',
                discount: '20% Save'
            }
        }
    },
    {
        id: 'pro',
        name: 'Pro',
        features: ['Unlimited properties', 'Unlimited tenants', 'Custom reports', '24/7 Phone support'],
        prices: {
            monthly: {
                amount: 50,
                priceId: import.meta.env.VITE_STRIPE_PRICE_PRO_MONTHLY || '',
                label: '/month'
            },
            'half-yearly': {
                amount: 270,
                priceId: import.meta.env.VITE_STRIPE_PRICE_PRO_6MONTHS || '',
                label: '/6 months',
                discount: '10% Save'
            },
            yearly: {
                amount: 480,
                priceId: import.meta.env.VITE_STRIPE_PRICE_PRO_YEARLY || '',
                label: '/year',
                discount: '20% Save'
            }
        }
    }
]

const PricingModal = ({ isOpen, onClose, message }) => {
    const dispatch = useDispatch()
    const [duration, setDuration] = React.useState('monthly') // 'monthly', 'half-yearly', 'yearly'
    const { loading, error, plan: currentPlan, stripe_price_id: currentPriceId, stripe_interval: currentInterval } = useSelector(state => state.subscription)

    // 1. Fresh Data: Refetch subscription on open to ensure we have latest state
    React.useEffect(() => {
        if (isOpen) {
            dispatch(fetchSubscription())
        }
    }, [isOpen, dispatch])

    // 2. Auto-Select Tab: Set duration based on currentInterval
    React.useEffect(() => {
        if (currentInterval === 'year') {
            setDuration('yearly')
        } else if (currentInterval === 'month') {
            // We default to monthly, but if it's explicitly month we keep it
            setDuration('monthly')
        }
    }, [currentInterval])

    const handleSubscribe = async (plan, priceData) => {
        try {
            await dispatch(createCheckoutSession({ priceId: priceData.priceId, planId: plan.id })).unwrap()
        } catch (error) {
            console.error('Failed to create checkout session:', error)
            alert(`Failed to start checkout: ${error}. Please check browser console for details.`)
        }
    }

    // Diagnostic log to see exact state
    if (isOpen) {
        console.log('[PricingModal Diagnostic]', { currentPlan, currentInterval, duration, currentPriceId });
    }

    // Helper to determine if a plan variant is the current one
    const checkIsCurrent = (planId, priceId) => {
        // 0. Safety Check: If user is on 'free' plan, no paid button should be disabled
        if (!currentPlan || currentPlan.toLowerCase() === 'free') return false;

        // 1. Exact Price ID match (Highly reliable if sync is perfect)
        if (currentPriceId && priceId === currentPriceId) return true;

        // 2. Fallback: Plan Tier Match (e.g. 'starter' === 'starter')
        const isTierMatch = currentPlan.toLowerCase() === planId.toLowerCase();

        if (isTierMatch) {
            // A. If we have the interval from the backend, match strictly
            if (currentInterval) {
                if (duration === 'monthly' && currentInterval === 'month') return true;
                if (duration === 'yearly' && currentInterval === 'year') return true;
                // Note: half-yearly often returns as 'month' in Stripe (with count 6)
                if (duration === 'half-yearly' && currentInterval === 'month') return true;
            } else {
                // B. If we DON'T have interval info, but the tiers match:
                // Default to disabling the 'monthly' tab version as it's the standard entry point.
                // This ensures that even with sync delays, the most common 'current plan' button is inactive.
                if (duration === 'monthly') return true;
            }
        }

        return false;
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title="Upgrade Your Plan"
            maxWidth="max-w-5xl"
        >
            <div className="p-4">
                {message && (
                    <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700">
                        {message}
                    </div>
                )}

                {/* Duration Toggle */}
                <div className="flex justify-center mb-10 pt-2">
                    <div className="bg-slate-100 p-1.5 rounded-xl flex items-center shadow-inner gap-1">
                        <button
                            onClick={() => setDuration('monthly')}
                            className={`px-6 py-2 text-sm font-semibold rounded-lg transition-all flex-shrink-0 ${duration === 'monthly'
                                ? 'bg-white text-primary-700 shadow-sm z-10'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            Monthly
                        </button>
                        <button
                            onClick={() => setDuration('half-yearly')}
                            className={`px-8 py-2 text-sm font-semibold rounded-lg transition-all relative flex-shrink-0 ${duration === 'half-yearly'
                                ? 'bg-white text-primary-700 shadow-sm z-10'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            6 Months
                            <span className="absolute -top-2.5 -right-1 px-2 py-0.5 bg-green-500 text-white text-[10px] font-bold rounded-full shadow-sm">
                                -10%
                            </span>
                        </button>
                        <button
                            onClick={() => setDuration('yearly')}
                            className={`px-8 py-2 text-sm font-semibold rounded-lg transition-all relative flex-shrink-0 ${duration === 'yearly'
                                ? 'bg-white text-primary-700 shadow-sm z-10'
                                : 'text-slate-500 hover:text-slate-700'
                                }`}
                        >
                            Yearly
                            <span className="absolute -top-2.5 -right-1 px-2 py-0.5 bg-green-500 text-white text-[10px] font-bold rounded-full shadow-sm">
                                -20%
                            </span>
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {PLANS.map((plan) => {
                        const priceData = plan.prices[duration];
                        // Robust check for current plan
                        const isExactCurrentPlan = checkIsCurrent(plan.id, priceData.priceId);

                        return (
                            <div key={plan.id} className={`border rounded-2xl p-6 flex flex-col transition-all duration-200 ${isExactCurrentPlan
                                ? 'border-primary-500 ring-1 ring-primary-500 bg-primary-50/30'
                                : 'border-slate-200 hover:border-primary-500 hover:shadow-lg'
                                }`}>
                                <div className="mb-4">
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                                        {isExactCurrentPlan && (
                                            <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider bg-primary-100 text-primary-700 rounded-md">
                                                Current
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-2 flex items-baseline">
                                        <span className="text-3xl font-bold text-slate-900">${priceData.amount}</span>
                                        <span className="text-slate-500 ml-1 text-sm">{priceData.label}</span>
                                    </div>
                                    {priceData.discount && (
                                        <span className="mt-1 inline-block text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full uppercase tracking-tight">
                                            {priceData.discount}
                                        </span>
                                    )}
                                </div>

                                <ul className="mb-8 space-y-3 flex-1">
                                    {plan.features.map((feature, index) => (
                                        <li key={index} className="flex items-start">
                                            <Check className="h-5 w-5 text-primary-500 mr-2 flex-shrink-0" />
                                            <span className="text-slate-600 text-sm">{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Button
                                    onClick={() => handleSubscribe(plan, priceData)}
                                    isLoading={loading}
                                    disabled={isExactCurrentPlan}
                                    variant={isExactCurrentPlan ? 'outline' : 'primary'}
                                    className="w-full justify-center"
                                >
                                    {isExactCurrentPlan ? 'Current Plan' : `Choose ${plan.name}`}
                                </Button>
                            </div>
                        );
                    })}
                </div>
            </div>
        </Modal>
    )
}

export default PricingModal
