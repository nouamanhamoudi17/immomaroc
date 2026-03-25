import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { adminApi } from '../../services/api'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  CheckCircle, XCircle, Trash2, Eye, Star, Search,
  Loader2, Building2, MapPin, ChevronLeft, ChevronRight
} from 'lucide-react'

const STATUS_OPTIONS = ['pending','approved','rejected','sold','rented']

export default function AdminProperties() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({ status: 'pending', search: '', listing_type: '' })
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['admin','properties', filters, page],
    queryFn: () => adminApi.properties({ ...filters, page, per_page: 15 }).then(r => r.data),
  })

  const properties = data?.data  || []
  const total      = data?.total || 0
  const lastPage   = data?.last_page || 1

  const mutOpts = (msg) => ({
    onSuccess: () => {
      toast.success(msg)
      qc.invalidateQueries(['admin','properties'])
      qc.invalidateQueries(['admin','stats'])
    },
    onError: () => toast.error(t('common.error')),
  })

  const approveMut = useMutation({ mutationFn: (id) => adminApi.approveProperty(id),               ...mutOpts(t('admin.propertyApproved')) })
  const rejectMut  = useMutation({ mutationFn: ({ id, reason }) => adminApi.rejectProperty(id, { reason }), ...mutOpts(t('admin.propertyRejected')) })
  const featureMut = useMutation({ mutationFn: (id) => adminApi.toggleFeatured(id),                ...mutOpts(t('admin.featuredUpdated')) })

  const handleReject = () => {
    if (!rejectModal) return
    rejectMut.mutate({ id: rejectModal, reason: rejectReason })
    setRejectModal(null)
    setRejectReason('')
  }

  const statusBadge = (status) => {
    const map = {
      pending:  'badge-pending',
      approved: 'badge-approved',
      rejected: 'badge-rejected',
      sold:     'bg-blue-100 text-blue-700',
      rented:   'bg-purple-100 text-purple-700',
    }
    return (
      <span className={`badge ${map[status] || 'bg-gray-100 text-gray-600'}`}>
        {t(`common.${status}`, status)}
      </span>
    )
  }

  const TABLE_HEADERS = [
    t('admin.colProperty'), t('admin.colOwner'), t('admin.colPrice'),
    t('admin.colCity'), t('admin.colType'), t('admin.colStatus'), t('admin.colActions'),
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">{t('admin.properties')}</h2>
        <span className="badge bg-gray-100 text-gray-700 text-sm">{total} total</span>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder={t('admin.searchPlaceholder')} value={filters.search}
              onChange={e => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1) }}
              className="input-field pl-9 py-2.5 text-sm" />
          </div>
          <select value={filters.status}
            onChange={e => { setFilters(f => ({ ...f, status: e.target.value })); setPage(1) }}
            className="input-field py-2.5 text-sm appearance-none w-auto">
            <option value="">{t('admin.allStatuses')}</option>
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{t(`common.${s}`, s)}</option>
            ))}
          </select>
          <select value={filters.listing_type}
            onChange={e => { setFilters(f => ({ ...f, listing_type: e.target.value })); setPage(1) }}
            className="input-field py-2.5 text-sm appearance-none w-auto">
            <option value="">{t('admin.saleAndRent')}</option>
            <option value="sale">{t('admin.sale')}</option>
            <option value="rent">{t('admin.rental')}</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={28} className="animate-spin text-primary-500" />
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <Building2 size={40} className="mx-auto mb-3 text-gray-300" />
            <p>{t('admin.noProperties')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {TABLE_HEADERS.map(h => (
                    <th key={h} className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {properties.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=80&q=70'}
                          alt={p.title}
                          className="w-12 h-10 rounded-lg object-cover flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate max-w-xs">{p.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className={`badge text-xs ${p.listing_type === 'sale' ? 'badge-sale' : 'badge-rent'}`}>
                              {p.listing_type === 'sale' ? t('property.forSale') : t('property.forRent')}
                            </span>
                            {p.is_featured && <Star size={11} className="text-accent-500" fill="currentColor" />}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-700">{p.user?.name}</p>
                      <p className="text-xs text-gray-400">{t(`roles.${p.user?.role}`, p.user?.role)}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm font-semibold text-primary-600">
                        {new Intl.NumberFormat('fr-MA').format(p.price)} MAD
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <MapPin size={12} className="text-gray-400" /> {p.city}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-xs text-gray-600">
                        {t(`property.types.${p.property_type}`, p.property_type)}
                      </span>
                    </td>
                    <td className="py-3 px-4">{statusBadge(p.status)}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <Link to={`/properties/${p.id}`} target="_blank"
                          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
                          title={t('property.viewDetails')}>
                          <Eye size={15} />
                        </Link>
                        {p.status === 'pending' && (
                          <>
                            <button onClick={() => approveMut.mutate(p.id)} disabled={approveMut.isPending}
                              className="p-1.5 rounded-lg hover:bg-green-100 text-green-600 transition-colors"
                              title={t('admin.approve')}>
                              <CheckCircle size={15} />
                            </button>
                            <button onClick={() => setRejectModal(p.id)}
                              className="p-1.5 rounded-lg hover:bg-red-100 text-red-500 transition-colors"
                              title={t('admin.reject')}>
                              <XCircle size={15} />
                            </button>
                          </>
                        )}
                        {p.status === 'approved' && (
                          <button onClick={() => featureMut.mutate(p.id)}
                            className={`p-1.5 rounded-lg transition-colors ${p.is_featured ? 'bg-amber-100 text-amber-600' : 'hover:bg-amber-100 text-gray-400 hover:text-amber-600'}`}
                            title={p.is_featured ? t('admin.removeFeatured') : t('admin.addFeatured')}>
                            <Star size={15} fill={p.is_featured ? 'currentColor' : 'none'} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {lastPage > 1 && (
          <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              {t('admin.pageOf', { page, last: lastPage })}
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => p - 1)} disabled={page === 1}
                className="p-2 rounded-lg border border-gray-200 hover:border-primary-400 disabled:opacity-40 transition-all">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setPage(p => p + 1)} disabled={page === lastPage}
                className="p-2 rounded-lg border border-gray-200 hover:border-primary-400 disabled:opacity-40 transition-all">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Reject modal */}
      {rejectModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="text-lg font-bold text-gray-900 mb-3">{t('admin.rejectReason')}</h3>
            <textarea value={rejectReason} onChange={e => setRejectReason(e.target.value)} rows={4}
              placeholder={t('admin.rejectPlaceholder')}
              className="input-field resize-none mb-4" />
            <div className="flex gap-3 justify-end">
              <button onClick={() => setRejectModal(null)} className="btn-outline px-5 py-2.5 text-sm">
                {t('common.cancel')}
              </button>
              <button onClick={handleReject} disabled={rejectMut.isPending}
                className="bg-red-500 hover:bg-red-600 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition-colors">
                {rejectMut.isPending ? <Loader2 size={16} className="animate-spin mx-auto" /> : t('admin.reject')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
