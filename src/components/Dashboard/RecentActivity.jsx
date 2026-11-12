import React from 'react';
import { Home, Plus, RefreshCw } from 'lucide-react';
import Card from '../Common/Card';
import Button from '../Common/Button';
import PropertyCard from '../Properties/PropertyCard';
import Tooltip from '../Common/Tooltip';
import AnimatedList from '../Common/Animations/AnimatedList';

const RecentActivity = ({ properties, onEdit, onDelete, onAdd, onViewAll, onRefresh, isReadOnly }) => {
    return (
        <Card className="p-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">Recent Properties</h2>
                <div className="flex space-x-2">
                    <Button variant="ghost" size="sm" onClick={onRefresh} title="Refresh">
                        <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={onViewAll}>
                        View All
                    </Button>
                </div>
            </div>

            {
                properties.length === 0 ? (
                    <div className="text-center py-12 bg-slate-50 rounded-xl border-2 
                        border-dashed border-slate-200">
                        <div className="bg-white p-4 rounded-full shadow-sm inline-block mb-4">
                            <Home className="h-8 w-8 text-slate-400" />
                        </div>
                        <h3 className="text-lg font-medium text-slate-900 mb-1">No properties yet</h3>
                        <p className="text-slate-500 mb-6">Get started by adding your first property.</p>
                        <Tooltip
                            text={isReadOnly ? "Subscription ended. Upgrade to add properties." : ""}
                            disabled={!isReadOnly}
                            position="bottom"
                        >
                            <Button
                                onClick={() => !isReadOnly && onAdd()}
                                className={isReadOnly ? 'opacity-50 cursor-not-allowed' : ''}
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Property
                            </Button>
                        </Tooltip>
                    </div>
                ) : (
                    <AnimatedList className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {properties.slice(0, 3).map((property) => (
                            <PropertyCard
                                key={property.id}
                                property={property}
                                onEdit={onEdit}
                                onDelete={onDelete}
                                isReadOnly={isReadOnly}
                            />
                        ))}
                    </AnimatedList>
                )
            }
        </Card >
    );
};

export default RecentActivity;
