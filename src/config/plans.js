/**
 * Paid subscription plans, shared by the in-app PricingModal and the public
 * pricing section. Price IDs come from the env (scripts/setup-stripe.js writes them).
 * Limits must match the subscription state limits (src/state/subscription.js).
 */
export const PLANS = [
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

/** The free plan, shown on public pages only (it has no Stripe price). */
export const FREE_PLAN = {
    id: 'free',
    name: 'Free',
    features: ['1 property', 'Up to 2 tenants', 'Leases and applications', 'Calendar and announcements'],
}

export const DURATIONS = [
    { id: 'monthly', label: 'Monthly' },
    { id: 'half-yearly', label: '6 months' },
    { id: 'yearly', label: 'Yearly' },
]
