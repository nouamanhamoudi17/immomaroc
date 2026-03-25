import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { adminApi } from '../../services/api'
import toast from 'react-hot-toast'
import { Search, Loader2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'

const ROLES = ['client','agent','owner','admin']

export default function AdminUsers() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({ role: '', status: '', search: '' })

  const { data, isLoading } = useQuery({
    queryKey: ['admin','users', filters, page],
    queryFn: () => adminApi.users({ ...filters, page, per_page: 20 }).then(r => r.data),
  })

  const users    = data?.data     || []
  const total    = data?.total    || 0
  const lastPage = data?.last_page || 1

  const updateMut = useMutation({
    mutationFn: ({ id, data }) => adminApi.updateUser(id, data),
    onSuccess: () => { toast.success(t('admin.userUpdated')); qc.invalidateQueries(['admin','users']) },
  })

  const deleteMut = useMutation({
    mutationFn: (id) => adminApi.deleteUser(id),
    onSuccess: () => { toast.success(t('admin.userDeleted')); qc.invalidateQueries(['admin','users']) },
    onError: (e) => toast.error(e.response?.data?.message || t('common.error')),
  })

  const roleBadge = (role) => {
    const map = {
      admin:  'bg-red-100 text-red-700',
      agent:  'bg-blue-100 text-blue-700',
      owner:  'bg-green-100 text-green-700',
      client: 'bg-gray-100 text-gray-700',
    }
    return (
      <span className={`badge ${map[role] || 'bg-gray-100 text-gray-600'}`}>
        {t(`roles.${role}`, role)}
      </span>
    )
  }

  const TABLE_HEADERS = [
    t('admin.colUser'), t('admin.colRole'), t('admin.colStatus'),
    t('admin.colListings'), t('admin.colJoinedAt'), t('admin.colActions'),
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">{t('admin.users')}</h2>
        <span className="badge bg-gray-100 text-gray-700 text-sm">{total} total</span>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder={t('admin.searchUsers')} value={filters.search}
            onChange={e => { setFilters(f => ({ ...f, search: e.target.value })); setPage(1) }}
            className="input-field pl-9 py-2.5 text-sm" />
        </div>
        <select value={filters.role}
          onChange={e => { setFilters(f => ({ ...f, role: e.target.value })); setPage(1) }}
          className="input-field py-2.5 text-sm appearance-none w-auto">
          <option value="">{t('admin.allRoles')}</option>
          {ROLES.map(r => (
            <option key={r} value={r}>{t(`roles.${r}`, r)}</option>
          ))}
        </select>
        <select value={filters.status}
          onChange={e => { setFilters(f => ({ ...f, status: e.target.value })); setPage(1) }}
          className="input-field py-2.5 text-sm appearance-none w-auto">
          <option value="">{t('admin.allStatuesUsers')}</option>
          <option value="active">{t('admin.active')}</option>
          <option value="inactive">{t('admin.inactive')}</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={28} className="animate-spin text-primary-500" />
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
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={u.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&size=36&background=1B7A3E&color=fff`}
                          alt={u.name} className="w-9 h-9 rounded-xl object-cover"
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{u.name}</p>
                          <p className="text-xs text-gray-400">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">{roleBadge(u.role)}</td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => updateMut.mutate({ id: u.id, data: { status: u.status === 'active' ? 'inactive' : 'active' } })}
                        className={`badge cursor-pointer transition-colors ${
                          u.status === 'active'
                            ? 'badge-approved hover:bg-red-100 hover:text-red-700'
                            : 'badge-rejected hover:bg-green-100 hover:text-green-700'
                        }`}>
                        {u.status === 'active' ? t('admin.active') : t('admin.inactive')}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-sm text-gray-600">{u.properties_count || 0}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-xs text-gray-500">
                        {new Date(u.created_at).toLocaleDateString('fr-MA')}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <select
                          value={u.role}
                          onChange={e => updateMut.mutate({ id: u.id, data: { role: e.target.value } })}
                          className="text-xs border border-gray-200 rounded-lg px-2 py-1 text-gray-600 focus:outline-none focus:border-primary-400">
                          {ROLES.map(r => (
                            <option key={r} value={r}>{t(`roles.${r}`, r)}</option>
                          ))}
                        </select>
                        {u.role !== 'admin' && (
                          <button
                            onClick={() => { if (confirm(t('admin.deleteUser'))) deleteMut.mutate(u.id) }}
                            className="p-1.5 rounded-lg hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors">
                            <Trash2 size={14} />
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
                className="p-2 rounded-lg border border-gray-200 hover:border-primary-400 disabled:opacity-40">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setPage(p => p + 1)} disabled={page === lastPage}
                className="p-2 rounded-lg border border-gray-200 hover:border-primary-400 disabled:opacity-40">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
