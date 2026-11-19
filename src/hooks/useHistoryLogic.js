import { useState, useEffect } from 'react'
import { useAppDispatch } from '../state/AppStateProvider'
import { useAuth } from '../contexts/AuthContext'
import { useHistory, useProperties, useTenants } from './useDomainState'
import { fetchPropertyHistory, fetchTenantHistory } from '../state/history'

export const useHistoryLogic = () => {
    const { user } = useAuth()
    const dispatch = useAppDispatch()
    const history = useHistory()
    const properties = useProperties()
    const tenants = useTenants()

    const [activeTab, setActiveTab] = useState('property')
    const [selectedProperty, setSelectedProperty] = useState('')
    const [selectedTenant, setSelectedTenant] = useState('')
    const [activityFilter, setActivityFilter] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [dateRange, setDateRange] = useState('all')
    const [currentPage, setCurrentPage] = useState(1)
    const recordsPerPage = 50

    useEffect(() => {
        if (user?.id && !history.loading) {
            const isPropertyTab = activeTab === 'property'
            const isLoaded = isPropertyTab ? history.propertyHistoryLoaded : history.tenantHistoryLoaded

            if (!isLoaded) {
                if (isPropertyTab) {
                    dispatch(fetchPropertyHistory({ userId: user.id, propertyId: selectedProperty || null }))
                } else {
                    dispatch(fetchTenantHistory({ userId: user.id, tenantId: selectedTenant || null }))
                }
            }
        }
    }, [
        user?.id, activeTab, selectedProperty, selectedTenant,
        history.propertyHistoryLoaded, history.tenantHistoryLoaded,
        history.loading, dispatch
    ])

    useEffect(() => {
        setCurrentPage(1)
    }, [searchTerm, activityFilter, dateRange, selectedProperty, selectedTenant, activeTab])

    const handleRefresh = () => {
        if (!user?.id) return
        const action = activeTab === 'property'
            ? fetchPropertyHistory({ userId: user.id, propertyId: selectedProperty || null })
            : fetchTenantHistory({ userId: user.id, tenantId: selectedTenant || null })

        dispatch(action).unwrap().then(() => {
            const tabName = activeTab.charAt(0).toUpperCase() + activeTab.slice(1)
            dispatch({
                type: 'ui/showSuccessMessage',
                payload: `${tabName} history refreshed`
            })
        })
    }

    const filterData = (data) => {
        return data.filter(item => {
            const matchesSearch = searchTerm === '' ||
                item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.description.toLowerCase().includes(searchTerm.toLowerCase())

            const matchesActivity = activityFilter === '' || item.activity_type === activityFilter

            const matchesDateRange = dateRange === 'all' || (() => {
                const itemDate = new Date(item.created_at)
                const now = new Date()
                switch (dateRange) {
                    case '7days':
                        return itemDate >= new Date(now.setDate(now.getDate() - 7))
                    case '30days':
                        return itemDate >= new Date(now.setDate(now.getDate() - 30))
                    case '90days':
                        return itemDate >= new Date(now.setDate(now.getDate() - 90))
                    default:
                        return true
                }
            })()
            return matchesSearch && matchesActivity && matchesDateRange
        })
    }

    const currentData = activeTab === 'property' ? history.propertyHistory : history.tenantHistory
    const filteredData = filterData(currentData)
    const totalPages = Math.ceil(filteredData.length / recordsPerPage)
    const indexOfLastRecord = currentPage * recordsPerPage
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage
    const currentRecords = filteredData.slice(indexOfFirstRecord, indexOfLastRecord)
    const activityTypes = [...new Set(currentData.map(item => item.activity_type))]

    return {
        user, history, properties, tenants, activeTab, setActiveTab,
        selectedProperty, setSelectedProperty, selectedTenant, setSelectedTenant,
        activityFilter, setActivityFilter, searchTerm, setSearchTerm,
        dateRange, setDateRange, currentPage, setCurrentPage, currentRecords,
        totalPages, filteredData, currentData, indexOfFirstRecord, indexOfLastRecord,
        activityTypes, handleRefresh
    }
}
