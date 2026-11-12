import React, { useState, useEffect, useRef } from 'react'
import { X, Mail, Upload, AlertCircle, CheckCircle2, Send, FileSpreadsheet, Loader2 } from 'lucide-react'
import { fetchWithAuth } from '../../backend/apiUtils'
import { API_URL } from '../../config/api'
import Button from '../Common/Button'
import Select from '../Common/Select'
import { unitsService } from '../../backend/services/units'

const InviteModal = ({ isOpen, onClose, properties, onInviteSent }) => {
    const [propertyId, setPropertyId] = useState('')
    const [unitId, setUnitId] = useState('')
    const [units, setUnits] = useState([])
    const [loadingUnits, setLoadingUnits] = useState(false)
    const [rawEmails, setRawEmails] = useState('')
    const [parsedEmails, setParsedEmails] = useState([])
    const [sending, setSending] = useState(false)
    const [error, setError] = useState(null)
    const [results, setResults] = useState(null)
    const fileInputRef = useRef(null)

    const handleFileChange = (e) => {
        const file = e.target.files[0]
        if (!file) return

        const reader = new FileReader()
        reader.onload = (event) => {
            const text = event.target.result
            // Extract anything that matches email format
            const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
            const matches = text.match(emailRegex) || []
            
            // Deduplicate and filter out empty values
            const uniqueEmails = Array.from(new Set(matches.map(email => email.trim().toLowerCase())))
            
            if (uniqueEmails.length === 0) {
                setError('No valid email addresses found in the uploaded file.')
            } else {
                setParsedEmails(uniqueEmails)
                setError(null)
            }
        }
        reader.onerror = () => {
            setError('Failed to read the file. Please try pasting the emails manually.')
        }
        reader.readAsText(file)
    }

    const triggerFileInput = () => {
        fileInputRef.current?.click()
    }

    useEffect(() => {
        if (!propertyId || propertyId === 'general') {
            setUnits([])
            setUnitId('')
            return
        }

        let isMounted = true
        setLoadingUnits(true)
        unitsService.getUnitsForProperty(propertyId)
            .then(data => {
                if (isMounted) {
                    setUnits(data || [])
                    setUnitId('')
                }
            })
            .catch(err => {
                console.error('Failed to load units for property:', err)
                if (isMounted) {
                    setUnits([])
                    setUnitId('')
                }
            })
            .finally(() => {
                if (isMounted) setLoadingUnits(false)
            })

        return () => {
            isMounted = false
        }
    }, [propertyId])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError(null)
        setSending(true)

        // Get emails from textarea if no file was uploaded, otherwise use parsed file emails
        let finalEmails = parsedEmails
        if (finalEmails.length === 0) {
            const typedEmails = rawEmails
                .split(/[\s,;\n]+/)
                .map(email => email.trim().toLowerCase())
                .filter(email => /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(email))
            
            finalEmails = Array.from(new Set(typedEmails))
        }

        if (finalEmails.length === 0) {
            setError('Please provide at least one valid email address.')
            setSending(false)
            return
        }

        try {
            const response = await fetchWithAuth(`${API_URL}/applications/invite`, {
                method: 'POST',
                body: JSON.stringify({
                    emails: finalEmails,
                    propertyId: propertyId === 'general' || !propertyId ? null : propertyId,
                    unitId: unitId || null
                })
            })

            const data = await response.json()
            if (!response.ok) throw new Error(data.error || 'Failed to send invites')

            setResults(data.results || [])
            if (onInviteSent) onInviteSent()
        } catch (err) {
            setError(err.message || 'An error occurred while sending invites.')
        } finally {
            setSending(false)
        }
    }

    const resetModal = () => {
        setRawEmails('')
        setParsedEmails([])
        setError(null)
        setResults(null)
        setPropertyId('')
        setUnitId('')
        setUnits([])
        if (fileInputRef.current) fileInputRef.current.value = ''
    }

    const handleClose = () => {
        resetModal()
        onClose()
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={handleClose}></div>

            {/* Modal Body */}
            <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden transform transition-all z-10">
                {/* Header */}
                <div className="bg-primary-gradient px-6 py-4 flex items-center justify-between text-white">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Mail className="h-5 w-5" />
                        Invite Applicants
                    </h2>
                    <button onClick={handleClose} type="button" className="p-1 hover:bg-white/20 rounded-lg transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {results ? (
                    /* Results View */
                    <div className="p-6 space-y-6">
                        <div className="text-center">
                            <div className="h-12 w-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-200">
                                <CheckCircle2 className="h-6 w-6" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900">Invitations Sent!</h3>
                            <p className="text-sm text-gray-500 mt-1">
                                Successfully processed {results.length} invitations.
                            </p>
                        </div>

                        <div className="max-h-60 overflow-y-auto border border-gray-100 rounded-xl divide-y divide-gray-50">
                            {results.map((res, index) => (
                                <div key={index} className="px-4 py-2.5 flex justify-between items-center text-sm">
                                    <span className="font-medium text-gray-700">{res.email}</span>
                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-semibold ${
                                        res.resent 
                                            ? 'bg-blue-50 text-blue-700' 
                                            : 'bg-green-50 text-green-700'
                                    }`}>
                                        {res.resent ? 'Resent Invite' : 'Invited'}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-end pt-2">
                            <Button onClick={handleClose} variant="primary" className="w-full sm:w-auto">
                                Done
                            </Button>
                        </div>
                    </div>
                ) : (
                    /* Form View */
                    <form onSubmit={handleSubmit} className="p-6 space-y-4">
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex items-start text-sm">
                                <AlertCircle className="h-4 w-4 mr-2.5 mt-0.5 flex-shrink-0" />
                                <p>{error}</p>
                            </div>
                        )}

                        <Select
                            label="Target Property"
                            value={propertyId}
                            onChange={(e) => setPropertyId(e.target.value)}
                            options={[
                                { value: 'general', label: 'General Application (No Property)' },
                                ...properties.map(p => ({ value: p.id, label: p.title }))
                            ]}
                        />

                        {loadingUnits && (
                            <div className="flex items-center gap-2 text-xs text-gray-500 py-1 px-1">
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary-600" />
                                <span>Loading units for this property...</span>
                            </div>
                        )}

                        {!loadingUnits && units.length > 0 && (
                            <Select
                                label="Target Unit (Optional)"
                                value={unitId}
                                onChange={(e) => setUnitId(e.target.value)}
                                options={[
                                    { value: '', label: 'Entire Property / Any Unit' },
                                    ...units.map(u => ({
                                        value: u.id,
                                        label: `Unit ${u.unit_number}${u.rent_amount ? ` ($${u.rent_amount}/mo)` : ''}${u.status ? ` - ${u.status}` : ''}`
                                    }))
                                ]}
                            />
                        )}

                        {parsedEmails.length > 0 ? (
                            /* File Uploaded list indicator */
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                        <FileSpreadsheet className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-blue-900 text-sm">File Loaded Successfully</p>
                                        <p className="text-xs text-blue-600 font-medium">Found {parsedEmails.length} email addresses</p>
                                    </div>
                                </div>
                                <button 
                                    type="button" 
                                    onClick={() => {
                                        setParsedEmails([])
                                        if (fileInputRef.current) fileInputRef.current.value = ''
                                    }}
                                    className="text-xs font-bold text-red-600 hover:text-red-800"
                                >
                                    Clear File
                                </button>
                            </div>
                        ) : (
                            /* Manual Input / Upload trigger */
                            <div className="space-y-3">
                                <div className="flex justify-between items-center">
                                    <label className="text-sm font-semibold text-gray-700">Recipient Emails</label>
                                    <button 
                                        type="button" 
                                        onClick={triggerFileInput}
                                        className="inline-flex items-center text-xs font-bold text-primary-600 hover:text-primary-800"
                                    >
                                        <Upload className="h-3 w-3 mr-1" />
                                        Upload CSV/Excel
                                    </button>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        onChange={handleFileChange} 
                                        accept=".csv,.txt,.xlsx,.xls"
                                        className="hidden" 
                                    />
                                </div>
                                <textarea
                                    rows={4}
                                    placeholder="Enter email addresses separated by commas, spaces, or new lines..."
                                    value={rawEmails}
                                    onChange={(e) => setRawEmails(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all outline-none resize-none text-sm placeholder:text-gray-400"
                                />
                            </div>
                        )}

                        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                            <Button variant="secondary" onClick={handleClose} type="button" disabled={sending}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={sending} className="min-w-32">
                                {sending ? (
                                    <span className="flex items-center">
                                        <Loader2 className="animate-spin h-4 w-4 mr-2" />
                                        Sending...
                                    </span>
                                ) : (
                                    <span className="flex items-center">
                                        Send Invites
                                        <Send className="h-4 w-4 ml-2" />
                                    </span>
                                )}
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}

export default InviteModal
