import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react'
import { cityApi } from '../../services/api'

const PROPERTY_TYPES = ['apartment','villa','house','shop','office','land','warehouse','riad','studio','duplex']

export default function SearchBar({ compact = false, initialFilters = {} }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [filters, setFilters] = useState({
    listing_type: 'sale',
    city: '',
    property_type: '',
    min_price: '',
    max_price: '',
    bedrooms: '',
    search: '',
    ...initialFilters,
  })

  const { data: citiesData } = useQuery({
    queryKey: ['cities'],
    queryFn: () => cityApi.list().then(r => r.data),
    staleTime: Infinity,
  })
  const cities = citiesData || []

  const set = (key, val) => setFilters(f => ({ ...f, [key]: val }))

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v) })
    navigate(`/properties?${params.toString()}`)
  }

  const reset = () => setFilters({ listing_type: 'sale', city: '', property_type: '', min_price: '', max_price: '', bedrooms: '', search: '' })

  return (
    <form onSubmit={handleSearch} className={`bg-white rounded-2xl shadow-card-hover ${compact ? 'p-4' : 'p-6'}`}>
      {/* Listing type tabs */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-4 w-fit">
        {['sale', 'rent'].map(type => (
          <button
            key={type}
            type="button"
            onClick={() => set('listing_type', type)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
              filters.listing_type === type
                ? 'bg-primary-500 text-white shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {type === 'sale' ? t('hero.buy') : t('hero.rent')}
          </button>
        ))}
      </div>

      {/* Main search row */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Keyword */}
        <div className="relative flex-1">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={t('hero.searchPlaceholder')}
            value={filters.search}
            onChange={e => set('search', e.target.value)}
            className="input-field pl-11"
          />
        </div>

        {/* City */}
        <div className="relative sm:w-48">
          <select
            value={filters.city}
            onChange={e => set('city', e.target.value)}
            className="input-field appearance-none pr-10"
          >
            <option value="">{t('search.allCities')}</option>
            {cities.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
        </div>

        {/* Advanced toggle */}
        <button
          type="button"
          onClick={() => setShowAdvanced(v => !v)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
            showAdvanced
              ? 'border-primary-500 bg-primary-50 text-primary-600'
              : 'border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          <SlidersHorizontal size={16} />
          {t('search.title')}
        </button>

        {/* Search button */}
        <button type="submit" className="btn-primary flex items-center gap-2 whitespace-nowrap">
          <Search size={18} />
          {t('hero.search')}
        </button>
      </div>

      {/* Advanced filters */}
      {showAdvanced && (
        <div className="mt-5 pt-5 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* Property type */}
          <div className="relative col-span-2 sm:col-span-1">
            <label className="text-xs font-medium text-gray-500 mb-1 block">{t('search.type')}</label>
            <select value={filters.property_type} onChange={e => set('property_type', e.target.value)} className="input-field appearance-none text-sm py-2.5">
              <option value="">{t('search.allTypes')}</option>
              {PROPERTY_TYPES.map(type => (
                <option key={type} value={type}>{t(`property.types.${type}`)}</option>
              ))}
            </select>
          </div>

          {/* Min price */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">{t('search.minPrice')}</label>
            <input type="number" placeholder="0" value={filters.min_price} onChange={e => set('min_price', e.target.value)} className="input-field text-sm py-2.5" />
          </div>

          {/* Max price */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">{t('search.maxPrice')}</label>
            <input type="number" placeholder="∞" value={filters.max_price} onChange={e => set('max_price', e.target.value)} className="input-field text-sm py-2.5" />
          </div>

          {/* Bedrooms */}
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">{t('search.bedrooms')}</label>
            <select value={filters.bedrooms} onChange={e => set('bedrooms', e.target.value)} className="input-field text-sm py-2.5 appearance-none">
              <option value="">{t('search.allTypes')}</option>
              {[1,2,3,4,5].map(n => (
                <option key={n} value={n}>{n}+</option>
              ))}
            </select>
          </div>

          {/* Reset */}
          <div className="flex items-end">
            <button type="button" onClick={reset} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors py-2.5">
              <X size={14} /> {t('search.reset')}
            </button>
          </div>
        </div>
      )}
    </form>
  )
}
