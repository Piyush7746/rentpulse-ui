import React from 'react';
import { Home } from 'lucide-react';

const PropertyPlaceholder = ({ className = "h-full w-full" }) => {
    return (
        <div className={`bg-gray-100 flex items-center justify-center ${className}`}>
            <Home className="text-gray-300 h-1/3 w-1/3" strokeWidth={1.5} />
        </div>
    );
};

export default PropertyPlaceholder;
