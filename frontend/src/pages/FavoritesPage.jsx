// FavoritesPage.jsx
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { favoriteApi } from '../services/api'
import PropertyCard from '../components/property/PropertyCard'
import { Heart, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function FavoritesPage() {
  const qc = useQueryClient()
  const { t, i18n } = useTranslation()

  const { data, isLoading } = useQuery({
    queryKey: ['favorites', i18n.language], // 🔥 مهم: يعاود الفetch عند تغيير اللغة
    queryFn: () => favoriteApi.list().then(r => r.data),
  })

  const favorites = data?.data || []

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      <div className="page-container py-8">
        
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
            <Heart size={20} className="text-red-500" />
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            {t('favorites.title')}
          </h1>

          <span className="badge bg-gray-100 text-gray-600">
            {favorites.length}
          </span>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-primary-500" size={32} />
          </div>

        ) : favorites.length === 0 ? (
          <div className="text-center py-20">
            <Heart size={48} className="mx-auto text-gray-200 mb-4" />

            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {t('favorites.empty_title')}
            </h3>

            <p className="text-gray-400">
              {t('favorites.empty_description')}
            </p>
          </div>

        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {favorites.map(p => (
              <PropertyCard
                key={p.id}
                property={p}
                onFavoriteToggle={() =>
                  qc.invalidateQueries(['favorites'])
                }
              />
            ))}
          </div>
        )}

      </div>
    </div>
  )
}

export default FavoritesPage
