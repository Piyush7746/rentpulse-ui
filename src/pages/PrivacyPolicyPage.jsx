import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const PrivacyPolicyPage = () => {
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
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Privacy Policy</h1>
                    <p className="text-gray-500 mb-8">Last updated: January 2026</p>

                    <div className="prose prose-slate max-w-none space-y-8 text-gray-600">
                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">1. Introduction</h2>
                            <p>
                                RentPulse respects your privacy and is committed to protecting your personal information in accordance with Canada’s Personal Information Protection and Electronic Documents Act (PIPEDA).
                            </p>
                            <p className="mt-2">
                                This Privacy Policy explains how we collect, use, store, and protect your information.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">2. Information We Collect</h2>
                            <p className="mb-2">We may collect the following information:</p>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>Name and email address</li>
                                <li>Account login information (securely stored)</li>
                                <li>Property-related data (addresses, rent amounts, notes)</li>
                                <li>Basic usage data to improve app functionality</li>
                            </ul>
                            <p className="mt-2 font-medium">We do not sell or rent your personal information.</p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">3. Purpose of Collection</h2>
                            <p className="mb-2">Your information is collected only to:</p>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>Provide and operate RentPulse</li>
                                <li>Manage user accounts</li>
                                <li>Improve performance, reliability, and security</li>
                                <li>Communicate important service-related updates</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">4. Consent</h2>
                            <p>
                                By creating an account or using RentPulse, you consent to the collection, use, and storage of your information as described in this Privacy Policy.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">5. Data Storage & Security</h2>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>Data is stored using secure cloud infrastructure</li>
                                <li>Reasonable administrative and technical safeguards are in place</li>
                                <li>Despite safeguards, no system is completely secure</li>
                            </ul>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">6. Third-Party Services</h2>
                            <p>
                                RentPulse may use trusted third-party services (such as hosting or analytics providers) solely to operate and improve the App. These providers are required to protect your information and use it only for authorized purposes.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">7. Data Retention</h2>
                            <p>
                                We retain personal information only for as long as necessary to provide the service or to comply with legal obligations.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">8. Access, Correction & Deletion</h2>
                            <p className="mb-2">You have the right to:</p>
                            <ul className="list-disc pl-5 space-y-1">
                                <li>Request access to your personal data</li>
                                <li>Request correction of inaccurate information</li>
                                <li>Request deletion of your account and associated data</li>
                            </ul>
                            <p className="mt-2">
                                Requests can be made by contacting: <Link to="/contact" className="text-primary-600 hover:text-primary-700 font-medium">Contact Form</Link>.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">9. Children’s Privacy</h2>
                            <p>
                                RentPulse is not intended for individuals under the age of 18, and we do not knowingly collect personal information from minors.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">10. Changes to This Privacy Policy</h2>
                            <p>
                                This Privacy Policy may be updated periodically. Continued use of the App indicates acceptance of the updated policy.
                            </p>
                        </section>

                        <section>
                            <h2 className="text-xl font-bold text-gray-900 mb-3">11. Contact Us</h2>
                            <p>
                                If you have any questions or concerns about privacy, contact us at <Link to="/contact" className="text-primary-600 hover:text-primary-700 font-medium">Contact Form</Link>.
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

export default PrivacyPolicyPage;
