import React from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { XCircle, ArrowLeft } from 'lucide-react'
import TenantPortalHeader from '../../components/TenantPortal/TenantPortalHeader'

const PaymentCancel = () => {
    const [searchParams] = useSearchParams()
    const paymentId = searchParams.get('payment_id')

    return (
        <div className="min-h-screen bg-gray-50">
            <TenantPortalHeader />

            <div className="flex items-center justify-center px-4 py-20">
                <div className="max-w-md w-full glass-card rounded-2xl p-8 text-center premium-card animate-fade-in">
                    <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                        <XCircle className="h-12 w-12 text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Payment Cancelled
                    </h2>
                    <p className="text-gray-500 mb-8">
                        Your payment was not completed. No charges have been made to your account.
                        You can try again from your tenant portal.
                    </p>
                    <Link
                        to="/tenant-portal"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-primary-gradient text-white rounded-xl font-bold hover:brightness-110 transition-all premium-card"
                    >
                        <ArrowLeft className="h-5 w-5" />
                        Return to Portal
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default PaymentCancel
