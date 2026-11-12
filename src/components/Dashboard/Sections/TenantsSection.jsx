import React from 'react'
import TenantsTable from '../Tables/TenantsTable'
import { showSuccessMessage } from '../../../store/slices/uiSlice'
import { fetchTenants } from '../../../store/slices/tenantsSlice'

const TenantsSection = ({
    tenants,
    loading,
    selectedItems,
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onEdit,
    onDelete,
    onAdd,
    userId,
    dispatch,
    isReadOnly
}) => (
    <TenantsTable
        tenants={tenants}
        loading={loading}
        selectedItems={selectedItems}
        onSelectItem={onSelectItem}
        onSelectAll={onSelectAll}
        onBulkDelete={onBulkDelete}
        onEdit={onEdit}
        onDelete={onDelete}
        onAdd={onAdd}
        isReadOnly={isReadOnly}
        onRefresh={() => {
            dispatch(fetchTenants({ userId }))
                .unwrap()
                .then(() => dispatch(showSuccessMessage('Tenants refreshed')))
        }}
    />
)

export default TenantsSection
