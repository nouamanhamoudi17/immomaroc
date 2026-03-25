import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import { Link } from 'react-router-dom'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useTranslation } from 'react-i18next'

// Fix Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

const customIcon = (price) => L.divIcon({
  html: `<div class="bg-primary-500 text-white text-xs font-bold px-2 py-1 rounded-xl shadow-lg whitespace-nowrap border-2 border-white">
    ${new Intl.NumberFormat('fr-MA', { notation: 'compact' }).format(price)} MAD
  </div>`,
  className: '',
  iconAnchor: [30, 20],
})

export default function PropertyMap({ properties }) {
  const { t } = useTranslation()
  const validProperties = properties.filter(p => p.latitude && p.longitude)

  const center = validProperties.length > 0
    ? [validProperties[0].latitude, validProperties[0].longitude]
    : [31.7917, -7.0926]

  if (validProperties.length === 0) {
    return (
      <div className="card p-12 text-center text-gray-500">
        <p className="text-lg font-medium">{t('property.noGps')}</p>
      </div>
    )
  }

  return (
    <MapContainer
      center={center}
      zoom={7}
      className="w-full rounded-2xl overflow-hidden"
      style={{ height: '600px' }}
    >
      <TileLayer
        attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {validProperties.map(p => (
        <Marker
          key={p.id}
          position={[p.latitude, p.longitude]}
          icon={customIcon(p.price)}
        >
          <Popup>
            <div className="w-52">
              <img
                src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=300&q=70'}
                alt={p.title}
                className="w-full h-28 object-cover rounded-lg mb-2"
              />
              <p className="font-semibold text-sm text-gray-900 line-clamp-2 mb-1">{p.title}</p>
              <p className="text-primary-600 font-bold text-base mb-2">
                {new Intl.NumberFormat('fr-MA').format(p.price)} MAD
                {p.listing_type === 'rent' ? t('common.perMonth') : ''}
              </p>
              <Link
                to={`/properties/${p.id}`}
                className="block text-center bg-primary-500 text-white text-xs font-semibold py-2 rounded-lg hover:bg-primary-600 transition-colors"
              >
                {t('property.viewDetails')}
              </Link>
            </div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
