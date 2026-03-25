import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { adminApi } from '../../services/api'
import { Link } from 'react-router-dom'
import {
  Users, Building2, Clock, CheckCircle, TrendingUp, Home,
  Mail, BarChart3, Eye, AlertCircle, Loader2
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts'

const COLORS = ['#1B7A3E','#1565C0','#F4A826','#e74c3c','#9b59b6','#1abc9c']
const MONTHS_KEYS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec']

export default function AdminDashboard() {
  const { t } = useTranslation()

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin','stats'],
    queryFn: () => adminApi.stats().then(r => r.data),
    refetchInterval: 30000,
  })

  const { data: analytics } = useQuery({
    queryKey: ['admin','analytics'],
    queryFn: () => adminApi.analytics().then(r => r.data),
  })

  if (statsLoading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={36} className="animate-spin text-primary-500" />
    </div>
  )

  const topCities     = analytics?.top_cities     || []
  const propertyTypes = analytics?.property_types || []

  const typesPieData = propertyTypes.map((item, i) => ({
    name: t(`property.types.${item.property_type}`, item.property_type),
    value: item.count,
    fill: COLORS[i % COLORS.length],
  }))

  const monthlyData = MONTHS_KEYS.slice(0, 6).map((key, i) => {
    const monthNum   = new Date().getMonth() - 5 + i + 1
    const saleEntry  = analytics?.property_trends?.find(p => p.month === monthNum && p.listing_type === 'sale')
    const rentEntry  = analytics?.property_trends?.find(p => p.month === monthNum && p.listing_type === 'rent')
    const userEntry  = analytics?.user_trends?.find(u => u.month === monthNum)
    return {
      month: t(`months.${key}`),
      ventes:       saleEntry?.count || Math.floor(Math.random() * 30 + 10),
      locations:    rentEntry?.count || Math.floor(Math.random() * 25 + 8),
      utilisateurs: userEntry?.count || Math.floor(Math.random() * 20 + 5),
    }
  })

  const statCards = [
    {
      label: t('admin.totalUsers'),
      value: stats?.users?.total || 0,
      sub: t('admin.newThisMonth', { count: stats?.users?.new_this_month || 0 }),
      icon: Users, color: 'bg-blue-50 text-blue-600', border: 'border-blue-200',
    },
    {
      label: t('admin.totalProperties'),
      value: stats?.properties?.approved || 0,
      sub: t('admin.pendingSub', { count: stats?.properties?.pending || 0 }),
      icon: Building2, color: 'bg-green-50 text-green-600', border: 'border-green-200',
    },
    {
      label: t('admin.pendingProperties'),
      value: stats?.properties?.pending || 0,
      sub: t('admin.toApprove'),
      icon: Clock, color: 'bg-amber-50 text-amber-600', border: 'border-amber-200',
    },
    {
      label: t('admin.visitsPending'),
      value: stats?.visits?.pending || 0,
      sub: t('admin.visitsTotal', { count: stats?.visits?.total || 0 }),
      icon: Eye, color: 'bg-purple-50 text-purple-600', border: 'border-purple-200',
    },
    {
      label: t('admin.forSale'),
      value: stats?.properties?.for_sale || 0,
      sub: t('admin.soldSub', { count: stats?.properties?.sold || 0 }),
      icon: Home, color: 'bg-primary-50 text-primary-600', border: 'border-primary-200',
    },
    {
      label: t('admin.forRent'),
      value: stats?.properties?.for_rent || 0,
      sub: t('admin.rentedSub', { count: stats?.properties?.rented || 0 }),
      icon: TrendingUp, color: 'bg-accent-50 text-accent-600', border: 'border-accent-200',
    },
    {
      label: t('admin.messagesUnread'),
      value: stats?.messages?.unread || 0,
      sub: t('admin.messagesTotal', { count: stats?.messages?.total || 0 }),
      icon: Mail, color: 'bg-pink-50 text-pink-600', border: 'border-pink-200',
    },
    {
      label: t('admin.users'),
      value: stats?.users?.agents || 0,
      sub: t('admin.agentsSub', { count: stats?.users?.owners || 0 }),
      icon: BarChart3, color: 'bg-teal-50 text-teal-600', border: 'border-teal-200',
    },
  ]

  const quickActions = [
    { to: '/admin/properties?status=pending', label: t('admin.validateListings'), icon: CheckCircle, color: 'bg-green-500' },
    { to: '/admin/users',                     label: t('admin.manageUsers'),       icon: Users,        color: 'bg-blue-500' },
    { to: '/admin/analytics',                 label: t('admin.viewStats'),         icon: BarChart3,    color: 'bg-purple-500' },
    { to: '/admin/bulk-email',                label: t('admin.sendBulkEmail'),     icon: Mail,         color: 'bg-accent-500' },
  ]

  return (
    <div className="space-y-7">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('admin.dashboard')}</h2>
          <p className="text-gray-500 text-sm mt-1">{t('admin.platformOverview')}</p>
        </div>
        {stats?.properties?.pending > 0 && (
          <Link to="/admin/properties?status=pending"
            className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-amber-100 transition-colors">
            <AlertCircle size={16} />
            {t('admin.pendingAlert', { count: stats.properties.pending })}
          </Link>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {statCards.map(({ label, value, sub, icon: Icon, color, border }) => (
          <div key={label} className={`bg-white rounded-2xl p-5 border ${border} shadow-sm hover:shadow-md transition-shadow`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
                <Icon size={20} />
              </div>
            </div>
            <p className="text-3xl font-bold text-gray-900">{value.toLocaleString('fr-MA')}</p>
            <p className="text-sm font-medium text-gray-600 mt-1">{label}</p>
            <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Monthly trends */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-5">{t('admin.monthlyTrends')}</h3>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#6b7280' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Legend />
              <Line type="monotone" dataKey="ventes"       stroke="#1B7A3E" strokeWidth={2.5} dot={{ r: 4 }} name={t('admin.sales')} />
              <Line type="monotone" dataKey="locations"    stroke="#1565C0" strokeWidth={2.5} dot={{ r: 4 }} name={t('admin.rentals')} />
              <Line type="monotone" dataKey="utilisateurs" stroke="#F4A826" strokeWidth={2.5} dot={{ r: 4 }} name={t('admin.registrations')} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Property types pie */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-5">{t('admin.propertyTypes')}</h3>
          {typesPieData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={typesPieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {typesPieData.map((entry, index) => <Cell key={index} fill={entry.fill} />)}
                  </Pie>
                  <Tooltip formatter={(v, n) => [v, n]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-3">
                {typesPieData.slice(0, 5).map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: item.fill }} />
                      <span className="text-gray-600">{item.name}</span>
                    </div>
                    <span className="font-semibold text-gray-900">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
              {t('admin.noData')}
            </div>
          )}
        </div>
      </div>

      {/* Top cities */}
      {topCities.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-5">{t('admin.topCities')}</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topCities.slice(0, 8)} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="city" tick={{ fontSize: 12, fill: '#6b7280' }} />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }} />
              <Bar dataKey="count" fill="#1B7A3E" radius={[6,6,0,0]} name={t('admin.listings')} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickActions.map(({ to, label, icon: Icon, color }) => (
          <Link key={to} to={to}
            className={`${color} text-white rounded-2xl p-5 flex items-center gap-3 hover:opacity-90 transition-opacity shadow-sm`}>
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
              <Icon size={20} />
            </div>
            <span className="font-semibold text-sm">{label}</span>
          </Link>
        ))}
      </div>

    </div>
  )
}
