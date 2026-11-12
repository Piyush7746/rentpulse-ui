import React from 'react';
import { Home, Building2, ArrowRight } from 'lucide-react';
import Modal from '../Common/Modal';

/**
 * PropertyTypeChooser — displayed before creating a new property.
 * Lets the user choose between a simple property (house, condo, etc.)
 * and a multi-unit apartment complex (which opens the Apartment Setup Wizard).
 */
const PropertyTypeChooser = ({ isOpen, onChooseSimple, onChooseMultiUnit, onCancel }) => {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onCancel}
            title="What type of property are you adding?"
            maxWidth="max-w-xl"
        >
            <div className="space-y-4 py-2">
                <p className="text-sm text-gray-500">
                    Choose the experience that matches your property type.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Simple Property Option */}
                    <button
                        type="button"
                        onClick={onChooseSimple}
                        className="group text-left p-5 rounded-2xl border-2 border-gray-200 hover:border-primary-400 hover:bg-primary-50/30 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary-500/30"
                    >
                        <div className="p-3 bg-gray-100 group-hover:bg-primary-100 rounded-xl w-fit mb-4 transition-colors">
                            <Home className="h-7 w-7 text-gray-500 group-hover:text-primary-600 transition-colors" />
                        </div>
                        <h3 className="font-bold text-base text-gray-900 mb-1">Simple Property</h3>
                        <p className="text-xs text-gray-500 leading-relaxed mb-3">
                            House, Condo, Duplex, Townhouse, or Studio. Single or a few units.
                        </p>
                        <span className="text-xs font-semibold text-primary-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                            Continue <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                    </button>

                    {/* Multi-Unit Complex Option */}
                    <button
                        type="button"
                        onClick={onChooseMultiUnit}
                        className="group text-left p-5 rounded-2xl border-2 border-gray-200 hover:border-emerald-400 hover:bg-emerald-50/30 transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    >
                        <div className="p-3 bg-gray-100 group-hover:bg-emerald-100 rounded-xl w-fit mb-4 transition-colors">
                            <Building2 className="h-7 w-7 text-gray-500 group-hover:text-emerald-600 transition-colors" />
                        </div>
                        <h3 className="font-bold text-base text-gray-900 mb-1">Apartment Complex</h3>
                        <p className="text-xs text-gray-500 leading-relaxed mb-3">
                            Multi-unit building with floors, wings, or multiple towers. Guided setup wizard.
                        </p>
                        <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 group-hover:gap-2 transition-all">
                            Launch Wizard <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default PropertyTypeChooser;
