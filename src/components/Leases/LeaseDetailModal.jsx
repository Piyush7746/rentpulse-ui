import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import {
    FileText, Calendar, DollarSign, Home, User, Mail, Phone,
    CheckCircle2, Clock, AlertTriangle, XCircle, Copy, Check,
    ExternalLink, Edit, ShieldCheck, PenTool, RefreshCw
} from 'lucide-react';
import Modal from '../Common/Modal';
import { generateLeasePdfBytes } from '../../utils/pdfGenerator';
import { getLeaseTemplateByProvince } from '../../utils/templateMatcher';

const LeaseDetailModal = ({
    isOpen,
    onClose,
    lease,
    onEdit,
    onViewDocument,
    documents: propDocuments,
    isReadOnly
}) => {
    const [copiedLink, setCopiedLink] = useState(false);
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const reduxDocs = useSelector((state) => state.documents?.items || []);
    const reduxProperties = useSelector((state) => state.properties?.items || []);
    const reduxTenants = useSelector((state) => state.tenants?.items || []);
    const { user } = useAuth();

    if (!lease) return null;

    const signingUrl = `${window.location.origin}/lease-review/${lease.id}`;

    const copySigningLink = () => {
        navigator.clipboard.writeText(signingUrl);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
    };

    const isLeaseExpired =
        lease.status === 'terminated' ||
        lease.status === 'expired' ||
        new Date(lease.end_date) < new Date();

    // Days remaining calculation
    const today = new Date();
    const endDate = new Date(lease.end_date);
    const startDate = new Date(lease.start_date);
    const totalDays = Math.max(1, Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)));
    const daysRemaining = Math.round((endDate - today) / (1000 * 60 * 60 * 24));
    const progressPercent = Math.min(100, Math.max(0, Math.round(((today - startDate) / (endDate - startDate)) * 100)));

    const getSigningBadge = (signingStatus) => {
        switch (signingStatus) {
            case 'fully_signed':
                return {
                    bg: 'bg-green-100 text-green-800 border-green-200',
                    icon: CheckCircle2,
                    label: 'Fully Signed'
                };
            case 'landlord_signed':
                return {
                    bg: 'bg-blue-100 text-blue-800 border-blue-200',
                    icon: PenTool,
                    label: 'Signed by Landlord (Pending Tenant)'
                };
            case 'tenant_signed':
                return {
                    bg: 'bg-purple-100 text-purple-800 border-purple-200',
                    icon: PenTool,
                    label: 'Signed by Tenant (Pending Landlord)'
                };
            case 'pending':
            case 'out_for_signature':
                return {
                    bg: 'bg-yellow-100 text-yellow-800 border-yellow-200',
                    icon: Clock,
                    label: 'Pending Signature'
                };
            default:
                return {
                    bg: 'bg-gray-100 text-gray-800 border-gray-200',
                    icon: Clock,
                    label: signingStatus ? signingStatus.replace(/_/g, ' ') : 'Draft'
                };
        }
    };

    const signingInfo = getSigningBadge(lease.signing_status);
    const SigningIcon = signingInfo.icon;

    // Parse custom lease data if any
    let customData = {};
    try {
        if (typeof lease.custom_lease_data === 'string') {
            customData = JSON.parse(lease.custom_lease_data);
        } else if (typeof lease.custom_lease_data === 'object' && lease.custom_lease_data !== null) {
            customData = lease.custom_lease_data;
        }
    } catch (e) {
        console.error('Error parsing custom lease data:', e);
    }

    // Resolve matching document from Redux or props
    const allDocs = Array.isArray(propDocuments) && propDocuments.length > 0 ? propDocuments : reduxDocs;
    const matchingDoc = allDocs.find(
        doc => (doc.lease_id === lease.id || doc.metadata?.lease_id === lease.id) &&
            (doc.type === 'lease_agreement' || doc.type === 'lease')
    );

    const handleViewPdf = async () => {
        if (matchingDoc?.file_url) {
            onClose?.();
            onViewDocument?.(matchingDoc);
            return;
        }

        // Dynamically generate the pre-filled lease PDF on the fly using available data
        setIsGeneratingPdf(true);
        try {
            const targetPropId = lease.property_id || lease.property?.id || customData?.property?.id;
            const targetTenantId = lease.tenant_id || lease.tenant?.id || customData?.tenant?.id;
            const fullProperty = reduxProperties.find(p => String(p.id) === String(targetPropId)) || lease.property || {};
            const fullTenant = reduxTenants.find(t => String(t.id) === String(targetTenantId)) || lease.tenant || {};

            const province = fullProperty?.province?.toUpperCase() || lease.property?.province?.toUpperCase() || customData?.property?.province?.toUpperCase() || lease.province?.toUpperCase() || 'NL';
            let templateUrl = '/standard-lease.pdf';
            try {
                templateUrl = await getLeaseTemplateByProvince(province);
            } catch (e) {
                templateUrl = '/standard-lease.pdf';
            }

            // Fetch landlord profile so PDF has complete landlord data
            let landlordData = customData?.landlord || {};
            if (!landlordData?.name && user?.id) {
                try {
                    const { data: profile } = await supabase
                        .from('landlords')
                        .select('*')
                        .eq('id', user.id)
                        .maybeSingle();
                    if (profile) {
                        landlordData = { ...profile, name: profile.name || user.user_metadata?.name || '' };
                    } else {
                        landlordData = {
                            name: user.user_metadata?.full_name || user.user_metadata?.name || 'Landlord',
                            email: user.email,
                            phone: user.phone || ''
                        };
                    }
                } catch (e) {
                    console.warn('Could not fetch landlord profile for PDF:', e);
                    landlordData = {
                        name: user.user_metadata?.full_name || user.user_metadata?.name || 'Landlord',
                        email: user.email
                    };
                }
            }

            const pdfBytes = await generateLeasePdfBytes({
                ...customData,
                lease: { ...customData?.lease, ...lease },
                tenant: { ...fullTenant, ...customData?.tenant, ...lease.tenant },
                landlord: landlordData,
                property: { ...fullProperty, ...customData?.property, ...lease.property },
                pdfFormValues: customData?.pdfFormValues || {},
                landlordSignature: customData?.landlordSignature || null
            }, templateUrl, false);

            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            const blobUrl = URL.createObjectURL(blob);

            onClose?.();
            onViewDocument?.({
                id: `lease-preview-${lease.id}`,
                name: `${lease.tenant?.name || 'Tenant'}_${lease.property?.title || 'Property'}.pdf`,
                file_url: blobUrl,
                type: 'lease_agreement',
                mime_type: 'application/pdf',
                lease_id: lease.id,
                property: lease.property,
                tenant: lease.tenant
            });
        } catch (err) {
            console.error('Failed to generate lease preview PDF:', err);
            onClose?.();
            onViewDocument?.({
                id: `lease-preview-${lease.id}`,
                name: `${lease.tenant?.name || 'Tenant'}_${lease.property?.title || 'Property'}.pdf`,
                file_url: '/standard-lease.pdf',
                type: 'lease_agreement',
                mime_type: 'application/pdf',
                lease_id: lease.id,
                property: lease.property,
                tenant: lease.tenant
            });
        } finally {
            setIsGeneratingPdf(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            maxWidth="max-w-3xl"
            title={
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-purple-50 text-purple-600 border border-purple-100 flex-shrink-0">
                        <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                            Lease Agreement
                        </h3>
                        <p className="text-xs text-gray-500">
                            {lease.property?.title || 'Property'} • ID: {lease.id ? lease.id.slice(0, 8) + '...' : 'N/A'}
                        </p>
                    </div>
                </div>
            }
            footer={
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-2">
                        {onViewDocument && (
                            <button
                                type="button"
                                disabled={isGeneratingPdf}
                                onClick={handleViewPdf}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 disabled:opacity-60 rounded-xl transition-all"
                            >
                                {isGeneratingPdf ? <RefreshCw className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                                <span>{isGeneratingPdf ? 'Generating PDF...' : 'View PDF / Document'}</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={copySigningLink}
                            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-all"
                        >
                            {copiedLink ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                            <span>{copiedLink ? 'Link Copied' : 'Signing Link'}</span>
                        </button>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
                        >
                            Close
                        </button>
                        {!isReadOnly && onEdit && (
                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    onEdit(lease);
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-primary-gradient hover:brightness-110 shadow-md shadow-green-900/10 rounded-xl transition-all"
                            >
                                <Edit className="h-4 w-4" />
                                <span>Edit Lease</span>
                            </button>
                        )}
                    </div>
                </div>
            }
        >
            <div className="space-y-6">
                {/* Status Badges */}
                <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        !isLeaseExpired
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                    }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${!isLeaseExpired ? 'bg-green-500' : 'bg-red-500'}`} />
                        {!isLeaseExpired ? 'Active Term' : 'Expired / Terminated'}
                    </span>

                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${signingInfo.bg}`}>
                        <SigningIcon className="h-3.5 w-3.5" />
                        {signingInfo.label}
                    </span>
                </div>

                {/* Financial Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                            Monthly Rent
                        </span>
                        <div className="text-xl font-black text-gray-900">
                            ${lease.monthly_rent?.toLocaleString() || '0'}
                            <span className="text-xs font-normal text-gray-500">/mo</span>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                            Security Deposit
                        </span>
                        <div className="text-xl font-black text-gray-900">
                            ${lease.security_deposit?.toLocaleString() || '0'}
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                            Term Status
                        </span>
                        <div className="text-sm font-bold text-gray-900">
                            {daysRemaining > 0 ? (
                                <span className="text-green-700">{daysRemaining} days remaining</span>
                            ) : (
                                <span className="text-red-700">Ended {Math.abs(daysRemaining)} days ago</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Term Progress Bar */}
                <div className="p-4 rounded-xl border border-gray-100 bg-white space-y-2">
                    <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium">
                            Start: <strong className="text-gray-900">{new Date(lease.start_date).toLocaleDateString()}</strong>
                        </span>
                        <span className="text-gray-500 font-medium">
                            End: <strong className="text-gray-900">{new Date(lease.end_date).toLocaleDateString()}</strong>
                        </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div
                            className={`h-full transition-all duration-500 ${
                                isLeaseExpired ? 'bg-red-500' : 'bg-primary-500'
                            }`}
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                </div>

                {/* Associated Parties: Property & Tenant */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Property Card */}
                    <div className="p-4 rounded-xl border border-gray-100 bg-white space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <Home className="h-3.5 w-3.5 text-blue-500" />
                            <span>Property Details</span>
                        </div>
                        <p className="text-base font-bold text-gray-900">
                            {lease.property?.title || 'Unknown Property'}
                        </p>
                        {lease.property?.address && (
                            <p className="text-xs text-gray-600 font-medium">
                                {lease.property.address}
                            </p>
                        )}
                        {lease.unit?.unit_number && (
                            <div className="pt-1">
                                <span className="text-xs px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-semibold">
                                    Unit {lease.unit.unit_number}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Tenant Card */}
                    <div className="p-4 rounded-xl border border-gray-100 bg-white space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider">
                            <User className="h-3.5 w-3.5 text-blue-500" />
                            <span>Tenant Details</span>
                        </div>
                        <p className="text-base font-bold text-gray-900">
                            {lease.tenant?.name || 'Unknown Tenant'}
                        </p>
                        {lease.tenant?.email && (
                            <div className="flex items-center gap-2 text-xs text-gray-600">
                                <Mail className="h-3.5 w-3.5 text-gray-400" />
                                <a href={`mailto:${lease.tenant.email}`} className="hover:underline text-blue-600">
                                    {lease.tenant.email}
                                </a>
                            </div>
                        )}
                        {lease.tenant?.phone && (
                            <div className="flex items-center gap-2 text-xs text-gray-600">
                                <Phone className="h-3.5 w-3.5 text-gray-400" />
                                <a href={`tel:${lease.tenant.phone}`} className="hover:underline">
                                    {lease.tenant.phone}
                                </a>
                            </div>
                        )}
                    </div>
                </div>

                {/* Signing Audit Timestamps */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2.5">
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                        Signature Audit Trail
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-3 bg-white rounded-lg border border-slate-200">
                            <span className="text-gray-500 block mb-1">Landlord Signature</span>
                            {lease.landlord_signed_at ? (
                                <div className="text-green-700 font-semibold flex items-center gap-1.5">
                                    <CheckCircle2 className="h-4 w-4" />
                                    <span>Signed {new Date(lease.landlord_signed_at).toLocaleString()}</span>
                                </div>
                            ) : (
                                <span className="text-amber-600 font-medium flex items-center gap-1.5">
                                    <Clock className="h-4 w-4" />
                                    <span>Not signed yet</span>
                                </span>
                            )}
                        </div>

                        <div className="p-3 bg-white rounded-lg border border-slate-200">
                            <span className="text-gray-500 block mb-1">Tenant Signature</span>
                            {lease.tenant_signed_at ? (
                                <div className="text-green-700 font-semibold flex items-center gap-1.5">
                                    <CheckCircle2 className="h-4 w-4" />
                                    <span>Signed {new Date(lease.tenant_signed_at).toLocaleString()}</span>
                                </div>
                            ) : (
                                <span className="text-amber-600 font-medium flex items-center gap-1.5">
                                    <Clock className="h-4 w-4" />
                                    <span>Not signed yet</span>
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Custom Clauses / Rules */}
                {(() => {
                    // Filter out internal system keys that are used for PDF generation, not user-facing terms
                    const SYSTEM_KEYS = new Set([
                        'lease', 'tenant', 'landlord', 'property', 'templateUrl',
                        'pdfFormValues', 'landlordSignature', 'tenantSignature',
                        'landlord_signature', 'tenant_signature', 'template_url',
                        'pdf_form_values', 'signing_url', 'signingUrl',
                        'id', 'status', 'end_date', 'start_date', 'tenant_id',
                        'property_id', 'monthly_rent', 'security_deposit',
                        'owner_id', 'created_at', 'updated_at', 'isRenewal',
                        'originalLeaseId', 'original_lease_id'
                    ]);

                    const userTerms = Object.entries(customData).filter(
                        ([key, value]) => !SYSTEM_KEYS.has(key) && value !== null && value !== undefined && value !== ''
                    );

                    if (userTerms.length === 0) return null;

                    const formatValue = (v) => {
                        if (typeof v === 'boolean') return v ? 'Yes' : 'No';
                        if (typeof v === 'number') return v.toLocaleString();
                        if (typeof v === 'object') {
                            // If it's an array of strings, join them
                            if (Array.isArray(v)) return v.join(', ');
                            // Otherwise skip objects (they're likely nested system data)
                            return null;
                        }
                        return String(v);
                    };

                    return (
                        <div className="p-4 rounded-xl border border-gray-100 space-y-2">
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                Special Terms & Conditions
                            </h4>
                            <div className="space-y-1 text-xs">
                                {userTerms.map(([k, v]) => {
                                    const displayValue = formatValue(v);
                                    if (displayValue === null) return null;
                                    return (
                                        <div key={k} className="flex justify-between py-1.5 border-b border-gray-50 last:border-0">
                                            <span className="capitalize text-gray-500">{k.replace(/_/g, ' ')}</span>
                                            <span className="font-semibold text-gray-800 text-right max-w-[60%] break-words">
                                                {displayValue}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })()}
            </div>
        </Modal>
    );
};

export default LeaseDetailModal;
