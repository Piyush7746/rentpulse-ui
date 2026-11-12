import React from 'react'
import DashboardHeader from '../DashboardHeader'
import DashboardStats from '../DashboardStats'
import RecentActivity from '../RecentActivity'

const DashboardOverview = ({
    stats,
    loading,
    properties,
    onEdit,
    onDelete,
    onAdd,
    onViewAll,
    onRefresh,
    user,
    landlordProfile,
    isReadOnly
}) => (
    <>
        <DashboardHeader user={user} landlordProfile={landlordProfile} />
        <DashboardStats stats={stats} loading={loading} />
        <RecentActivity
            properties={properties}
            isReadOnly={isReadOnly}
            onEdit={onEdit}
            onDelete={onDelete}
            onAdd={onAdd}
            onViewAll={onViewAll}
            onRefresh={onRefresh}
        />
    </>
)

export default DashboardOverview
