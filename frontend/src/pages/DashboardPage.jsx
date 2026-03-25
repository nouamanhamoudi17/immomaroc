// DashboardPage.jsx
import { useAuth } from '../context/AuthContext'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { propertyApi, visitApi, rentApi } from '../services/api'
import { Building2, Heart, Calendar, MessageCircle, Plus, ArrowRight, Clock } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function DashboardPage() {
  const { t } = useTranslation()
  const { user, canPublish } = useAuth()

  const { data: myProps } = useQuery({
    queryKey: ['my-properties'],
    queryFn: () => propertyApi.myListings({ per_page: 5 }).then(r => r.data),
    enabled: canPublish,
  })

  const { data: myVisits } = useQuery({
    queryKey: ['my-visits'],
    queryFn: () => visitApi.myVisits().then(r => r.data),
  })

  const { data: myRents } = useQuery({
    queryKey: ['my-rent-requests'],
    queryFn: () => rentApi.myRequests().then(r => r.data),
  })

  const stats = [
    { label: t('dashboard.myListings'), value: myProps?.total || 0, icon: Building2, color: 'bg-primary-50 text-primary-600', to: '/my-properties', show: canPublish },
    { label: t('dashboard.myVisits'), value: myVisits?.total || 0, icon: Calendar, color: 'bg-blue-50 text-blue-600', to: '/visits', show: true },
    { label: t('dashboard.myRents'), value: myRents?.total || 0, icon: Clock, color: 'bg-amber-50 text-amber-600', to: '/visits', show: true },
    { label: t('dashboard.messages'), value: 0, icon: MessageCircle, color: 'bg-purple-50 text-purple-600', to: '/messages', show: true },
  ].filter(s => s.show)

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      <div className="page-container py-8">
        {/* Welcome */}
        <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-3xl p-8 text-white mb-8">
          <div className="flex items-center gap-4">
            <img
              src={user?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || '')}&background=fff&color=1B7A3E&size=64`}
              alt={user?.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-white/30"
            />
            <div>
              <h1 className="text-2xl font-bold">{t('dashboard.welcome', { name: user?.name?.split(' ')[0] })} 👋</h1>
              <p className="text-white/80 capitalize">
                {t('dashboard.roleCity', { 
                  role: t(`auth.${user?.role}`), 
                  city: user?.city || t('common.country') 
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map(({ label, value, icon: Icon, color, to }) => (
            <Link key={label} to={to} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-card-hover transition-shadow">
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
                <Icon size={20} />
              </div>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-sm text-gray-500 mt-1">{label}</p>
            </Link>
          ))}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {canPublish && (
            <Link to="/properties/create" className="card p-6 flex items-center gap-4 hover:shadow-card-hover transition-shadow group">
              <div className="w-12 h-12 rounded-2xl bg-primary-500 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus size={22} />
              </div>
              <div>
                <p className="font-semibold text-gray-900">{t('dashboard.publishProperty')}</p>
                <p className="text-sm text-gray-500">{t('dashboard.newListing')}</p>
              </div>
              <ArrowRight size={18} className="ml-auto text-gray-400 group-hover:text-primary-500 transition-colors" />
            </Link>
          )}
          <Link to="/favorites" className="card p-6 flex items-center gap-4 hover:shadow-card-hover transition-shadow group">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Heart size={22} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">{t('dashboard.myFavorites')}</p>
              <p className="text-sm text-gray-500">{t('dashboard.savedProperties')}</p>
            </div>
            <ArrowRight size={18} className="ml-auto text-gray-400 group-hover:text-primary-500 transition-colors" />
          </Link>
          <Link to="/messages" className="card p-6 flex items-center gap-4 hover:shadow-card-hover transition-shadow group">
            <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <MessageCircle size={22} />
            </div>
            <div>
              <p className="font-semibold text-gray-900">{t('dashboard.messages')}</p>
              <p className="text-sm text-gray-500">{t('dashboard.conversations')}</p>
            </div>
            <ArrowRight size={18} className="ml-auto text-gray-400 group-hover:text-primary-500 transition-colors" />
          </Link>
        </div>

        {/* Recent properties */}
        {canPublish && myProps?.data?.length > 0 && (
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900">{t('dashboard.recentListings')}</h3>
              <Link to="/my-properties" className="text-sm text-primary-500 hover:underline">{t('dashboard.viewAll')}</Link>
            </div>
            <div className="space-y-3">
              {myProps.data.slice(0, 4).map(p => (
                <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <img src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=80&q=70'} alt="" className="w-14 h-10 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{p.title}</p>
                    <p className="text-xs text-gray-500">{p.city} · {new Intl.NumberFormat('fr-MA').format(p.price)} MAD</p>
                  </div>
                  <span className={`badge text-xs ${p.status === 'approved' ? 'badge-approved' : p.status === 'pending' ? 'badge-pending' : 'badge-rejected'}`}>{t(`common.${p.status}`)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardPage