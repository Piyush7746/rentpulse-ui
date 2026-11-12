import React, { useState, useRef, useEffect } from 'react';
import { MapPin, ChevronDown, MonitorStop } from 'lucide-react';
import { CITIES } from '../../constants/cities';

const CitySearch = ({ value, onChange, placeholder = "Location (e.g. Toronto)", className = "" }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState(value || '');
    const [filteredCities, setFilteredCities] = useState([]);
    const wrapperRef = useRef(null);

    useEffect(() => {
        setSearchTerm(value || '');
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleInputChange = (e) => {
        const term = e.target.value;
        setSearchTerm(term);
        onChange(term); // Propagate upward even if not selected from list

        if (term.trim().length > 0) {
            const filtered = CITIES.filter(city =>
                city.toLowerCase().includes(term.toLowerCase())
            );
            setFilteredCities(filtered);
            setIsOpen(true);
        } else {
            setIsOpen(false);
        }
    };

    const handleSelectCity = (city) => {
        setSearchTerm(city);
        onChange(city);
        setIsOpen(false);
    };

    const handleFocus = () => {
        if (searchTerm.trim().length > 0) {
            const filtered = CITIES.filter(city =>
                city.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredCities(filtered);
            setIsOpen(true);
        } else {
            // Show top cities or all if empty? Let's show first 10 for now if empty
            setFilteredCities(CITIES);
            setIsOpen(true);
        }
    };

    return (
        <div className={`relative ${className}`} ref={wrapperRef}>
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <MapPin className="h-5 w-5 text-primary-500" />
            </div>
            <input
                type="text"
                placeholder={placeholder}
                value={searchTerm}
                onChange={handleInputChange}
                onFocus={handleFocus}
                className="w-full pl-12 pr-12 py-4 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-primary-500 transition-all font-medium"
            />

            {isOpen && filteredCities.length > 0 && (
                <div className="absolute z-[100] w-full mt-2 bg-white rounded-xl shadow-lg max-h-60 overflow-y-auto border border-gray-100">
                    {filteredCities.map((city, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => handleSelectCity(city)}
                            className="w-full text-left px-4 py-3 hover:bg-gray-50 focus:bg-gray-50 focus:outline-none transition-colors text-gray-700 flex items-center gap-2"
                        >
                            <MapPin className="h-4 w-4 text-gray-400" />
                            {city}
                        </button>
                    ))}
                </div>
            )}
            {isOpen && filteredCities.length === 0 && (
                <div className="absolute z-50 w-full mt-2 bg-white rounded-xl shadow-lg p-4 text-center text-gray-500 border border-gray-100">
                    No cities found
                </div>
            )}
        </div>
    );
};

export default CitySearch;
