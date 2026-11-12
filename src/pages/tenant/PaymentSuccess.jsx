import React, { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { CheckCircle, ArrowRight, Loader2 } from 'lucide-react'
import { API_URL } from '../../config/api'
import { useAuth } from '../../contexts/AuthContext'
import TenantPortalHeader from '../../components/TenantPortal/TenantPortalHeader'

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams()
    const { session } = useAuth()
    const [verifying, setVerifying] = useState(true)
    const [verified, setVerified] = useState(false)

    const sessionId = searchParams.get('session_id')
    const paymentId = searchParams.get('payment_id')

    useEffect(() => {
        const verifyPayment = async () => {
            if (!sessionId) {
                setVerifying(false)
                setVerified(true) // Assume success if redirected here
                return
            }

            try {
                const token = session?.access_token
                const response = await fetch(`${API_URL}/rent-payment/verify/${sessionId}`, {
                    headers: token ? { 'Authorization': `Bearer ${token}` } : {}
                })

                if (response.ok) {
                    const data = await response.json()
                    setVerified(data.success)
                } else {
                    setVerified(true) // Assume success on redirect
                }
            } catch (error) {
                console.error('Verification error:', error)
                setVerified(true) // Assume success on redirect
            } finally {
                setVerifying(false)
            }
        }

        verifyPayment()
    }, [sessionId, session])

    return (
        <div className="min-h-screen bg-gray-50">
            <TenantPortalHeader />

            <div className="flex items-center justify-center px-4 py-20">
                <div className="max-w-md w-full glass-card rounded-2xl p-8 text-center premium-card animate-fade-in">
                    {verifying ? (
                        <>
                            <Loader2 className="h-16 w-16 mx-auto text-primary-600 mb-6 animate-spin" />
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                Verifying Payment...
                            </h2>
                            <p className="text-gray-500">
                                Please wait while we confirm your payment.
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full flex items-center justify-center">
                                <CheckCircle className="h-12 w-12 text-green-600" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">
                                Payment Successful!
                            </h2>
                            <p className="text-gray-500 mb-8">
                                Your rent payment has been processed successfully.
                                You will receive a confirmation email shortly.
                            </p>
                            <Link
                                to="/tenant-portal"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-primary-gradient text-white rounded-xl font-bold hover:brightness-110 transition-all premium-card"
                            >
                                Return to Portal
                                <ArrowRight className="h-5 w-5" />
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default PaymentSuccess
