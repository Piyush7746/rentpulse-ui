import React, { useState, useEffect, useMemo } from 'react'
import { useAppDispatch } from '../../state/AppStateProvider'
import { useAuth } from '../../contexts/AuthContext'
import { useExpenses, useProperties } from '../../hooks/useDomainState'
import { fetchExpenses, createExpense, updateExpense, deleteExpense } from '../../state/expenses'
import {
    showSuccessMessage,
    showErrorMessage,
    showConfirmMessage,
    hideMessageModal,
    setMessageModalLoading
} from '../../state/ui'
import { Plus, Search, DollarSign, Calendar, Trash2, FileText, RefreshCw, Edit, ExternalLink, Paperclip } from 'lucide-react'
import Modal from '../Common/Modal'
import Input from '../Common/Input'
import Select from '../Common/Select'
import Button from '../Common/Button'

const ExpensesView = () => {
    const { user } = useAuth()
    const dispatch = useAppDispatch()

    const expenses = useExpenses()
    const { loading } = expenses
    const properties = useProperties()

    const [showModal, setShowModal] = useState(false)
    const [editingExpense, setEditingExpense] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterYear, setFilterYear] = useState('all')
    const [filterProperty, setFilterProperty] = useState('all')
    const [formData, setFormData] = useState({
        property_id: '',
        category: 'maintenance',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        description: '',
        file: null
    })

    useEffect(() => {
        if (user?.id) {
            dispatch(fetchExpenses(user.id))
        }
    }, [user?.id, dispatch])

    const handleRefresh = () => {
        if (user?.id) {
            dispatch(fetchExpenses(user.id))
        }
    }

    const handleCloseModal = () => {
        setShowModal(false)
        setEditingExpense(null)
        setFormData({
            property_id: '',
            category: 'maintenance',
            amount: '',
            date: new Date().toISOString().split('T')[0],
            description: '',
            file: null
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (formData.file) {
            const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
            if (!validTypes.includes(formData.file.type)) {
                dispatch(showErrorMessage('Invalid file type. Only JPG, PNG, WEBP, and PDF files are allowed.'))
                return
            }
            if (formData.file.size > 5 * 1024 * 1024) { // 5MB limit
                dispatch(showErrorMessage('File is too large. Maximum size is 5MB.'))
                return
            }
        }

        try {
            const payload = {
                ...formData,
                property_id: (formData.property_id === 'general' || !formData.property_id) ? null : formData.property_id
            }

            if (editingExpense) {
                await dispatch(updateExpense({
                    id: editingExpense.id,
                    expenseData: payload
                })).unwrap()
                dispatch(showSuccessMessage('Expense updated successfully!'))
            } else {
                await dispatch(createExpense({
                    expenseData: payload,
                    userId: user.id
                })).unwrap()
                dispatch(showSuccessMessage('Expense added successfully!'))
            }
            handleCloseModal()
        } catch (error) {
            console.error('Failed to save expense:', error)
            dispatch(showErrorMessage(`Failed to ${editingExpense ? 'update' : 'create'} expense. Please try again.`))
        }
    }

    const handleEdit = (expense) => {
        setEditingExpense(expense)
        setFormData({
            property_id: expense.property_id || 'general',
            category: expense.category,
            amount: expense.amount.toString(),
            date: expense.date.split('T')[0],
            description: expense.description,
            file: null // we don't load the existing file object, just let them upload a new one if they want to replace it
        })
        setShowModal(true)
    }

    const handleDelete = (id) => {
        dispatch(showConfirmMessage({
            message: 'Are you sure you want to delete this expense? This action cannot be undone.',
            onConfirm: async () => {
                try {
                    dispatch(setMessageModalLoading(true))
                    await dispatch(deleteExpense(id)).unwrap()
                    dispatch(hideMessageModal())
                    dispatch(showSuccessMessage('Expense deleted successfully!'))
                } catch (error) {
                    dispatch(hideMessageModal())
                    dispatch(showErrorMessage('Failed to delete expense. Please try again.'))
                } finally {
                    dispatch(setMessageModalLoading(false))
                }
            }
        }))
    }

    const availableYears = useMemo(() => {
        if (!expenses?.items) return []
        const years = new Set(expenses.items.map(e => new Date(e.date).getFullYear()))
        return Array.from(years).sort((a, b) => b - a)
    }, [expenses?.items])

    const filteredExpenses = (expenses?.items || []).filter(expense => {
        const matchesSearch = expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                              expense.property?.title.toLowerCase().includes(searchTerm.toLowerCase())
        
        const matchesProperty = filterProperty === 'all' || 
                                (filterProperty === 'general' && !expense.property_id) ||
                                expense.property_id === filterProperty
                                
        const matchesYear = filterYear === 'all' || 
                            new Date(expense.date).getFullYear().toString() === filterYear

        return matchesSearch && matchesProperty && matchesYear
    }).sort((a, b) => new Date(b.date) - new Date(a.date))

    const totalExpenses = filteredExpenses.reduce((sum, expense) => sum + Number(expense.amount), 0)

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Expenses</h2>
                    <p className="text-gray-500">Track property maintenance and operating costs</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleRefresh}
                        className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700 transition-colors disabled:opacity-50"
                        title="Refresh Expenses"
                        disabled={loading}
                    >
                        <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                    <Button onClick={() => {
                        setEditingExpense(null)
                        setShowModal(true)
                    }}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Expense
                    </Button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="p-4 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto flex-wrap">
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search expenses..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        
                        <select
                            value={filterProperty}
                            onChange={(e) => setFilterProperty(e.target.value)}
                            className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        >
                            <option value="all">All Properties</option>
                            <option value="general">General (No Property)</option>
                            {properties.items.map(p => (
                                <option key={p.id} value={p.id}>{p.title}</option>
                            ))}
                        </select>
                        
                        <select
                            value={filterYear}
                            onChange={(e) => setFilterYear(e.target.value)}
                            className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                        >
                            <option value="all">All Years</option>
                            {availableYears.map(year => (
                                <option key={year} value={year.toString()}>{year}</option>
                            ))}
                        </select>
                    </div>
                    <div className="text-lg font-semibold text-gray-900">
                        Total: <span className="text-red-600">-${totalExpenses.toFixed(2)}</span>
                    </div>
                </div>

                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Property</th>
                                <th className="px-6 py-3">Category</th>
                                <th className="px-6 py-3">Description</th>
                                <th className="px-6 py-3">Receipt</th>
                                <th className="px-6 py-3 text-right">Amount</th>
                                <th className="px-6 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {filteredExpenses.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                        No expenses found. Add one to get started.
                                    </td>
                                </tr>
                            ) : (
                                filteredExpenses.map((expense) => (
                                    <tr key={expense.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 text-gray-900">
                                            {new Date(expense.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-gray-900 font-medium">
                                            {expense.property?.title || 'General'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                                                {expense.category}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 max-w-xs truncate">
                                            {expense.description}
                                        </td>
                                        <td className="px-6 py-4">
                                            {expense.receipt_url ? (
                                                <a href={expense.receipt_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors">
                                                    <Paperclip className="h-3 w-3 mr-1" />
                                                    View
                                                </a>
                                            ) : (
                                                <span className="text-xs text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right font-medium text-red-600">
                                            -${Number(expense.amount).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center space-x-2">
                                                <button
                                                    onClick={() => handleEdit(expense)}
                                                    className="text-gray-400 hover:text-primary-600 transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(expense.id)}
                                                    className="text-gray-400 hover:text-red-600 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-gray-200">
                    {filteredExpenses.length === 0 ? (
                        <div className="px-6 py-8 text-center text-gray-500">
                            No expenses found. Add one to get started.
                        </div>
                    ) : (
                        filteredExpenses.map((expense) => (
                            <div key={expense.id} className="p-4 space-y-3">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-xl bg-gray-50 flex items-center justify-center border border-gray-100">
                                            <FileText className="h-5 w-5 text-gray-400" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-900">{expense.property?.title || 'General'}</p>
                                            <p className="text-xs text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <p className="text-lg font-bold text-red-600">-${Number(expense.amount).toFixed(2)}</p>
                                </div>

                                <div className="flex flex-col gap-1">
                                    <p className="text-sm text-gray-700 font-medium">Description</p>
                                    <p className="text-sm text-gray-500 italic">"{expense.description}"</p>
                                </div>

                                <div className="flex items-center justify-between pt-2">
                                    <div className="flex items-center gap-2">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-primary-50 text-primary-700 border border-primary-100">
                                            {expense.category}
                                        </span>
                                        {expense.receipt_url && (
                                            <a href={expense.receipt_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center px-2 py-0.5 text-[10px] font-medium bg-blue-50 text-blue-700 rounded-full hover:bg-blue-100">
                                                <Paperclip className="h-3 w-3 mr-1" />
                                                Receipt
                                            </a>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => handleEdit(expense)}
                                            className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-primary-600"
                                        >
                                            <Edit className="h-4 w-4" />
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(expense.id)}
                                            className="flex items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-700"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <Modal
                isOpen={showModal}
                onClose={handleCloseModal}
                title={editingExpense ? 'Edit Expense' : 'Add New Expense'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Select
                        label="Property"
                        value={formData.property_id}
                        onChange={(e) => setFormData({ ...formData, property_id: e.target.value })}
                        options={[
                            { value: 'general', label: 'General Expense (No Property)' },
                            ...properties.items.map(p => ({ value: p.id, label: p.title }))
                        ]}
                    />

                    <div className="grid grid-cols-2 gap-4">
                        <Select
                            label="Category"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            options={[
                                { value: 'maintenance', label: 'Maintenance' },
                                { value: 'utilities', label: 'Utilities' },
                                { value: 'insurance', label: 'Insurance' },
                                { value: 'taxes', label: 'Taxes' },
                                { value: 'management', label: 'Management' },
                                { value: 'marketing', label: 'Marketing' },
                                { value: 'legal', label: 'Legal' },
                                { value: 'other', label: 'Other' }
                            ]}
                            required
                        />
                        <Input
                            label="Amount"
                            type="number"
                            step="0.01"
                            min="0"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                            required
                            icon={DollarSign}
                        />
                    </div>

                    <Input
                        label="Date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        required
                        icon={Calendar}
                    />

                    <Input
                        label="Description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        required
                        placeholder="e.g. HVAC Repair"
                        icon={FileText}
                    />

                    <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Receipt Image / PDF</label>
                        <p className="text-xs text-gray-500 mb-1">Supported formats: JPG, PNG, WEBP, PDF (Max: 5MB)</p>
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,application/pdf"
                            onChange={(e) => setFormData({ ...formData, file: e.target.files[0] })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        {editingExpense?.receipt_url && (
                            <p className="text-xs text-gray-500 mt-1 flex items-center">
                                Currently attached:
                                <a href={editingExpense.receipt_url} target="_blank" rel="noreferrer" className="ml-1 text-blue-600 hover:underline inline-flex items-center">
                                    <ExternalLink className="h-3 w-3 mr-1" /> View File
                                </a>
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end space-x-3 pt-4">
                        <Button variant="secondary" onClick={handleCloseModal} type="button">
                            Cancel
                        </Button>
                        <Button type="submit">
                            {editingExpense ? 'Update Expense' : 'Save Expense'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

export default ExpensesView
