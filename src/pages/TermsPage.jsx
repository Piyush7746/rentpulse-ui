import React from 'react';
import Header from '../components/Layout/Header';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const TermsPage = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <ArrowLeft className="h-5 w-5 text-gray-600" />
                        </Link>
                        <h1 className="text-xl font-bold bg-primary-gradient bg-clip-text text-transparent">RentPulse</h1>
                    </div>
                </div>
            </div>

            <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Terms & Conditions</h1>
                    <p className="text-gray-500 mb-8">Last updated: January 2026</p>

                    <div className="prose prose-slate max-w-none space-y-8 text-gray-600">
                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">1. Acceptance of Terms</h2>
                            <p>
                                By accessing or using RentPulse (“the App”, “we”, “our”, “us”), available at <span className="text-primary-600">https://www.rentpulse.example</span>,
                                you agree to be bound by these Terms & Conditions. If you do not agree, you must not use the App.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">2. Purpose of the App</h2>
                            <p>
                                RentPulse is a property management application designed to help users organize and manage property-related information such as rental details, property records, and notes.
                            </p>
                            <p className="mt-2">
                                The App is provided for informational and organizational purposes only and <strong>does not provide legal, financial, accounting, or tax advice.</strong>
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">3. User Responsibilities</h2>
                            <p className="mb-2">By using the App, you agree that:</p>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>All information you enter is accurate and lawful</li>
                                <li>You are solely responsible for the data you input, including property addresses, rental amounts, and notes</li>
                                <li>You will comply with all applicable municipal, provincial, and federal laws</li>
                                <li>You will not use the App for fraudulent, illegal, or abusive purposes</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">4. No Professional Advice</h2>
                            <p>
                                RentPulse does not replace professional advice. Any decisions made based on information stored in the App are made at your own risk. You should consult qualified professionals for legal, tax, or financial matters.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">5. Sample / Demo Data</h2>
                            <p>
                                Any sample or demo properties, listings, or data displayed in the App are for demonstration purposes only and do not represent real properties, individuals, or rental listings.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">6. Limitation of Liability</h2>
                            <p className="mb-2">To the fullest extent permitted by law:</p>
                            <ul className="list-disc pl-5 space-y-1 mb-4">
                                <li>The App is provided “as-is” and “as-available”</li>
                                <li>We are not liable for any direct or indirect losses, including but not limited to:
                                    <ul className="list-circle pl-5 mt-1 space-y-1 text-sm">
                                        <li>Financial losses</li>
                                        <li>Missed or incorrect rent records</li>
                                        <li>Data inaccuracies</li>
                                        <li>Disputes between landlords and tenants</li>
                                        <li>Service interruptions or system errors</li>
                                    </ul>
                                </li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">7. Account Suspension or Termination</h2>
                            <p className="mb-2">We reserve the right to suspend or terminate access to the App at any time if:</p>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>These Terms are violated</li>
                                <li>The App is misused</li>
                                <li>Required for legal, security, or operational reasons</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">8. Data Security</h2>
                            <p>
                                We take reasonable measures to protect user data; however, no digital system can be guaranteed to be completely secure. You are responsible for maintaining the confidentiality of your account credentials.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">9. Eligibility</h2>
                            <p>
                                You must be at least 18 years of age to use RentPulse.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">10. Changes to These Terms</h2>
                            <p>
                                We may update these Terms from time to time. Continued use of the App after changes are posted constitutes acceptance of the updated Terms.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">11. Subscription, Cancellation & Refund Policy</h2>
                            <p>
                                RentPulse subscriptions are billed in advance on a recurring basis (monthly or annually, depending on the plan selected). You may cancel your subscription at any time through your account settings. Upon cancellation, your subscription will remain active until the end of the current billing period. All payments are non-refundable, and no refunds or credits will be provided for any unused portion of a subscription period. Cancellation prevents future charges only and does not entitle you to a refund for the current billing cycle.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">12. Contact Information</h2>
                            <p>
                                For questions about these Terms, contact us <Link to="/contact" className="text-primary-600 hover:text-primary-700 font-medium">here</Link> to open the contact us form.
                            </p>
                        </section>
                    </div>
                </div>
            </main>

            <footer className="bg-white border-t border-gray-200 py-8">
                <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
                    &copy; {new Date().getFullYear()} RentPulse. All rights reserved.
                </div>
            </footer>
        </div>
    );
};

export default TermsPage;
