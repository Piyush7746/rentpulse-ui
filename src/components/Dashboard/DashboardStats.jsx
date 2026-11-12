import React from 'react';
import { Home, DollarSign, Users, CreditCard, Wrench, Activity, Clock } from 'lucide-react';
import StatsCard from './StatsCard';

const DashboardStats = ({ stats, loading }) => {
    return (
        <div className="relative z-20 -mt-24 max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 
            gap-4 sm:gap-6 mb-12 animate-slide-up">
            <StatsCard
                title="Total Properties"
                value={stats.totalProperties}
                loading={loading}
                icon={Home}
                color="blue"
                variant="gradient"
            />
            <StatsCard
                title="Total Revenue"
                value={`$${stats.totalRevenue.toLocaleString()}`}
                loading={loading}
                icon={DollarSign}
                color="emerald"
                variant="gradient"
            />
            <StatsCard
                title="Monthly Rent"
                value={`$${stats.monthlyRent.toLocaleString()}`}
                loading={loading}
                icon={DollarSign}
                color="purple"
                subtitle="Active Leases"
            />
            <StatsCard
                title="Active Tenants"
                value={stats.activeTenants}
                loading={loading}
                icon={Users}
                color="orange"
            />
            <StatsCard
                title="Occupancy Rate"
                value={`${stats.occupancyRate}%`}
                loading={loading}
                icon={Activity}
                color="green"
            />
            <StatsCard
                title="Pending Payments"
                value={stats.pendingPayments}
                loading={loading}
                icon={CreditCard}
                color="red"
            />
            <StatsCard
                title="Expiring Leases"
                value={stats.expiringLeases}
                loading={loading}
                icon={Clock}
                color="orange"
                subtitle="Next 30 Days"
            />
            <StatsCard
                title="Open Maintenance"
                value={stats.openMaintenance}
                loading={loading}
                icon={Wrench}
                color="blue"
            />
        </div>
    );
};

export default DashboardStats;
