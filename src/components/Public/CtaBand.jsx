import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/** Closing call-to-action band used on the public pages. */
const CtaBand = ({ title, text, primary, secondary }) => {
    const navigate = useNavigate();
    return (
        <section className="px-4 sm:px-6 lg:px-8 pb-24 bg-white">
            <div className="relative max-w-7xl mx-auto overflow-hidden rounded-[2rem] bg-primary-gradient px-8 py-16 md:px-16 text-center">
                <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" aria-hidden="true" />
                <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-primary-400/20 blur-3xl" aria-hidden="true" />
                <h2 className="relative text-3xl md:text-4xl font-bold text-white mb-4">{title}</h2>
                <p className="relative text-lg text-green-100 max-w-2xl mx-auto mb-10">{text}</p>
                <div className="relative flex flex-wrap justify-center gap-4">
                    <button
                        onClick={() => navigate(primary.to)}
                        className="px-8 py-4 bg-white text-primary-900 font-bold rounded-xl hover:bg-green-50 transition-all active:scale-95 flex items-center gap-2"
                    >
                        {primary.label} <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </button>
                    {secondary && (
                        <button
                            onClick={() => navigate(secondary.to)}
                            className="px-8 py-4 border border-white/40 text-white font-semibold rounded-xl hover:bg-white/10 transition-all"
                        >
                            {secondary.label}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
};

export default CtaBand;
