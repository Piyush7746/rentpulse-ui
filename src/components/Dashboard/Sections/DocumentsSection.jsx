import React from 'react'
import DocumentsTable from '../Tables/DocumentsTable'
import { showSuccessMessage } from '../../../store/slices/uiSlice'
import { fetchDocuments } from '../../../store/slices/documentsSlice'

const DocumentsSection = ({
    documents,
    loading,
    selectedItems,
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onPreview,
    onDelete,
    userId,
    dispatch,
    isReadOnly
}) => (
    <DocumentsTable
        documents={documents}
        loading={loading}
        selectedItems={selectedItems}
        onSelectItem={onSelectItem}
        onSelectAll={onSelectAll}
        onBulkDelete={onBulkDelete}
        onPreview={onPreview}
        onDelete={onDelete}
        isReadOnly={isReadOnly}
        onRefresh={() => {
            dispatch(fetchDocuments(userId))
                .unwrap()
                .then(() => {
                    dispatch(showSuccessMessage('Documents refreshed'))
                })
        }}
    />
)

export default DocumentsSection
