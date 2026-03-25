import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { propertyApi } from '../services/api'
import { Plus, Edit2, Trash2, Eye, Loader2, Building2, Upload, X } from 'lucide-react'
import toast from 'react-hot-toast'

const TYPES = ['apartment','villa','house','shop','office','land','warehouse','riad','studio','duplex']
const MOROCCAN_CITIES = ['Casablanca','Rabat','Marrakech','Fès','Tanger','Agadir','Meknès','Oujda','Tétouan','Safi','El Jadida','Kénitra']
const FEATURE_NAMES = [
  'has_pool','has_garden','has_garage','has_elevator','has_security',
  'has_balcony','has_terrace','has_air_conditioning','is_furnished','price_negotiable',
]

// ─── MyPropertiesPage ────────────────────────────────────────────────────────

export function MyPropertiesPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const { data, isLoading } = useQuery({
    queryKey: ['my-properties'],
    queryFn: () => propertyApi.myListings().then(r => r.data),
  })

  const deleteMut = useMutation({
    mutationFn: (id) => propertyApi.delete(id),
    onSuccess: () => {
      toast.success(t('myProperties.deleteSuccess'))
      qc.invalidateQueries(['my-properties'])
    },
  })

  const properties = data?.data || []

  const statusClass = (status) => {
    if (status === 'approved') return 'badge-approved'
    if (status === 'pending')  return 'badge-pending'
    return 'badge-rejected'
  }

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      <div className="page-container py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
              <Building2 size={20} className="text-primary-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">{t('myProperties.pageTitle')}</h1>
            <span className="badge bg-gray-100 text-gray-600">{data?.total || 0}</span>
          </div>
          <Link to="/properties/create" className="btn-primary flex items-center gap-2">
            <Plus size={18} /> {t('myProperties.newListing')}
          </Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-primary-500" size={32} />
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20 card p-12">
            <Building2 size={48} className="mx-auto text-gray-200 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">{t('myProperties.emptyTitle')}</h3>
            <p className="text-gray-400 mb-6">{t('myProperties.emptyDesc')}</p>
            <Link to="/properties/create" className="btn-primary inline-flex items-center gap-2">
              <Plus size={18} /> {t('myProperties.publishBtn')}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {properties.map(p => (
              <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-4">
                <img
                  src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=100&q=70'}
                  alt=""
                  className="w-20 h-14 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{p.title}</p>
                  <p className="text-sm text-gray-500">
                    {p.city} · {new Intl.NumberFormat('fr-MA').format(p.price)} MAD
                  </p>
                </div>
                <span className={`badge flex-shrink-0 ${statusClass(p.status)}`}>
                  {t(`myProperties.status.${p.status}`, p.status)}
                </span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Link to={`/properties/${p.id}`} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500">
                    <Eye size={16} />
                  </Link>
                  <Link to={`/properties/${p.id}/edit`} className="p-2 rounded-lg hover:bg-blue-100 text-blue-500">
                    <Edit2 size={16} />
                  </Link>
                  <button
                    onClick={() => { if (confirm(t('myProperties.deleteConfirm'))) deleteMut.mutate(p.id) }}
                    className="p-2 rounded-lg hover:bg-red-100 text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyPropertiesPage

// ─── CreatePropertyPage ──────────────────────────────────────────────────────

export function CreatePropertyPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { listing_type: 'sale', property_type: 'apartment', bedrooms: 1, bathrooms: 1 }
  })

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    setImages(files)
    setPreviews(files.map(f => URL.createObjectURL(f)))
  }

  const removeImage = (i) => {
    setImages(prev => prev.filter((_, idx) => idx !== i))
    setPreviews(prev => prev.filter((_, idx) => idx !== i))
  }

  const onSubmit = async (data) => {
    if (images.length === 0) { toast.error(t('myProperties.form.noPhotoError')); return }
    setIsSubmitting(true)
    const fd = new FormData()
    Object.entries(data).forEach(([k, v]) => { if (v !== '' && v !== null) fd.append(k, v) })
    images.forEach(img => fd.append('images[]', img))
    fd.append('_method', 'POST')
    try {
      await propertyApi.create(fd)
      toast.success(t('myProperties.form.submitSuccess'))
      navigate('/my-properties')
    } catch (e) {
      const msg = e.response?.data?.message || t('common.error')
      toast.error(msg)
    } finally { setIsSubmitting(false) }
  }

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      <div className="page-container py-8 max-w-4xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">{t('myProperties.form.title')}</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

          {/* General Info */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-gray-900 mb-5">{t('myProperties.form.generalInfo')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.titleLabel')}</label>
                <input type="text"
                  className={`input-field ${errors.title ? 'border-red-400' : ''}`}
                  placeholder={t('myProperties.form.titlePlaceholder')}
                  {...register('title', { required: t('myProperties.form.errors.title') })} />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.listingTypeLabel')}</label>
                <select className="input-field appearance-none" {...register('listing_type')}>
                  <option value="sale">{t('myProperties.form.forSale')}</option>
                  <option value="rent">{t('myProperties.form.forRent')}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.propertyTypeLabel')}</label>
                <select className="input-field appearance-none" {...register('property_type')}>
                  {TYPES.map(type => (
                    <option key={type} value={type}>{t(`myProperties.form.types.${type}`, type)}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.priceLabel')}</label>
                <input type="number"
                  className={`input-field ${errors.price ? 'border-red-400' : ''}`}
                  placeholder={t('myProperties.form.pricePlaceholder')}
                  {...register('price', {
                    required: t('myProperties.form.errors.price'),
                    min: { value: 0, message: t('myProperties.form.errors.priceInvalid') }
                  })} />
                {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.areaLabel')}</label>
                <input type="number"
                  className={`input-field ${errors.area ? 'border-red-400' : ''}`}
                  placeholder={t('myProperties.form.areaPlaceholder')}
                  {...register('area', {
                    required: t('myProperties.form.errors.area'),
                    min: { value: 1 }
                  })} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.bedroomsLabel')}</label>
                <input type="number" min="0" className="input-field" {...register('bedrooms')} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.bathroomsLabel')}</label>
                <input type="number" min="0" className="input-field" {...register('bathrooms')} />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.descriptionLabel')}</label>
                <textarea rows={5}
                  className={`input-field resize-none ${errors.description ? 'border-red-400' : ''}`}
                  placeholder={t('myProperties.form.descriptionPlaceholder')}
                  {...register('description', {
                    required: t('myProperties.form.errors.description'),
                    minLength: { value: 20 }
                  })} />
              </div>
            </div>
          </div>

          {/* Location */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-gray-900 mb-5">{t('myProperties.form.locationTitle')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.cityLabel')}</label>
                <select
                  className={`input-field appearance-none ${errors.city ? 'border-red-400' : ''}`}
                  {...register('city', { required: t('myProperties.form.errors.city') })}>
                  <option value="">{t('myProperties.form.cityPlaceholder')}</option>
                  {MOROCCAN_CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.districtLabel')}</label>
                <input type="text" className="input-field"
                  placeholder={t('myProperties.form.districtPlaceholder')}
                  {...register('district')} />
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.addressLabel')}</label>
                <input type="text"
                  className={`input-field ${errors.address ? 'border-red-400' : ''}`}
                  placeholder={t('myProperties.form.addressPlaceholder')}
                  {...register('address', { required: t('myProperties.form.errors.address') })} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.latLabel')}</label>
                <input type="number" step="any" className="input-field" placeholder="33.5731" {...register('latitude')} />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.lngLabel')}</label>
                <input type="number" step="any" className="input-field" placeholder="-7.5898" {...register('longitude')} />
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-gray-900 mb-5">{t('myProperties.form.featuresTitle')}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {FEATURE_NAMES.map(name => (
                <label key={name} className="flex items-center gap-2 p-3 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                  <input type="checkbox" className="rounded" {...register(name)} />
                  <span className="text-sm text-gray-700">{t(`myProperties.form.features.${name}`, name)}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Media */}
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <h2 className="font-bold text-gray-900 mb-5">{t('myProperties.form.mediaTitle')}</h2>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('myProperties.form.photosLabel')}</label>
              <label className="flex flex-col items-center gap-3 p-8 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50/30 transition-all">
                <Upload size={28} className="text-gray-400" />
                <span className="text-sm text-gray-500">{t('myProperties.form.dropText')}</span>
                <span className="text-xs text-gray-400">{t('myProperties.form.dropHint')}</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageChange} />
              </label>
            </div>

            {previews.length > 0 && (
              <div className="grid grid-cols-4 gap-3">
                {previews.map((src, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden group">
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removeImage(i)}
                      className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={12} />
                    </button>
                    {i === 0 && (
                      <span className="absolute bottom-1 left-1 bg-primary-500 text-white text-xs px-1.5 py-0.5 rounded">
                        {t('myProperties.form.primaryBadge')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('myProperties.form.videoLabel')}</label>
              <input type="url" className="input-field"
                placeholder={t('myProperties.form.videoPlaceholder')}
                {...register('video_url')} />
            </div>
          </div>

          <button type="submit" disabled={isSubmitting}
            className="w-full btn-primary py-4 text-base flex items-center justify-center gap-2">
            {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <Building2 size={20} />}
            {isSubmitting ? t('myProperties.form.submitting') : t('myProperties.form.submitBtn')}
          </button>

          <p className="text-center text-sm text-gray-500">{t('myProperties.form.submitNote')}</p>
        </form>
      </div>
    </div>
  )
}
