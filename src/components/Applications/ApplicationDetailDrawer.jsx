import React, { useState, useEffect } from 'react'
import {
    X, User, Phone, Mail, Briefcase, Calendar, Users,
    PawPrint, Building2, ShieldCheck, MessageSquare,
    Home, MapPin, DollarSign, Globe, Monitor, Clock,
    Check, AlertCircle, Cigarette, Baby, Bed, Bath, FileText, ExternalLink, HeartPulse,
    Lock, Save, Eye
} from 'lucide-react'
import DocumentPreview from '../Documents/DocumentPreview'
import { applicationsService } from '../../backend/services/applications'

const Badge = ({ status }) => {
    const config = {
        approved: { bg: 'bg-emerald-100', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Approved' },
        rejected: { bg: 'bg-red-100', text: 'text-red-700', dot: 'bg-red-500', label: 'Rejected' },
        pending: { bg: 'bg-amber-100', text: 'text-amber-700', dot: 'bg-amber-500', label: 'Pending Review' },
        invited: { bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400', label: 'Invite Sent' },
    }
    const c = config[status] || config.pending
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${c.bg} ${c.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
            {c.label}
        </span>
    )
}

const InfoRow = ({ icon: Icon, label, value, highlight }) => {
    if (value === null || value === undefined || value === '') return null
    return (
        <div className="flex items-start gap-3 py-3 border-b border-gray-50 last:border-0">
            <div className="p-1.5 bg-gray-50 rounded-lg mt-0.5 flex-shrink-0">
                <Icon className="h-3.5 w-3.5 text-gray-400" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400 font-medium mb-0.5">{label}</p>
                <p className={`text-sm font-semibold break-all ${highlight ? 'text-primary-600' : 'text-gray-800'}`}>
                    {value}
                </p>
            </div>
        </div>
    )
}

const BoolRow = ({ icon: Icon, label, value, yesLabel = 'Yes', noLabel = 'No' }) => {
    if (value === null || value === undefined) return null
    return (
        <div className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
            <div className="flex items-center gap-3">
                <div className="p-1.5 bg-gray-50 rounded-lg flex-shrink-0">
                    <Icon className="h-3.5 w-3.5 text-gray-400" />
                </div>
                <p className="text-sm text-gray-600 font-medium">{label}</p>
            </div>
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                value
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-gray-100 text-gray-500'
            }`}>
                {value ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                {value ? yesLabel : noLabel}
            </span>
        </div>
    )
}

const Section = ({ title, children }) => (
    <div className="mb-5">
        <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2 px-1">{title}</h4>
        <div className="bg-white rounded-2xl border border-gray-100 px-4 shadow-sm">
            {children}
        </div>
    </div>
)

const ApplicationDetailDrawer = ({ application: app, isOpen, onClose, onUpdateStatus, onDelete, isReadOnly }) => {
    if (!app) return null

    const initials = app.first_name
        ? `${app.first_name[0] || ''}${app.last_name?.[0] || ''}`.toUpperCase()
        : (app.email?.[0] || '?').toUpperCase()

    const fullName = app.first_name
        ? `${app.first_name} ${app.last_name || ''}`.trim()
        : app.email || 'Invited Applicant'

    const formatDate = (d) => {
        if (!d) return null
        return new Date(d).toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' })
    }

    const [notes, setNotes] = useState(app.internal_notes || '')
    const [savingNotes, setSavingNotes] = useState(false)
    const [notesSaved, setNotesSaved] = useState(false)
    const [previewDoc, setPreviewDoc] = useState(null)

    useEffect(() => {
        setNotes(app.internal_notes || '')
    }, [app.id, app.internal_notes])

    const handleSaveNotes = async () => {
        setSavingNotes(true)
        try {
            await applicationsService.updateApplicationStatus({ id: app.id, status: app.status })
            const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'
            const res = await fetch(`${API_URL}/api/applications/${app.id}/notes`, {
                method: 'PATCH',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({ internal_notes: notes })
            })
            if (!res.ok) {
                // fallback to PUT
                await fetch(`${API_URL}/api/applications/${app.id}`, {
                    method: 'PUT',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                    },
                    body: JSON.stringify({ internal_notes: notes })
                })
            }
            setNotesSaved(true)
            setTimeout(() => setNotesSaved(false), 2000)
        } catch (err) {
            console.error('Error saving notes:', err)
        } finally {
            setSavingNotes(false)
        }
    }

    const formatMoney = (v) => {
        if (!v && v !== 0) return null
        return `$${Number(v).toLocaleString()}`
    }

    return (
        <>
            {/* Backdrop */}
            <div
                className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />

            {/* Drawer */}
            <div className={`fixed inset-y-0 right-0 z-50 w-full max-w-lg bg-slate-50 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>

                {/* Drawer Header */}
                <div 
                    className="px-6 pt-6 pb-8 flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #0C3F25, #1D6B3A)' }}
                >
                    <div className="flex items-start justify-between mb-5">
                        <span className="text-primary-100 text-xs font-bold uppercase tracking-widest">Application Details</span>
                        <button onClick={onClose} className="p-1.5 hover:bg-white/20 rounded-xl transition-colors text-white">
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded-2xl bg-white/20 backdrop-blur border border-white/30 flex items-center justify-center text-white text-2xl font-extrabold flex-shrink-0">
                            {initials}
                        </div>
                        <div className="min-w-0">
                            <h2 className="text-white text-xl font-bold truncate">{fullName}</h2>
                            <p className="text-primary-100 text-sm truncate mt-0.5">{app.email}</p>
                            <div className="mt-2">
                                <Badge status={app.status} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-4 py-5">
                    {/* Action Buttons */}
                    {app.status === 'pending' && !isReadOnly && (
                        <div className="flex gap-3 mb-5">
                            <button
                                onClick={() => onUpdateStatus(app.id, 'approved')}
                                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 transition-colors shadow-sm"
                            >
                                <Check className="h-4 w-4" /> Approve
                            </button>
                            <button
                                onClick={() => onUpdateStatus(app.id, 'rejected')}
                                className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-50 text-red-700 text-sm font-bold rounded-xl hover:bg-red-100 transition-colors border border-red-200"
                            >
                                <X className="h-4 w-4" /> Reject
                            </button>
                        </div>
                    )}

                    {/* Property */}
                    {(app.property || app.unit) && (
                        <Section title="Property & Unit">
                            {app.property && <InfoRow icon={Home} label="Property Name" value={app.property.title} highlight />}
                            {app.unit && (
                                <InfoRow 
                                    icon={Building2} 
                                    label="Target Unit" 
                                    value={`Unit ${app.unit.unit_number}${app.unit.rent_amount ? ` ($${Number(app.unit.rent_amount).toLocaleString()}/mo)` : ''}`} 
                                    highlight 
                                />
                            )}
                            {app.property && <InfoRow icon={MapPin} label="Address" value={app.property.address} />}
                            {(app.unit?.rent_amount || app.property?.rent) && (
                                <InfoRow 
                                    icon={DollarSign} 
                                    label="Monthly Rent" 
                                    value={`$${Number(app.unit?.rent_amount || app.property?.rent).toLocaleString()}/mo`} 
                                />
                            )}
                            {app.property?.bedrooms != null && (
                                <InfoRow icon={Bed} label="Bedrooms" value={`${app.property.bedrooms} bedroom${app.property.bedrooms !== 1 ? 's' : ''}`} />
                            )}
                        </Section>
                    )}

                    {/* Personal Info */}
                    <Section title="Personal Information">
                        <InfoRow icon={User} label="Full Name" value={fullName} />
                        <InfoRow icon={Mail} label="Email Address" value={app.email} />
                        <InfoRow icon={Phone} label="Phone Number" value={app.phone} />
                        <InfoRow icon={Calendar} label="Applied On" value={formatDate(app.created_at)} />
                    </Section>

                    {/* Emergency Contact */}
                    {(app.emergency_contact || app.emergency_phone) && (
                        <Section title="Emergency Contact">
                            {app.emergency_contact && (
                                <InfoRow icon={HeartPulse} label="Contact Name" value={app.emergency_contact} />
                            )}
                            {app.emergency_phone && (
                                <InfoRow icon={Phone} label="Contact Phone" value={app.emergency_phone} />
                            )}
                        </Section>
                    )}

                    {/* Occupancy */}
                    <Section title="Occupancy">
                        <InfoRow icon={Users} label="Number of Adults" value={app.num_adults ?? 'Not specified'} />
                        <InfoRow icon={Baby} label="Number of Children" value={app.num_children ?? 0} />
                        <BoolRow icon={PawPrint} label="Has Pets" value={app.has_pets} yesLabel="Yes" noLabel="No" />
                        {app.has_pets && app.pet_details && (
                            <InfoRow icon={PawPrint} label="Pet Details" value={app.pet_details} />
                        )}
                        <BoolRow icon={Cigarette} label="Smokes / Vapes Indoors" value={app.smokes_inside} yesLabel="Yes" noLabel="No" />
                    </Section>

                    {/* Move-In */}
                    {app.desired_move_in && (
                        <Section title="Move-In">
                            <InfoRow icon={Calendar} label="Desired Move-In Date" value={formatDate(app.desired_move_in)} highlight />
                        </Section>
                    )}

                    {/* Employment & Income */}
                    <Section title="Employment & Income">
                        <InfoRow icon={Briefcase} label="Employer" value={app.employer} />
                        <InfoRow icon={Briefcase} label="Job Title" value={app.job_title} />
                        <InfoRow icon={DollarSign} label="Monthly Household Income" value={formatMoney(app.income) ? `${formatMoney(app.income)}/month` : null} highlight />
                        {/* Fallback for old annual income field */}
                        {!app.income && app.income !== 0 && (
                            <InfoRow icon={DollarSign} label="Annual Income" value={app.income ? `$${Number(app.income).toLocaleString()}/year` : null} />
                        )}
                    </Section>

                    {/* Current Landlord */}
                    {(app.current_landlord_name || app.current_landlord_phone) && (
                        <Section title="Current / Previous Landlord">
                            <InfoRow icon={Building2} label="Landlord Name" value={app.current_landlord_name} />
                            <InfoRow icon={Phone} label="Landlord Phone" value={app.current_landlord_phone} />
                        </Section>
                    )}

                    {/* Authorization */}
                    <Section title="Authorization">
                        <BoolRow icon={ShieldCheck} label="Authorized Reference Check" value={app.authorize_reference_check} yesLabel="Authorized" noLabel="Not Authorized" />
                    </Section>

                    {/* Additional Info */}
                    {app.additional_info && (
                        <Section title="Additional Information">
                            <div className="py-4">
                                <p className="text-sm text-gray-700 leading-relaxed">{app.additional_info}</p>
                            </div>
                        </Section>
                    )}

                    {/* Supporting Documents */}
                    {(() => {
                        const incomeDocs = Array.isArray(app.income_docs) ? app.income_docs
                            : (typeof app.income_docs === 'string' ? (() => { try { return JSON.parse(app.income_docs); } catch { return []; } })() : []);
                        const referenceDocs = Array.isArray(app.reference_docs) ? app.reference_docs
                            : (typeof app.reference_docs === 'string' ? (() => { try { return JSON.parse(app.reference_docs); } catch { return []; } })() : []);
                        if (incomeDocs.length === 0 && referenceDocs.length === 0) return null;
                        return (
                            <Section title="Supporting Documents">
                                {incomeDocs.length > 0 && (
                                    <div className="py-3 border-b border-gray-50">
                                        <p className="text-xs text-gray-400 font-medium mb-2">Proof of Income</p>
                                        <ul className="space-y-2">
                                            {incomeDocs.map((doc, i) => (
                                                <li key={i} className="flex items-center justify-between p-2 rounded-xl border border-gray-100 hover:border-primary-100 hover:bg-gray-50/80 transition-all">
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewDoc({ ...doc, application_id: app.id, applicationId: app.id, type: 'proof_of_income' })}
                                                        className="flex items-center gap-2 text-sm font-semibold text-gray-800 hover:text-primary-600 transition-colors text-left flex-1 min-w-0"
                                                    >
                                                        <FileText className="h-4 w-4 text-primary-500 flex-shrink-0" />
                                                        <span className="truncate">{doc.name}</span>
                                                    </button>
                                                    <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setPreviewDoc({ ...doc, application_id: app.id, applicationId: app.id, type: 'proof_of_income' })}
                                                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-white rounded-lg transition-colors"
                                                            title="Preview Document"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const docPath = doc.path || doc.url;
                                                                window.open(`/documents/view/app?appId=${app.id}&path=${encodeURIComponent(docPath)}&name=${encodeURIComponent(doc.name)}`, '_blank', 'noopener,noreferrer');
                                                            }}
                                                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-white rounded-lg transition-colors"
                                                            title="Open in Protected Tab"
                                                        >
                                                            <ExternalLink className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                                {referenceDocs.length > 0 && (
                                    <div className="py-3">
                                        <p className="text-xs text-gray-400 font-medium mb-2">Reference / Landlord Letters</p>
                                        <ul className="space-y-2">
                                            {referenceDocs.map((doc, i) => (
                                                <li key={i} className="flex items-center justify-between p-2 rounded-xl border border-gray-100 hover:border-primary-100 hover:bg-gray-50/80 transition-all">
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewDoc({ ...doc, application_id: app.id, applicationId: app.id, type: 'reference_document' })}
                                                        className="flex items-center gap-2 text-sm font-semibold text-gray-800 hover:text-primary-600 transition-colors text-left flex-1 min-w-0"
                                                    >
                                                        <FileText className="h-4 w-4 text-primary-500 flex-shrink-0" />
                                                        <span className="truncate">{doc.name}</span>
                                                    </button>
                                                    <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setPreviewDoc({ ...doc, application_id: app.id, applicationId: app.id, type: 'reference_document' })}
                                                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-white rounded-lg transition-colors"
                                                            title="Preview Document"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const docPath = doc.path || doc.url;
                                                                window.open(`/documents/view/app?appId=${app.id}&path=${encodeURIComponent(docPath)}&name=${encodeURIComponent(doc.name)}`, '_blank', 'noopener,noreferrer');
                                                            }}
                                                            className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-white rounded-lg transition-colors"
                                                            title="Open in Protected Tab"
                                                        >
                                                            <ExternalLink className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </Section>
                        );
                    })()}

                    {/* Legacy message field */}
                    {app.message && !app.additional_info && (
                        <Section title="Message">
                            <div className="py-4">
                                <p className="text-sm text-gray-700 leading-relaxed">{app.message}</p>
                            </div>
                        </Section>
                    )}

                    {/* Phase 18: Manager Internal Notes */}
                    <Section title="Internal Notes (Staff Only)">
                        <div className="py-3 space-y-2">
                            <div className="flex items-center gap-1.5 text-xs text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded-lg border border-amber-200">
                                <Lock className="h-3.5 w-3.5 flex-shrink-0" />
                                <span>Private notes — not visible to applicant</span>
                            </div>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                rows={3}
                                placeholder="Add internal review notes, credit check observations, background comments..."
                                className="w-full text-xs text-gray-700 bg-gray-50 border border-gray-200 rounded-xl p-2.5 focus:outline-none focus:border-primary-500 focus:bg-white resize-none"
                            />
                            <div className="flex justify-end">
                                <button
                                    onClick={handleSaveNotes}
                                    disabled={savingNotes}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-600 text-white text-xs font-semibold rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-sm"
                                >
                                    <Save className="h-3 w-3" />
                                    {savingNotes ? 'Saving...' : notesSaved ? 'Saved!' : 'Save Notes'}
                                </button>
                            </div>
                        </div>
                    </Section>

                    {/* Audit Info */}
                    {(app.submitted_ip || app.submitted_user_agent || app.submitted_at) && (
                        <Section title="Audit Information">
                            {app.submitted_ip && <InfoRow icon={Globe} label="Submitted from IP" value={app.submitted_ip} />}
                            {app.submitted_user_agent && <InfoRow icon={Monitor} label="Browser / Device" value={app.submitted_user_agent} />}
                            {app.submitted_at && <InfoRow icon={Clock} label="Submitted At" value={new Date(app.submitted_at).toLocaleString()} />}
                        </Section>
                    )}

                    {/* Phase 14: Review Workflow Actions */}
                    {!isReadOnly && app.status !== 'approved' && app.status !== 'rejected' && (
                        <div className="mt-6 mb-4 grid grid-cols-2 gap-3">
                            <button
                                onClick={() => onUpdateStatus && onUpdateStatus(app.id, 'Approve')}
                                className="w-full flex items-center justify-center py-2.5 bg-emerald-600 text-white text-sm font-bold rounded-xl hover:bg-emerald-700 transition-colors shadow-sm"
                            >
                                Approve
                            </button>
                            <button
                                onClick={() => onUpdateStatus && onUpdateStatus(app.id, 'Reject')}
                                className="w-full flex items-center justify-center py-2.5 bg-red-600 text-white text-sm font-bold rounded-xl hover:bg-red-700 transition-colors shadow-sm"
                            >
                                Reject
                            </button>
                            <button
                                onClick={() => onUpdateStatus && onUpdateStatus(app.id, 'Request Info')}
                                className="col-span-2 w-full flex items-center justify-center py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-bold rounded-xl hover:bg-gray-50 transition-colors shadow-sm"
                            >
                                <MessageSquare className="h-4 w-4 mr-2" /> Request Information
                            </button>
                        </div>
                    )}

                    {!isReadOnly && app.status === 'approved' && (
                        <div className="mt-6 mb-4">
                            <button
                                onClick={() => onUpdateStatus && onUpdateStatus(app.id, 'View Lease')}
                                className="w-full flex items-center justify-center py-2.5 bg-primary-600 text-white text-sm font-bold rounded-xl hover:bg-primary-700 transition-colors shadow-sm"
                            >
                                View Lease
                            </button>
                        </div>
                    )}

                    {/* Danger Zone */}
                    {!isReadOnly && (
                        <div className="mt-2 mb-6 pt-4 border-t border-gray-100">
                            <button
                                onClick={() => { onDelete(app.id); onClose(); }}
                                className="w-full flex items-center justify-center gap-2 py-2.5 text-red-600 text-sm font-bold rounded-xl hover:bg-red-50 transition-colors border border-red-200"
                            >
                                <AlertCircle className="h-4 w-4" /> Delete Application
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {previewDoc && (
                <DocumentPreview
                    document={previewDoc}
                    onClose={() => setPreviewDoc(null)}
                />
            )}
        </>
    )
}

export default ApplicationDetailDrawer
