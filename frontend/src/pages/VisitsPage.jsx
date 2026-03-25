import { useQuery } from '@tanstack/react-query'
import { visitApi, rentApi } from '../services/api'
import { Calendar, Clock, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function VisitsPage() {
  const { t } = useTranslation()

  const { data: visitsData, isLoading: vLoad } = useQuery({
    queryKey: ['my-visits'],
    queryFn: () => visitApi.myVisits().then(r => r.data),
  })
  const { data: rentsData, isLoading: rLoad } = useQuery({
    queryKey: ['my-rents'],
    queryFn: () => rentApi.myRequests().then(r => r.data),
  })

  const visits = visitsData?.data || []
  const rents = rentsData?.data || []

  const statusBadge = (s) => {
    const classes = {
      pending: 'badge-pending',
      approved: 'badge-approved',
      rejected: 'badge-rejected',
      completed: 'bg-blue-100 text-blue-700',
      active: 'bg-purple-100 text-purple-700',
      ended: 'bg-gray-100 text-gray-600',
    }
    return <span className={`badge ${classes[s] || 'bg-gray-100 text-gray-600'}`}>{t(`visits.status.${s}`)}</span>
  }

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      <div className="page-container py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">{t('visits.title')}</h1>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Visits */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar size={20} className="text-primary-500" /> {t('visits.visitsTitle')} ({visits.length})
            </h2>
            {vLoad ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-primary-500" />
              </div>
            ) : visits.length === 0 ? (
              <div className="card p-8 text-center text-gray-400 text-sm">{t('visits.visitsEmpty')}</div>
            ) : (
              <div className="space-y-3">
                {visits.map(v => (
                  <div key={v.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-4">
                    <img
                      src={v.property?.images?.[0]?.url || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=80&q=70'}
                      alt=""
                      className="w-14 h-12 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <Link
                        to={`/properties/${v.property_id}`}
                        className="font-medium text-gray-900 text-sm hover:text-primary-500 truncate block"
                      >
                        {v.property?.title}
                      </Link>
                      <p className="text-xs text-gray-500">{new Date(v.requested_date).toLocaleString()}</p>
                    </div>
                    {statusBadge(v.status)}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Rents */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Clock size={20} className="text-accent-500" /> {t('visits.rentsTitle')} ({rents.length})
            </h2>
            {rLoad ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-primary-500" />
              </div>
            ) : rents.length === 0 ? (
              <div className="card p-8 text-center text-gray-400 text-sm">{t('visits.rentsEmpty')}</div>
            ) : (
              <div className="space-y-3">
                {rents.map(r => (
                  <div key={r.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-4">
                    <img
                      src={r.property?.images?.[0]?.url || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=80&q=70'}
                      alt=""
                      className="w-14 h-12 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                      <Link
                        to={`/properties/${r.property_id}`}
                        className="font-medium text-gray-900 text-sm hover:text-primary-500 truncate block"
                      >
                        {r.property?.title}
                      </Link>
                      <p className="text-xs text-gray-500">
                        {t('visits.from')}: {new Date(r.desired_start_date).toLocaleDateString()}
                      </p>
                    </div>
                    {statusBadge(r.status)}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
