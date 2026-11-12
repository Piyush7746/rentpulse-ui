import React from 'react'
import PropertiesTable from '../Tables/PropertiesTable'
import { showSuccessMessage } from '../../../store/slices/uiSlice'
import { fetchProperties, updateProperty } from '../../../store/slices/propertiesSlice'

const PropertiesSection = ({
    properties,
    loading,
    selectedItems,
    onSelectItem,
    onSelectAll,
    onBulkDelete,
    onEdit,
    onDelete,
    onAdd,
    onViewMultiUnit,
    userId,
    dispatch,
    isReadOnly
}) => (
    <PropertiesTable
        properties={properties}
        loading={loading}
        selectedItems={selectedItems}
        onSelectItem={onSelectItem}
        onSelectAll={onSelectAll}
        onBulkDelete={onBulkDelete}
        onEdit={onEdit}
        onDelete={onDelete}
        onAdd={onAdd}
        onViewMultiUnit={onViewMultiUnit}
        isReadOnly={isReadOnly}
        onTogglePublic={(property) => {
            const updatedProperty = { ...property, is_public: !property.is_public };
            dispatch(updateProperty({
                id: property.id,
                propertyData: updatedProperty,
                userId
            })).unwrap()
                .then(() => dispatch(showSuccessMessage(`Property ${updatedProperty.is_public ? 'listed publicly' : 'hidden from public'}`)));
        }}
        onBulkTogglePublic={(ids, status) => {
            const promises = ids.map(id => {
                const property = properties.find(p => p.id === id);
                return dispatch(updateProperty({
                    id,
                    propertyData: { ...property, is_public: status },
                    userId
                })).unwrap();
            });

            Promise.all(promises)
                .then(() => {
                    dispatch(showSuccessMessage(`Selected properties ${status ? 'listed publicly' : 'hidden from public'}`));
                    onSelectAll([]); // Clear selection
                });
        }}
        onToggleAvailability={(property) => {
            const updatedProperty = { ...property, is_available: !property.is_available };
            dispatch(updateProperty({
                id: property.id,
                propertyData: updatedProperty,
                userId
            })).unwrap()
                .then(() => dispatch(showSuccessMessage(`Property marked as ${updatedProperty.is_available ? 'available' : 'unavailable'}`)));
        }}
        onBulkToggleAvailability={(ids, status) => {
            const promises = ids.map(id => {
                const property = properties.find(p => p.id === id);
                return dispatch(updateProperty({
                    id,
                    propertyData: { ...property, is_available: status },
                    userId
                })).unwrap();
            });

            Promise.all(promises)
                .then(() => {
                    dispatch(showSuccessMessage(`Selected properties marked as ${status ? 'available' : 'unavailable'}`));
                    onSelectAll([]); // Clear selection
                });
        }}
        onRefresh={() => {
            dispatch(fetchProperties({ userId }))
                .unwrap()
                .then(() => dispatch(showSuccessMessage('Properties refreshed')))
        }}
    />
)

export default PropertiesSection
