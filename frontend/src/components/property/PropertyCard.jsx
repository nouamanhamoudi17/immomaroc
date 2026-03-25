import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import { favoriteApi } from '../../services/api'
import { Heart, BedDouble, Bath, Maximize2, MapPin, Eye, Star } from 'lucide-react'
import toast from 'react-hot-toast'

const PLACEHOLDER = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80'

export default function PropertyCard({ property, onFavoriteToggle }) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [favorited, setFavorited] = useState(property.is_favorited || false)
  const [loadingFav, setLoadingFav] = useState(false)

  const imgUrl = property.images?.[0]?.url || property.primary_image_url || PLACEHOLDER

  const formatPrice = (price, listingType) => {
    const formatted = new Intl.NumberFormat('fr-MA').format(price)
    const suffix = listingType === 'rent' ? t('common.perMonth') : ''
    return `${formatted} ${t('common.currency')}${suffix}`
  }

  const handleFavorite = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) { 
      toast.error(t('auth.loginFirst')) 
      return 
    }
    setLoadingFav(true)
    try {
      await favoriteApi.toggle(property.id)
      setFavorited(v => !v)
      onFavoriteToggle?.()
    } catch {}
    finally { setLoadingFav(false) }
  }

  const typeLabel = t(`property.types.${property.property_type}`, property.property_type)

  return (
    <Link to={`/properties/${property.id}`} className="card group block overflow-hidden">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={imgUrl}
          alt={property.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={e => { e.target.src = PLACEHOLDER }}
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <span className={`badge ${property.listing_type === 'sale' ? 'badge-sale' : 'badge-rent'}`}>
            {property.listing_type === 'sale' ? t('property.forSale') : t('property.forRent')}
          </span>
          {property.is_featured && (
            <span className="badge bg-accent-100 text-accent-700 flex items-center gap-1">
              <Star size={10} fill="currentColor" /> {t('property.featured')}
            </span>
          )}
        </div>

        {/* Favorite */}
        <button
          onClick={handleFavorite}
          disabled={loadingFav}
          className={`absolute top-3 right-3 w-9 h-9 rounded-xl flex items-center justify-center transition-all
            ${favorited ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-red-50 hover:text-red-500'}
            shadow-md disabled:opacity-50`}
          title={favorited ? t('property.removeFavorite') : t('property.addFavorite')}
        >
          <Heart size={16} fill={favorited ? 'currentColor' : 'none'} />
        </button>

        {/* Type */}
        <div className="absolute bottom-3 left-3">
          <span className="badge bg-black/40 text-white backdrop-blur-sm text-xs">{typeLabel}</span>
        </div>

        {/* Views */}
        {property.views_count > 0 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 text-white text-xs">
            <Eye size={12} /> {property.views_count}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 text-[15px] leading-snug line-clamp-2 group-hover:text-primary-600 transition-colors mb-2">
          {property.title}
        </h3>

        <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-3">
          <MapPin size={13} className="text-accent-500 flex-shrink-0" />
          <span className="truncate">{property.district ? `${property.district}, ` : ''}{property.city}</span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 text-xs text-gray-600 mb-4">
          {property.bedrooms > 0 && (
            <span className="flex items-center gap-1"><BedDouble size={13} /> {property.bedrooms}</span>
          )}
          {property.bathrooms > 0 && (
            <span className="flex items-center gap-1"><Bath size={13} /> {property.bathrooms}</span>
          )}
          <span className="flex items-center gap-1"><Maximize2 size={13} /> {property.area} m²</span>
        </div>

        {/* Price */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div>
            <p className="text-xl font-bold text-primary-600">
              {formatPrice(property.price, property.listing_type)}
            </p>
            {property.price_negotiable && (
              <p className="text-xs text-gray-400">{t('property.priceNegotiable')}</p>
            )}
          </div>
          {property.user && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <img
                src={property.user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(property.user.name)}&size=24&background=1B7A3E&color=fff`}
                alt={property.user.name}
                className="w-6 h-6 rounded-lg object-cover"
              />
              <span className="truncate max-w-20">{property.user.name.split(' ')[0]}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
