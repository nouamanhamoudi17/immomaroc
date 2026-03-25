import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { propertyApi } from '../services/api'
import SearchBar from '../components/property/SearchBar'
import PropertyCard from '../components/property/PropertyCard'
import PropertyMap from '../components/property/PropertyMap'
import { LayoutGrid, Map, SlidersHorizontal, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'

export default function PropertiesPage() {
  const { t } = useTranslation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [viewMode, setViewMode] = useState('grid') // 'grid' | 'map'
  const [page, setPage] = useState(1)

  const filters = Object.fromEntries(searchParams.entries())

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['properties', filters, page],
    queryFn: () => propertyApi.list({ ...filters, page, per_page: 12 }).then(r => r.data),
    keepPreviousData: true,
  })

  useEffect(() => { setPage(1) }, [searchParams.toString()])

  const properties = data?.data || []
  const total = data?.total || 0
  const lastPage = data?.last_page || 1

  const handleSortChange = (e) => {
    const val = e.target.value
    const newParams = new URLSearchParams(searchParams)
    if (val === 'price_asc')  { newParams.set('sort_by', 'price'); newParams.set('sort_dir', 'asc') }
    else if (val === 'price_desc') { newParams.set('sort_by', 'price'); newParams.set('sort_dir', 'desc') }
    else { newParams.set('sort_by', 'created_at'); newParams.set('sort_dir', 'desc') }
    setSearchParams(newParams)
  }

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 py-4">
        <div className="page-container">
          <SearchBar compact initialFilters={filters} />
        </div>
      </div>

      <div className="page-container py-8">
        {/* Results header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            {isLoading ? (
              <div className="h-6 w-48 bg-gray-200 animate-pulse rounded-lg" />
            ) : (
              <h2 className="text-lg font-semibold text-gray-900">
                <span className="text-primary-500">{total.toLocaleString('fr-MA')}</span> {t('search.results')}
                {filters.city && <span className="text-gray-500"> à {filters.city}</span>}
              </h2>
            )}
          </div>
          <div className="flex items-center gap-3">
            {/* Sort */}
            <select
              onChange={handleSortChange}
              className="input-field py-2.5 text-sm w-auto"
              defaultValue="newest"
            >
              <option value="newest">{t('search.newest')}</option>
              <option value="price_asc">{t('search.priceAsc')}</option>
              <option value="price_desc">{t('search.priceDesc')}</option>
            </select>

            {/* View toggle */}
            <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow text-primary-500' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <LayoutGrid size={18} />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-2 rounded-lg transition-all ${viewMode === 'map' ? 'bg-white shadow text-primary-500' : 'text-gray-500 hover:text-gray-700'}`}
              >
                <Map size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* Loading state */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <SlidersHorizontal size={32} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">{t('search.noResults')}</h3>
            <p className="text-gray-500">Essayez de modifier vos critères de recherche</p>
          </div>
        ) : viewMode === 'map' ? (
          <PropertyMap properties={properties} />
        ) : (
          <>
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${isFetching ? 'opacity-70' : ''}`}>
              {properties.map(p => <PropertyCard key={p.id} property={p} />)}
            </div>

            {/* Pagination */}
            {lastPage > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button
                  onClick={() => setPage(p => p - 1)}
                  disabled={page === 1}
                  className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:border-primary-400 hover:text-primary-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft size={18} />
                </button>
                {Array.from({ length: Math.min(lastPage, 7) }, (_, i) => {
                  const pageNum = i + 1
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                        page === pageNum
                          ? 'bg-primary-500 text-white shadow-md'
                          : 'border border-gray-200 hover:border-primary-400 hover:text-primary-500'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                })}
                {lastPage > 7 && <span className="text-gray-400">...</span>}
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page === lastPage}
                  className="w-10 h-10 rounded-xl border border-gray-200 flex items-center justify-center hover:border-primary-400 hover:text-primary-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div className="card overflow-hidden animate-pulse">
      <div className="aspect-[4/3] bg-gray-200" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
        <div className="flex gap-4">
          <div className="h-3 bg-gray-200 rounded w-12" />
          <div className="h-3 bg-gray-200 rounded w-12" />
          <div className="h-3 bg-gray-200 rounded w-16" />
        </div>
        <div className="h-5 bg-gray-200 rounded w-1/3 mt-2" />
      </div>
    </div>
  )
}
