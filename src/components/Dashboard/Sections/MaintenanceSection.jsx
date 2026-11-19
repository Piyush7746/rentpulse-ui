import React from 'react'
import MaintenanceTable from '../Tables/MaintenanceTable'
import { showSuccessMessage } from '../../../state/ui'
import { fetchMaintenanceRequests } from '../../../state/maintenance'

const MaintenanceSection = ({
    maintenanceRequests,
    loading,
    selectedItems,
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onEdit,
    onDelete,
    onUpdateStatus,
    userId,
    dispatch,
    isReadOnly
}) => (
    <MaintenanceTable
        maintenanceRequests={maintenanceRequests}
        loading={loading}
        selectedItems={selectedItems}
        onSelectItem={onSelectItem}
        onSelectAll={onSelectAll}
        onBulkDelete={onBulkDelete}
        onEdit={onEdit}
        onDelete={onDelete}
        onUpdateStatus={onUpdateStatus}
        isReadOnly={isReadOnly}
        onRefresh={() => {
            dispatch(fetchMaintenanceRequests(userId))
                .unwrap()
                .then(() => {
                    dispatch(showSuccessMessage('Maintenance requests refreshed'))
                })
        }}
    />
)

export default MaintenanceSection
