import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LabelList } from 'recharts';
import { BarChart3, MapPin, Search, Info, ShieldCheck, Database, RefreshCw } from 'lucide-react';
import PublicHeader from '../components/Layout/PublicHeader';
import PublicFooter from '../components/Public/PublicFooter';
import CtaBand from '../components/Public/CtaBand';
import useRentReport, { BUCKET_LABELS, formatRent } from '../components/Public/useRentReport';

const ALL = 'all';

const StatTile = ({ label, value, hint }) => (
    <div className="p-6 rounded-2xl bg-white/10 border border-white/15 backdrop-blur">
        <p className="text-sm text-green-100/80">{label}</p>
        <p className="text-3xl font-bold text-white mt-1 tabular-nums">{value}</p>
        {hint && <p className="text-xs text-green-100/60 mt-1">{hint}</p>}
    </div>
);

const ChartTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 px-4 py-3 text-sm">
            <p className="font-semibold text-gray-900">{d.label}</p>
            <p className="text-gray-700">Average {formatRent(d.average)}</p>
            <p className="text-gray-500">Median {formatRent(d.median)} · {d.listings} rentals</p>
        </div>
    );
};

const RentReportPage = () => {
    const { report, loading, error } = useRentReport();
    const [place, setPlace] = useState(ALL);
    const [query, setQuery] = useState('');

    const cities = report?.cities || [];
    const buckets = report?.buckets || Object.keys(BUCKET_LABELS);
    const selected = place === ALL ? report?.national : cities.find((c) => `${c.city}|${c.province}` === place);

    const chartData = useMemo(
        () => buckets.filter((b) => selected?.byBedrooms?.[b]).map((b) => ({ bucket: b, label: BUCKET_LABELS[b], ...selected.byBedrooms[b] })),
        [buckets, selected],
    );

    const filteredCities = cities.filter((c) => `${c.city} ${c.province}`.toLowerCase().includes(query.trim().toLowerCase()));
    const updated = report?.generatedAt ? new Date(report.generatedAt).toLocaleDateString('en-CA', { month: 'long', year: 'numeric' }) : null;
    const hasData = cities.length > 0;

    return (
        <div className="min-h-screen bg-white">
            <PublicHeader />

            {/* Hero + headline numbers */}
            <section className="relative pt-36 pb-20 bg-primary-gradient overflow-hidden">
                <div className="absolute -top-32 right-0 w-[500px] h-[500px] bg-white/10 blur-3xl rounded-full" aria-hidden="true" />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <p className="inline-flex items-center gap-2 text-sm font-semibold text-green-100 bg-white/10 border border-white/15 px-3 py-1.5 rounded-full mb-6">
                        <BarChart3 className="h-4 w-4" aria-hidden="true" /> RentPulse Rent Report{updated ? ` · ${updated}` : ''}
                    </p>
                    <h1 className="text-4xl lg:text-6xl font-bold text-white leading-tight max-w-3xl mb-5">What rent really costs, city by city.</h1>
                    <p className="text-lg text-green-100 max-w-2xl mb-12">
                        Average asking rents by city and bedroom count, built from rentals managed on RentPulse. Free for renters and landlords, updated continuously.
                    </p>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {loading ? (
                            [0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-2xl bg-white/10 animate-pulse" />)
                        ) : (
                            <>
                                <StatTile label="1 bed · average" value={formatRent(report?.national?.byBedrooms?.['1']?.average)} hint="All cities" />
                                <StatTile label="2 bed · average" value={formatRent(report?.national?.byBedrooms?.['2']?.average)} hint="All cities" />
                                <StatTile label="Rentals analysed" value={(report?.totalListings ?? 0).toLocaleString('en-CA')} />
                                <StatTile label="Cities reported" value={cities.length} />
                            </>
                        )}
                    </div>
                </div>
            </section>

            {error && (
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                    <div role="alert" className="flex gap-3 p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900">
                        <Info className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                        The rent report couldn’t be loaded right now. Please try again in a few minutes.
                    </div>
                </div>
            )}

            {!loading && !error && !hasData && (
                <section className="py-20">
                    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <div className="h-16 w-16 rounded-2xl bg-primary-50 text-primary-700 flex items-center justify-center mx-auto mb-6">
                            <Database className="h-8 w-8" aria-hidden="true" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">The first figures are on their way</h2>
                        <p className="text-lg text-gray-600">
                            To protect landlords’ privacy, we only publish an average once it is based on at least {report?.thresholds?.minListings ?? 3} rentals
                            from {report?.thresholds?.minLandlords ?? 2} or more different landlords. As more rentals join RentPulse, cities will appear here automatically.
                        </p>
                    </div>
                </section>
            )}

            {hasData && (
                <>
                    {/* Chart */}
                    <section className="py-20">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                                <div>
                                    <h2 className="text-3xl font-bold text-gray-900">Average rent by bedrooms</h2>
                                    <p className="text-gray-600 mt-1">{place === ALL ? 'All reported cities' : `${selected?.city}, ${selected?.province}`}</p>
                                </div>
                                <label className="flex flex-col text-sm font-medium text-gray-700">
                                    Location
                                    <select
                                        value={place}
                                        onChange={(e) => setPlace(e.target.value)}
                                        className="mt-1.5 min-w-[240px] rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    >
                                        <option value={ALL}>All cities</option>
                                        {cities.map((c) => (
                                            <option key={`${c.city}|${c.province}`} value={`${c.city}|${c.province}`}>{c.city}{c.province ? `, ${c.province}` : ''}</option>
                                        ))}
                                    </select>
                                </label>
                            </div>
                            <div className="rounded-3xl border border-gray-100 bg-white p-4 sm:p-8 shadow-sm">
                                {chartData.length ? (
                                    <div className="h-80" role="img" aria-label={`Average rent by bedrooms: ${chartData.map((d) => `${d.label} ${formatRent(d.average)}`).join(', ')}`}>
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={chartData} margin={{ top: 28, right: 8, left: 8, bottom: 0 }}>
                                                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                                                <XAxis dataKey="label" interval={0} tickLine={false} axisLine={false} tick={{ fill: "#475569", fontSize: 12 }} />
                                                <YAxis tickLine={false} axisLine={false} width={64} tick={{ fill: '#94a3b8', fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`} />
                                                <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f0fdf4' }} />
                                                <Bar dataKey="average" fill="#1D6B3A" radius={[10, 10, 0, 0]} maxBarSize={72}>
                                                    <LabelList dataKey="average" position="top" formatter={formatRent} style={{ fill: '#0f172a', fontSize: 13, fontWeight: 600 }} />
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <p className="py-16 text-center text-gray-500">Not enough rentals in this location yet to show a breakdown.</p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Table */}
                    <section className="pb-24">
                        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                                <div>
                                    <h2 className="text-3xl font-bold text-gray-900">Rents by city</h2>
                                    <p className="text-gray-600 mt-1">Average monthly asking rent. “—” means not enough rentals to publish yet.</p>
                                </div>
                                <label className="relative">
                                    <span className="sr-only">Search cities</span>
                                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" aria-hidden="true" />
                                    <input
                                        type="search"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Search a city"
                                        className="pl-10 pr-4 py-2.5 w-full md:w-64 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                    />
                                </label>
                            </div>
                            <div className="overflow-x-auto rounded-3xl border border-gray-100 shadow-sm">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 text-gray-600">
                                        <tr>
                                            <th scope="col" className="text-left font-semibold px-6 py-4">City</th>
                                            {buckets.map((b) => <th key={b} scope="col" className="text-right font-semibold px-4 py-4 whitespace-nowrap">{BUCKET_LABELS[b]}</th>)}
                                            <th scope="col" className="text-right font-semibold px-6 py-4">Rentals</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {filteredCities.map((c) => (
                                            <tr key={`${c.city}|${c.province}`} className="hover:bg-green-50/40">
                                                <th scope="row" className="text-left px-6 py-4 font-semibold text-gray-900 whitespace-nowrap">
                                                    <button onClick={() => { setPlace(`${c.city}|${c.province}`); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="inline-flex items-center gap-1.5 hover:text-primary-700">
                                                        <MapPin className="h-4 w-4 text-primary-600" aria-hidden="true" />{c.city}{c.province ? `, ${c.province}` : ''}
                                                    </button>
                                                </th>
                                                {buckets.map((b) => (
                                                    <td key={b} className={`text-right px-4 py-4 tabular-nums ${c.byBedrooms[b] ? 'text-gray-900' : 'text-gray-300'}`}>
                                                        {c.byBedrooms[b] ? formatRent(c.byBedrooms[b].average) : '—'}
                                                    </td>
                                                ))}
                                                <td className="text-right px-6 py-4 text-gray-500 tabular-nums">{c.overall.listings}</td>
                                            </tr>
                                        ))}
                                        {!filteredCities.length && (
                                            <tr><td colSpan={buckets.length + 2} className="px-6 py-10 text-center text-gray-500">No reported city matches “{query}”.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>
                </>
            )}

            {/* Methodology */}
            <section className="py-24 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-gray-900 mb-10">How this report works</h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            { icon: Database, title: 'Where the numbers come from', text: 'Asking rents of rentals that landlords manage on RentPulse, grouped by city and number of bedrooms. Rooms rented individually are reported separately.' },
                            { icon: ShieldCheck, title: 'Privacy first', text: `A figure is only shown when it is based on at least ${report?.thresholds?.minListings ?? 3} rentals from ${report?.thresholds?.minLandlords ?? 2} or more landlords. No addresses or landlord details are ever published.` },
                            { icon: RefreshCw, title: 'Always current', text: 'The report is recalculated from live data several times a day. Obvious data-entry errors (under $200 or over $20,000 a month) are excluded.' },
                        ].map(({ icon: Icon, title, text }) => (
                            <div key={title} className="p-7 rounded-3xl bg-white border border-gray-100">
                                <Icon className="h-6 w-6 text-primary-700 mb-4" aria-hidden="true" />
                                <h3 className="font-bold text-gray-900 mb-2">{title}</h3>
                                <p className="text-gray-600 leading-relaxed text-sm">{text}</p>
                            </div>
                        ))}
                    </div>
                    <p className="text-sm text-gray-500 mt-8">Asking rents reflect what landlords on RentPulse charge or advertise, and may differ from official market surveys. Use the report as a guide, not an appraisal.</p>
                </div>
            </section>

            <CtaBand
                title="Help make the report better"
                text="Every rental managed on RentPulse makes these figures more accurate for everyone. Add yours for free."
                primary={{ label: 'List your property free', to: '/auth?mode=signup' }}
                secondary={{ label: 'Browse homes', to: '/properties' }}
            />
            <PublicFooter />
        </div>
    );
};

export default RentReportPage;
