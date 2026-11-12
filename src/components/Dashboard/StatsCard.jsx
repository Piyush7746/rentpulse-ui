import React from 'react'
import Card from '../Common/Card'
import CountUp from '../Common/Animations/CountUp'
import SpotlightCard from '../Common/Animations/SpotlightCard'

const StatsCard = ({
  title,
  value,
  icon: Icon,
  color = 'blue',
  subtitle,
  variant = 'default',
  loading = false
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-emerald-50 text-emerald-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    orange: 'bg-amber-50 text-amber-600',
    red: 'bg-rose-50 text-rose-600',
    purple: 'bg-violet-50 text-violet-600'
  }

  const gradientClasses = {
    blue: 'bg-primary-gradient',
    green: 'bg-primary-gradient',
    emerald: 'bg-primary-gradient',
    orange: 'bg-primary-gradient',
    red: 'bg-primary-gradient',
    purple: 'bg-primary-gradient'
  }

  const shadowClasses = {
    blue: 'shadow-green-900/20',
    green: 'shadow-green-900/20',
    emerald: 'shadow-emerald-900/20',
    orange: 'shadow-orange-900/20',
    red: 'shadow-rose-900/20',
    purple: 'shadow-purple-900/20'
  }

  // Parse prefix ($) or suffix (%) from string value if needed for CountUp
  const renderFormattedValue = (val) => {
    if (typeof val === 'number') {
      return <CountUp to={val} />
    }
    const valStr = String(val || '')
    const isCurrency = valStr.startsWith('$')
    const isPercent = valStr.endsWith('%')
    const rawNumber = parseFloat(valStr.replace(/[^0-9.-]+/g, ''))

    if (!isNaN(rawNumber)) {
      return (
        <CountUp
          to={rawNumber}
          prefix={isCurrency ? '$' : ''}
          suffix={isPercent ? '%' : ''}
        />
      )
    }
    return val
  }

  if (variant === 'gradient') {
    return (
      <SpotlightCard
        spotlightColor="rgba(255, 255, 255, 0.25)"
        borderSpotlightColor="rgba(255, 255, 255, 0.5)"
      >
        <Card className={`p-4 sm:p-6 hover:-translate-y-1 transition-all duration-300 
          ${gradientClasses[color]} border-none shadow-lg ${shadowClasses[color]} group cursor-pointer h-full`}>
          <div className="flex items-center">
            <div className="p-3 rounded-xl bg-white/20 backdrop-blur-sm text-white shadow-sm group-hover:scale-110 transition-all duration-300">
              <Icon className="h-6 w-6" />
            </div>
            <div className="ml-4 min-w-0 flex-1">
              <p className="text-sm font-medium text-white/80 truncate">{title}</p>
              {loading ? (
                <div className="mt-2 space-y-2">
                  <div className="h-8 bg-white/30 rounded w-24 animate-pulse" />
                  {subtitle && <div className="h-4 bg-white/20 rounded w-16 animate-pulse" />}
                </div>
              ) : (
                <>
                  <h3 className="text-2xl font-bold text-white truncate mt-1">
                    {renderFormattedValue(value)}
                  </h3>
                  {subtitle && <p className="text-sm text-white/70 mt-1 truncate">{subtitle}</p>}
                </>
              )}
            </div>
          </div>
        </Card>
      </SpotlightCard>
    )
  }

  return (
    <SpotlightCard
      spotlightColor="rgba(16, 185, 129, 0.08)"
      borderSpotlightColor="rgba(16, 185, 129, 0.3)"
    >
      <Card
        variant="premium"
        className="p-4 sm:p-6 transition-all duration-300 group cursor-pointer relative overflow-hidden h-full"
      >
        <div className="flex items-center relative z-10">
          <div className={`p-3 rounded-xl bg-primary-gradient text-white shadow-sm group-hover:scale-110 transition-all duration-300 shadow-green-900/20`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="ml-4 min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-500 truncate">{title}</p>
            {loading ? (
              <div className="mt-2 space-y-2">
                <div className="h-8 bg-gray-200 rounded w-24 animate-pulse" />
                {subtitle && <div className="h-4 bg-gray-100 rounded w-16 animate-pulse" />}
              </div>
            ) : (
              <>
                <h3 className="text-2xl font-bold text-slate-900 truncate mt-1">
                  {renderFormattedValue(value)}
                </h3>
                {subtitle && <p className="text-sm text-slate-400 mt-1 truncate">{subtitle}</p>}
              </>
            )}
          </div>
        </div>
      </Card>
    </SpotlightCard>
  )
}

export default StatsCard