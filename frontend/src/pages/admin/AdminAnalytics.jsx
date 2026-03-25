import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { adminApi } from '../../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts'
import { Loader2 } from 'lucide-react'

const MONTHS_KEYS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']

export function AdminAnalytics() {
  const { t } = useTranslation()
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['admin', 'analytics'],
    queryFn: () => adminApi.analytics().then(r => r.data),
  })

  if (isLoading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="animate-spin text-primary-500" />
    </div>
  )

  const topCities    = analytics?.top_cities    || []
  const propertyTypes = analytics?.property_types || []

  const monthlyData = MONTHS_KEYS.map((key, i) => {
    const sale = analytics?.property_trends?.find(p => p.month === i + 1 && p.listing_type === 'sale')
    const rent = analytics?.property_trends?.find(p => p.month === i + 1 && p.listing_type === 'rent')
    const user = analytics?.user_trends?.find(u => u.month === i + 1)
    return {
      month: t(`months.${key}`),
      ventes: sale?.count || 0,
      locations: rent?.count || 0,
      inscrits: user?.count || 0,
    }
  })

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">{t('admin.analytics')}</h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Listings per month */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">{t('admin.listingsPerMonth')}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }} />
              <Legend />
              <Bar dataKey="ventes"    fill="#1B7A3E" radius={[4,4,0,0]} name={t('admin.sales')} />
              <Bar dataKey="locations" fill="#1565C0" radius={[4,4,0,0]} name={t('admin.rentals')} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Registrations per month */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">{t('admin.registrationsPerMonth')}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }} />
              <Line type="monotone" dataKey="inscrits" stroke="#F4A826" strokeWidth={2.5} dot={{ r: 4 }} name={t('admin.registrations')} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top 10 cities */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">{t('admin.top10Cities')}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topCities.slice(0,10)} layout="vertical" margin={{ left: 10, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="city" tick={{ fontSize: 11 }} width={80} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }} />
              <Bar dataKey="count" fill="#1B7A3E" radius={[0,4,4,0]} name={t('admin.listings')} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Property types */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-4">{t('admin.propertyTypes')}</h3>
          <div className="space-y-3">
            {propertyTypes.slice(0,8).map((item) => {
              const max = propertyTypes[0]?.count || 1
              const pct = Math.round((item.count / max) * 100)
              return (
                <div key={item.property_type}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 capitalize">
                      {t(`property.types.${item.property_type}`, item.property_type)}
                    </span>
                    <span className="font-semibold text-gray-900">{item.count}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}

export default AdminAnalytics
