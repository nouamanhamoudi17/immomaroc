import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { propertyApi, favoriteApi, visitApi, rentApi, messageApi } from '../services/api'
import PropertyMap from '../components/property/PropertyMap'
import toast from 'react-hot-toast'
import {
  Heart, Share2, Eye, MapPin, BedDouble, Bath, Maximize2,
  Building2, Car, Trees, Waves, Shield, Wind, Star,
  Phone, MessageCircle, Calendar, ArrowLeft, CheckCircle,
  Loader2, ChevronLeft, ChevronRight, X
} from 'lucide-react'

export default function PropertyDetailPage() {
  const { id } = useParams()
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const [favorited, setFavorited] = useState(false)
  const [activeImg, setActiveImg] = useState(0)
  const [lightbox, setLightbox] = useState(false)
  const [showContactForm, setShowContactForm] = useState(false)
  const [showVisitForm, setShowVisitForm] = useState(false)
  const [showRentForm, setShowRentForm] = useState(false)
  const [msgText, setMsgText] = useState('')
  const [visitDate, setVisitDate] = useState('')
  const [visitNotes, setVisitNotes] = useState('')
  const [rentDate, setRentDate] = useState('')
  const [rentDuration, setRentDuration] = useState('')
  const [rentMsg, setRentMsg] = useState('')

  const { data: property, isLoading } = useQuery({
    queryKey: ['property', id],
    queryFn: () => propertyApi.show(id).then(r => {
      setFavorited(r.data.is_favorited || false)
      return r.data
    }),
  })

  const toggleFav = async () => {
    if (!user) { toast.error('Connectez-vous pour ajouter aux favoris'); return }
    try {
      await favoriteApi.toggle(id)
      setFavorited(v => !v)
    } catch {}
  }

  const sendMsg = useMutation({
    mutationFn: () => messageApi.send({ receiver_id: property.user_id, property_id: property.id, body: msgText }),
    onSuccess: () => { toast.success('Message envoyé !'); setMsgText(''); setShowContactForm(false) },
    onError: () => toast.error('Erreur lors de l\'envoi'),
  })

  const requestVisit = useMutation({
    mutationFn: () => visitApi.request({ property_id: id, requested_date: visitDate, notes: visitNotes }),
    onSuccess: () => { toast.success('Demande de visite envoyée !'); setShowVisitForm(false) },
    onError: (e) => toast.error(e.response?.data?.message || 'Erreur'),
  })

  const requestRent = useMutation({
    mutationFn: () => rentApi.request({ property_id: id, desired_start_date: rentDate, duration_months: rentDuration || null, message: rentMsg }),
    onSuccess: () => { toast.success('Demande de location envoyée !'); setShowRentForm(false) },
    onError: (e) => toast.error(e.response?.data?.message || 'Erreur'),
  })

  if (isLoading) return (
    <div className="pt-24 min-h-screen flex items-center justify-center">
      <Loader2 size={36} className="animate-spin text-primary-500" />
    </div>
  )

  if (!property) return (
    <div className="pt-24 min-h-screen flex items-center justify-center">
      <p className="text-gray-500">Propriété introuvable</p>
    </div>
  )

  const images = property.images || []
  const mainImgUrl = images[activeImg]?.url || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=80'

  const featuresList = [
    { key: 'has_pool',            icon: Waves,    label: t('property.features_list.pool') },
    { key: 'has_garden',          icon: Trees,    label: t('property.features_list.garden') },
    { key: 'has_garage',          icon: Car,      label: t('property.features_list.garage') },
    { key: 'has_elevator',        icon: Building2,label: t('property.features_list.elevator') },
    { key: 'has_security',        icon: Shield,   label: t('property.features_list.security') },
    { key: 'has_air_conditioning',icon: Wind,     label: t('property.features_list.ac') },
    { key: 'has_balcony',         icon: Star,     label: t('property.features_list.balcony') },
    { key: 'is_furnished',        icon: CheckCircle, label: t('property.features_list.furnished') },
  ].filter(f => property[f.key])

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="page-container py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1 hover:text-primary-500 transition-colors">
            <ArrowLeft size={16} /> {t('common.back')}
          </button>
          <span>/</span>
          <Link to="/properties" className="hover:text-primary-500">{t('nav.buy')}</Link>
          <span>/</span>
          <span className="text-gray-900 font-medium truncate max-w-xs">{property.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT: Images + Details */}
          <div className="lg:col-span-2 space-y-6">

            {/* Image Gallery */}
            <div className="card overflow-hidden">
              <div className="relative aspect-video cursor-zoom-in" onClick={() => setLightbox(true)}>
                <img src={mainImgUrl} alt={property.title} className="w-full h-full object-cover" />
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className={`badge ${property.listing_type === 'sale' ? 'badge-sale' : 'badge-rent'} text-sm px-3 py-1.5`}>
                    {property.listing_type === 'sale' ? t('property.forSale') : t('property.forRent')}
                  </span>
                  {property.is_featured && (
                    <span className="badge bg-accent-100 text-accent-700 flex items-center gap-1">
                      <Star size={12} fill="currentColor" /> Vedette
                    </span>
                  )}
                </div>
                <div className="absolute bottom-4 right-4 bg-black/50 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
                  {activeImg + 1} / {images.length}
                </div>
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 p-3 overflow-x-auto">
                  {images.map((img, i) => (
                    <button
                      key={img.id}
                      onClick={() => setActiveImg(i)}
                      className={`flex-shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${activeImg === i ? 'border-primary-500' : 'border-transparent'}`}
                    >
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Title & quick info */}
            <div className="card p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">{property.title}</h1>
                  <div className="flex items-center gap-1.5 text-gray-500">
                    <MapPin size={15} className="text-accent-500" />
                    <span>{property.address}, {property.city}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-3xl font-bold text-primary-600">
                    {new Intl.NumberFormat('fr-MA').format(property.price)} MAD
                  </p>
                  {property.listing_type === 'rent' && <p className="text-sm text-gray-500">/mois</p>}
                  {property.price_negotiable && <p className="text-xs text-green-600 font-medium">Prix négociable</p>}
                </div>
              </div>

              {/* Quick stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-xl">
                {[
                  { icon: BedDouble, label: t('property.bedrooms'), value: property.bedrooms > 0 ? `${property.bedrooms} ch.` : '-' },
                  { icon: Bath,      label: t('property.bathrooms'), value: property.bathrooms > 0 ? `${property.bathrooms} sdb.` : '-' },
                  { icon: Maximize2, label: t('property.area'),      value: `${property.area} m²` },
                  { icon: Building2, label: 'Type',                  value: t(`property.types.${property.property_type}`) },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="text-center">
                    <Icon size={20} className="text-primary-500 mx-auto mb-1" />
                    <p className="font-semibold text-gray-900 text-sm">{value}</p>
                    <p className="text-xs text-gray-500">{label}</p>
                  </div>
                ))}
              </div>

              {/* Meta */}
              <div className="flex items-center gap-4 mt-4 text-sm text-gray-400">
                <span className="flex items-center gap-1"><Eye size={14} /> {property.views_count} vues</span>
                <span>Publié le {new Date(property.created_at).toLocaleDateString('fr-MA')}</span>
              </div>
            </div>

            {/* Description */}
            <div className="card p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">{t('property.description')}</h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {property.description || 'Aucune description disponible.'}
              </p>
            </div>

            {/* Features */}
            {featuresList.length > 0 && (
              <div className="card p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-5">{t('property.features')}</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {featuresList.map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-2.5 p-3 bg-primary-50 rounded-xl">
                      <Icon size={18} className="text-primary-500 flex-shrink-0" />
                      <span className="text-sm font-medium text-gray-700">{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Video */}
            {property.video_url && (
              <div className="card p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Visite virtuelle</h2>
                <div className="aspect-video rounded-xl overflow-hidden">
                  <iframe src={property.video_url} className="w-full h-full" allowFullScreen title="Property video" />
                </div>
              </div>
            )}

            {/* Map */}
            {property.latitude && property.longitude && (
              <div className="card p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">{t('property.location')}</h2>
                <PropertyMap properties={[property]} />
              </div>
            )}
          </div>

          {/* RIGHT: Agent card + Actions */}
          <div className="space-y-5">

            {/* Action buttons */}
            <div className="card p-5 space-y-3">
              <div className="flex gap-2">
                <button
                  onClick={toggleFav}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm border-2 transition-all
                    ${favorited ? 'bg-red-50 border-red-400 text-red-500' : 'border-gray-200 text-gray-600 hover:border-red-400 hover:text-red-400'}`}
                >
                  <Heart size={18} fill={favorited ? 'currentColor' : 'none'} />
                  {favorited ? t('property.removeFavorite') : t('property.addFavorite')}
                </button>
                <button
                  onClick={() => { navigator.share?.({ title: property.title, url: window.location.href }) || navigator.clipboard.writeText(window.location.href).then(() => toast.success('Lien copié !')) }}
                  className="p-3 rounded-xl border-2 border-gray-200 text-gray-600 hover:border-primary-400 hover:text-primary-500 transition-all"
                >
                  <Share2 size={18} />
                </button>
              </div>

              {user && user.id !== property.user_id && (
                <>
                  <button
                    onClick={() => setShowContactForm(v => !v)}
                    className="w-full btn-primary flex items-center justify-center gap-2"
                  >
                    <MessageCircle size={18} /> {t('property.contact')}
                  </button>
                  {showContactForm && (
                    <div className="mt-2">
                      <textarea
                        value={msgText}
                        onChange={e => setMsgText(e.target.value)}
                        placeholder="Votre message..."
                        rows={4}
                        className="input-field resize-none text-sm"
                      />
                      <button
                        onClick={() => sendMsg.mutate()}
                        disabled={!msgText.trim() || sendMsg.isPending}
                        className="w-full btn-primary mt-2 text-sm py-2.5"
                      >
                        {sendMsg.isPending ? <Loader2 size={16} className="animate-spin mx-auto" /> : t('common.send')}
                      </button>
                    </div>
                  )}

                  <button
                    onClick={() => setShowVisitForm(v => !v)}
                    className="w-full btn-outline flex items-center justify-center gap-2"
                  >
                    <Calendar size={18} /> {t('property.requestVisit')}
                  </button>
                  {showVisitForm && (
                    <div className="space-y-2">
                      <input type="datetime-local" value={visitDate} onChange={e => setVisitDate(e.target.value)} className="input-field text-sm" min={new Date().toISOString().slice(0,16)} />
                      <textarea value={visitNotes} onChange={e => setVisitNotes(e.target.value)} placeholder="Notes (optionnel)" rows={2} className="input-field resize-none text-sm" />
                      <button onClick={() => requestVisit.mutate()} disabled={!visitDate || requestVisit.isPending} className="w-full btn-secondary text-sm py-2.5">
                        {requestVisit.isPending ? <Loader2 size={16} className="animate-spin mx-auto" /> : 'Envoyer la demande'}
                      </button>
                    </div>
                  )}

                  {property.listing_type === 'rent' && (
                    <>
                      <button onClick={() => setShowRentForm(v => !v)} className="w-full btn-accent flex items-center justify-center gap-2">
                        <Building2 size={18} /> {t('property.requestRent')}
                      </button>
                      {showRentForm && (
                        <div className="space-y-2">
                          <input type="date" value={rentDate} onChange={e => setRentDate(e.target.value)} className="input-field text-sm" min={new Date().toISOString().slice(0,10)} />
                          <input type="number" value={rentDuration} onChange={e => setRentDuration(e.target.value)} placeholder="Durée (mois, optionnel)" className="input-field text-sm" min="1" />
                          <textarea value={rentMsg} onChange={e => setRentMsg(e.target.value)} placeholder="Message (optionnel)" rows={2} className="input-field resize-none text-sm" />
                          <button onClick={() => requestRent.mutate()} disabled={!rentDate || requestRent.isPending} className="w-full btn-accent text-sm py-2.5">
                            {requestRent.isPending ? <Loader2 size={16} className="animate-spin mx-auto" /> : 'Envoyer la demande'}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
              {!user && (
                <Link to="/login" className="block text-center btn-primary">Connectez-vous pour contacter</Link>
              )}
            </div>

            {/* Agent/Owner card */}
            {property.user && (
              <div className="card p-5">
                <h3 className="font-bold text-gray-900 mb-4">Publié par</h3>
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={property.user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(property.user.name)}&background=1B7A3E&color=fff`}
                    alt={property.user.name}
                    className="w-14 h-14 rounded-2xl object-cover"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">{property.user.name}</p>
                    {property.user.agency_name && (
                      <p className="text-sm text-gray-500">{property.user.agency_name}</p>
                    )}
                    <span className={`badge mt-1 ${property.user.role === 'agent' ? 'bg-secondary-100 text-secondary-700' : 'bg-green-100 text-green-700'}`}>
                      {property.user.role === 'agent' ? 'Agent immobilier' : 'Propriétaire'}
                    </span>
                  </div>
                </div>
                {property.user.phone && (
                  <a href={`tel:${property.user.phone}`} className="flex items-center gap-2.5 p-3 bg-gray-50 rounded-xl hover:bg-primary-50 transition-colors">
                    <Phone size={16} className="text-primary-500" />
                    <span className="text-sm font-medium text-gray-700">{property.user.phone}</span>
                  </a>
                )}
                {property.user.city && (
                  <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                    <MapPin size={14} /> {property.user.city}
                  </div>
                )}
              </div>
            )}

            {/* Property details card */}
            <div className="card p-5">
              <h3 className="font-bold text-gray-900 mb-4">Détails du bien</h3>
              <div className="space-y-3 text-sm">
                {[
                  { label: 'Référence', value: `#${property.id}` },
                  { label: 'Type',      value: t(`property.types.${property.property_type}`) },
                  { label: 'Statut',    value: property.listing_type === 'sale' ? t('property.forSale') : t('property.forRent') },
                  { label: 'Superficie', value: `${property.area} m²` },
                  ...(property.bedrooms > 0 ? [{ label: 'Chambres', value: property.bedrooms }] : []),
                  ...(property.bathrooms > 0 ? [{ label: 'Salles de bain', value: property.bathrooms }] : []),
                  ...(property.floor_number != null ? [{ label: 'Étage', value: property.floor_number }] : []),
                  ...(property.year_built ? [{ label: 'Année de construction', value: property.year_built }] : []),
                  { label: 'Ville',    value: property.city },
                  ...(property.district ? [{ label: 'Quartier', value: property.district }] : []),
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                    <span className="text-gray-500">{label}</span>
                    <span className="font-medium text-gray-900">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center" onClick={() => setLightbox(false)}>
          <button className="absolute top-5 right-5 text-white p-2"><X size={28} /></button>
          <button className="absolute left-5 text-white p-2" onClick={e => { e.stopPropagation(); setActiveImg(i => (i - 1 + images.length) % images.length) }}><ChevronLeft size={36} /></button>
          <img src={images[activeImg]?.url || mainImgUrl} alt="" className="max-h-[90vh] max-w-[90vw] object-contain" onClick={e => e.stopPropagation()} />
          <button className="absolute right-5 text-white p-2" onClick={e => { e.stopPropagation(); setActiveImg(i => (i + 1) % images.length) }}><ChevronRight size={36} /></button>
          <p className="absolute bottom-5 text-white/60 text-sm">{activeImg + 1} / {images.length}</p>
        </div>
      )}
    </div>
  )
}
