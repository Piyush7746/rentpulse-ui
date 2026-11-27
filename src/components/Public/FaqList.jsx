import React from 'react';
import { ChevronDown } from 'lucide-react';

/** Accessible accordion built on <details>, so it works without JavaScript state. */
const FaqList = ({ items, title = 'Frequently asked questions' }) => (
    <section className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-12">{title}</h2>
            <div className="divide-y divide-gray-200 border-y border-gray-200">
                {items.map((item) => (
                    <details key={item.q} className="group py-5">
                        <summary className="flex justify-between items-center gap-4 cursor-pointer list-none font-semibold text-gray-900 [&::-webkit-details-marker]:hidden">
                            {item.q}
                            <ChevronDown className="h-5 w-5 shrink-0 text-gray-400 transition-transform group-open:rotate-180" aria-hidden="true" />
                        </summary>
                        <p className="mt-3 text-gray-600 leading-relaxed">{item.a}</p>
                    </details>
                ))}
            </div>
        </div>
    </section>
);

export default FaqList;
