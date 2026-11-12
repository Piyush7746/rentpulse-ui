import React, { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import SuggestionModal from './SuggestionModal';
import ShinyText from '../Common/Animations/ShinyText';

const DashboardHeader = ({ user, landlordProfile }) => {
    const [showSuggestion, setShowSuggestion] = useState(false);
    const landlordName = landlordProfile?.name || user?.user_metadata?.name || user?.user_metadata?.full_name || user?.email || 'Landlord';

    return (
        <div className="relative overflow-hidden bg-dark-900 text-white pb-32 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 mb-8">
            <div className="absolute inset-0 bg-primary-gradient opacity-10 blur-3xl -z-0 transform scale-150"></div>
            <div className="max-w-7xl mx-auto pt-8 sm:pt-12 relative z-10">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
                    <div className="space-y-4 animate-fade-in">
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight flex items-center gap-2 flex-wrap">
                            Welcome, <ShinyText text={landlordName} className="text-primary-400 font-extrabold" /> 👋
                        </h2>
                        <p className="text-gray-400 text-lg max-w-xl">
                            Here's an overview of your property management business.
                        </p>
                    </div>
                    <div>
                        <button
                            onClick={() => setShowSuggestion(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-lg text-sm font-medium transition-colors border border-white/10"
                        >
                            <Lightbulb className="h-4 w-4 text-yellow-300" />
                            <span>Suggestion Box</span>
                        </button>
                    </div>
                </div>
            </div>

            <SuggestionModal
                isOpen={showSuggestion}
                onClose={() => setShowSuggestion(false)}
            />
        </div>
    );
};

export default DashboardHeader;
