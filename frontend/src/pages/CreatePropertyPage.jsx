import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { propertyApi, cityApi } from '../services/api'
import toast from 'react-hot-toast'
import {
  Upload, X, Building2, Loader2, ArrowLeft,
  MapPin, DollarSign, Home, Image
} from 'lucide-react'

const PROPERTY_TYPE_KEYS = [
  { value: 'apartment', emoji: '🏢' },
  { value: 'villa',     emoji: '🏡' },
  { value: 'house',     emoji: '🏠' },
  { value: 'riad',      emoji: '🏛️' },
  { value: 'studio',    emoji: '🛏️' },
  { value: 'duplex',    emoji: '🏗️' },
  { value: 'shop',      emoji: '🏪' },
  { value: 'office',    emoji: '🏦' },
  { value: 'land',      emoji: '🌿' },
  { value: 'warehouse', emoji: '🏭' },
]

const FEATURE_KEYS = [
  { name: 'has_pool',             emoji: '🏊' },
  { name: 'has_garden',           emoji: '🌿' },
  { name: 'has_garage',           emoji: '🚗' },
  { name: 'has_elevator',         emoji: '🛗' },
  { name: 'has_security',         emoji: '🔒' },
  { name: 'has_balcony',          emoji: '🌅' },
  { name: 'has_terrace',          emoji: '🏡' },
  { name: 'has_air_conditioning', emoji: '❄️' },
  { name: 'is_furnished',         emoji: '🪑' },
  { name: 'price_negotiable',     emoji: '💬' },
]

export default function CreatePropertyPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])
  const [dragOver, setDragOver] = useState(false)

  const [form, setForm] = useState({
    title: '', title_ar: '', title_fr: '', title_en: '',
    description: '', listing_type: 'sale', property_type: 'apartment',
    price: '', area: '', bedrooms: 1, bathrooms: 1,
    floors: '', floor_number: '', parking_spaces: 0, year_built: '',
    address: '', city: '', district: '', zip_code: '',
    latitude: '', longitude: '',
    has_pool: false, has_garden: false, has_garage: false,
    has_elevator: false, has_security: false, has_balcony: false,
    has_terrace: false, has_air_conditioning: false,
    is_furnished: false, price_negotiable: false,
    video_url: '',
  })

  const [errors, setErrors] = useState({})

  const { data: citiesData } = useQuery({
    queryKey: ['cities'],
    queryFn: () => cityApi.list().then(r => r.data),
    staleTime: Infinity,
  })
  const cities = citiesData || []

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }))
    if (errors[key]) setErrors(e => ({ ...e, [key]: null }))
  }

  const toggleFeature = (name) => setForm(f => ({ ...f, [name]: !f[name] }))

  const handleImages = (files) => {
    const valid = Array.from(files).filter(f => f.type.startsWith('image/') && f.size <= 5 * 1024 * 1024)
    if (valid.length !== files.length) toast.error(t('createProperty.toast.imageSizeError'))
    const combined = [...images, ...valid].slice(0, 15)
    setImages(combined)
    setPreviews(combined.map(f => URL.createObjectURL(f)))
  }

  const removeImage = (i) => {
    setImages(prev => prev.filter((_, idx) => idx !== i))
    setPreviews(prev => prev.filter((_, idx) => idx !== i))
  }

  const setPrimary = (i) => {
    const newImages = [...images]
    const [img] = newImages.splice(i, 1)
    newImages.unshift(img)
    const newPreviews = [...previews]
    const [prev] = newPreviews.splice(i, 1)
    newPreviews.unshift(prev)
    setImages(newImages)
    setPreviews(newPreviews)
  }

  const validateStep = (s) => {
    const errs = {}
    if (s === 1) {
      if (!form.title.trim())       errs.title       = t('createProperty.errors.title')
      if (!form.description.trim()) errs.description = t('createProperty.errors.description')
      if (!form.price || form.price <= 0) errs.price = t('createProperty.errors.price')
      if (!form.area  || form.area <= 0)  errs.area  = t('createProperty.errors.area')
    }
    if (s === 2) {
      if (!form.address.trim()) errs.address = t('createProperty.errors.address')
      if (!form.city)           errs.city    = t('createProperty.errors.city')
    }
    if (s === 4) {
      if (images.length === 0) errs.images = t('createProperty.errors.images')
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const nextStep = () => {
    if (validateStep(step)) setStep(s => s + 1)
  }

  const prevStep = () => setStep(s => s - 1)

  const handleSubmit = async () => {
    if (!validateStep(4)) return
    setIsSubmitting(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          fd.append(k, typeof v === 'boolean' ? (v ? '1' : '0') : v)
        }
      })
      images.forEach(img => fd.append('images[]', img))

      await propertyApi.create(fd)
      toast.success(t('createProperty.toast.submitSuccess'))
      navigate('/my-properties')
    } catch (e) {
      const msg = e.response?.data?.message
      const errs = e.response?.data?.errors
      if (errs) {
        toast.error(Object.values(errs).flat()[0])
      } else {
        toast.error(msg || t('createProperty.toast.submitError'))
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const STEPS = [
    { num: 1, label: t('createProperty.steps.info'),     icon: Home },
    { num: 2, label: t('createProperty.steps.location'), icon: MapPin },
    { num: 3, label: t('createProperty.steps.features'), icon: Building2 },
    { num: 4, label: t('createProperty.steps.photos'),   icon: Image },
  ]

  return (
    <div className="pt-20 min-h-screen bg-gray-50">
      <div className="page-container py-8 max-w-3xl">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link to="/my-properties" className="p-2 rounded-xl hover:bg-gray-200 transition-colors text-gray-500">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('createProperty.pageTitle')}</h1>
            <p className="text-sm text-gray-500">{t('createProperty.pageSubtitle')}</p>
          </div>
        </div>

        {/* Progress stepper */}
        <div className="flex items-center mb-8">
          {STEPS.map((s, i) => {
            const Icon = s.icon
            const active    = step === s.num
            const completed = step > s.num
            return (
              <div key={s.num} className="flex items-center flex-1 last:flex-none">
                <div className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
                  active    ? 'bg-primary-500 text-white shadow-md' :
                  completed ? 'bg-primary-100 text-primary-600' :
                  'bg-gray-100 text-gray-400'
                }`}>
                  <Icon size={16} />
                  <span className="text-xs font-semibold hidden sm:block">{s.label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 transition-all ${completed ? 'bg-primary-400' : 'bg-gray-200'}`} />
                )}
              </div>
            )
          })}
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="bg-white rounded-2xl p-7 shadow-sm border border-gray-100 space-y-5">
            <h2 className="text-lg font-bold text-gray-900 mb-1">{t('createProperty.step1.title')}</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('createProperty.step1.listingTypeLabel')}</label>
              <div className="flex bg-gray-100 rounded-xl p-1 w-fit gap-1">
                {[{ v: 'sale', key: 'forSale' }, { v: 'rent', key: 'forRent' }].map(({ v, key }) => (
                  <button key={v} type="button" onClick={() => set('listing_type', v)}
                    className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${form.listing_type === v ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>
                    {t(`createProperty.step1.${key}`)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{t('createProperty.step1.propertyTypeLabel')}</label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {PROPERTY_TYPE_KEYS.map(({ value, emoji }) => (
                  <button key={value} type="button" onClick={() => set('property_type', value)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-center ${
                      form.property_type === value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 hover:border-gray-300 text-gray-600'
                    }`}>
                    <span className="text-xl">{emoji}</span>
                    <span className="text-xs font-medium leading-tight">{t(`createProperty.propertyTypes.${value}`)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step1.titleLabel')}</label>
              <input type="text" value={form.title} onChange={e => set('title', e.target.value)}
                placeholder={t('createProperty.step1.titlePlaceholder')}
                className={`input-field ${errors.title ? 'border-red-400 bg-red-50' : ''}`} />
              {errors.title && <p className="text-red-500 text-xs mt-1">⚠️ {errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step1.titleArLabel')}</label>
                <input type="text" value={form.title_ar} onChange={e => set('title_ar', e.target.value)}
                  placeholder={t('createProperty.step1.titleArPlaceholder')} dir="rtl" className="input-field font-arabic" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step1.titleEnLabel')}</label>
                <input type="text" value={form.title_en} onChange={e => set('title_en', e.target.value)}
                  placeholder={t('createProperty.step1.titleEnPlaceholder')} className="input-field" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step1.descriptionLabel')}</label>
              <textarea rows={5} value={form.description} onChange={e => set('description', e.target.value)}
                placeholder={t('createProperty.step1.descriptionPlaceholder')}
                className={`input-field resize-none ${errors.description ? 'border-red-400 bg-red-50' : ''}`} />
              {errors.description && <p className="text-red-500 text-xs mt-1">⚠️ {errors.description}</p>}
              <p className="text-xs text-gray-400 mt-1">{t('createProperty.step1.descriptionChars', { count: form.description.length })}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {t('createProperty.step1.priceLabel')} {form.listing_type === 'rent' ? t('createProperty.step1.priceRent') : ''}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">MAD</span>
                  <input type="number" min="0" value={form.price} onChange={e => set('price', e.target.value)}
                    placeholder={t('createProperty.step1.pricePlaceholder')}
                    className={`input-field pl-12 ${errors.price ? 'border-red-400 bg-red-50' : ''}`} />
                </div>
                {errors.price && <p className="text-red-500 text-xs mt-1">⚠️ {errors.price}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step1.areaLabel')}</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">m²</span>
                  <input type="number" min="1" value={form.area} onChange={e => set('area', e.target.value)}
                    placeholder={t('createProperty.step1.areaPlaceholder')}
                    className={`input-field pl-10 ${errors.area ? 'border-red-400 bg-red-50' : ''}`} />
                </div>
                {errors.area && <p className="text-red-500 text-xs mt-1">⚠️ {errors.area}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { key: 'bedrooms',       labelKey: 'bedroomsLabel',  min: 0 },
                { key: 'bathrooms',      labelKey: 'bathroomsLabel', min: 0 },
                { key: 'parking_spaces', labelKey: 'parkingLabel',   min: 0 },
                { key: 'floor_number',   labelKey: 'floorLabel',     min: 0 },
              ].map(({ key, labelKey, min }) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t(`createProperty.step1.${labelKey}`)}</label>
                  <input type="number" min={min} value={form[key]}
                    onChange={e => set(key, parseInt(e.target.value) || 0)}
                    className="input-field" />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step1.yearBuiltLabel')}</label>
                <input type="number" min="1900" max={new Date().getFullYear()} value={form.year_built}
                  onChange={e => set('year_built', e.target.value)} placeholder="2010" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step1.videoUrlLabel')}</label>
                <input type="url" value={form.video_url} onChange={e => set('video_url', e.target.value)}
                  placeholder={t('createProperty.step1.videoUrlPlaceholder')} className="input-field" />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="bg-white rounded-2xl p-7 shadow-sm border border-gray-100 space-y-5">
            <h2 className="text-lg font-bold text-gray-900 mb-1">{t('createProperty.step2.title')}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step2.cityLabel')}</label>
                <select value={form.city} onChange={e => set('city', e.target.value)}
                  className={`input-field appearance-none ${errors.city ? 'border-red-400 bg-red-50' : ''}`}>
                  <option value="">{t('createProperty.step2.cityPlaceholder')}</option>
                  {cities.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>
                {errors.city && <p className="text-red-500 text-xs mt-1">⚠️ {errors.city}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step2.districtLabel')}</label>
                <input type="text" value={form.district} onChange={e => set('district', e.target.value)}
                  placeholder={t('createProperty.step2.districtPlaceholder')} className="input-field" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step2.addressLabel')}</label>
              <input type="text" value={form.address} onChange={e => set('address', e.target.value)}
                placeholder={t('createProperty.step2.addressPlaceholder')}
                className={`input-field ${errors.address ? 'border-red-400 bg-red-50' : ''}`} />
              {errors.address && <p className="text-red-500 text-xs mt-1">⚠️ {errors.address}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('createProperty.step2.zipLabel')}</label>
              <input type="text" value={form.zip_code} onChange={e => set('zip_code', e.target.value)}
                placeholder={t('createProperty.step2.zipPlaceholder')} className="input-field w-36" />
            </div>

            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
              <p className="text-sm font-medium text-blue-700 mb-3">{t('createProperty.step2.gpsTitle')}</p>
              <p className="text-xs text-blue-600 mb-3">
                {t('createProperty.step2.gpsDesc')}
                <a href="https://maps.google.com" target="_blank" rel="noopener noreferrer" className="underline ml-1">
                  {t('createProperty.step2.gpsLink')}
                </a>
                {' '}{t('createProperty.step2.gpsHint')}
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-blue-700 mb-1">{t('createProperty.step2.latLabel')}</label>
                  <input type="number" step="any" value={form.latitude}
                    onChange={e => set('latitude', e.target.value)}
                    placeholder="33.5731" className="input-field text-sm py-2.5" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-blue-700 mb-1">{t('createProperty.step2.lngLabel')}</label>
                  <input type="number" step="any" value={form.longitude}
                    onChange={e => set('longitude', e.target.value)}
                    placeholder="-7.5898" className="input-field text-sm py-2.5" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="bg-white rounded-2xl p-7 shadow-sm border border-gray-100 space-y-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1">{t('createProperty.step3.title')}</h2>
            <p className="text-sm text-gray-500">{t('createProperty.step3.subtitle')}</p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {FEATURE_KEYS.map(({ name, emoji }) => (
                <button key={name} type="button" onClick={() => toggleFeature(name)}
                  className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${
                    form[name]
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600'
                  }`}>
                  <span className="text-2xl">{emoji}</span>
                  <div>
                    <p className="text-sm font-semibold">{t(`createProperty.featuresList.${name}`)}</p>
                    <p className="text-xs">{form[name] ? t('createProperty.step3.included') : t('createProperty.step3.notIncluded')}</p>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
              <p className="text-sm text-amber-700">{t('createProperty.step3.tip')}</p>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="bg-white rounded-2xl p-7 shadow-sm border border-gray-100 space-y-5">
            <h2 className="text-lg font-bold text-gray-900 mb-1">{t('createProperty.step4.title')}</h2>
            <p className="text-sm text-gray-500">{t('createProperty.step4.subtitle')}</p>

            <label
              className={`flex flex-col items-center gap-3 p-10 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${
                dragOver ? 'border-primary-500 bg-primary-50'
                : errors.images ? 'border-red-400 bg-red-50'
                : 'border-gray-300 hover:border-primary-400 hover:bg-primary-50/30'
              }`}
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={e => { e.preventDefault(); setDragOver(false); handleImages(e.dataTransfer.files) }}
            >
              <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center">
                <Upload size={28} className="text-primary-500" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-700">{t('createProperty.step4.dropTitle')}</p>
                <p className="text-sm text-gray-500">{t('createProperty.step4.dropSubtitle')}</p>
                <p className="text-xs text-gray-400 mt-1">{t('createProperty.step4.dropHint')}</p>
              </div>
              <input type="file" multiple accept="image/*" className="hidden"
                onChange={e => handleImages(e.target.files)} />
            </label>
            {errors.images && <p className="text-red-500 text-xs">⚠️ {errors.images}</p>}

            {previews.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-3">
                  {t('createProperty.step4.selectedPhotos', { count: previews.length })}
                  <span className="text-gray-400 font-normal"> {t('createProperty.step4.setPrimary')}</span>
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {previews.map((src, i) => (
                    <div key={i} className="relative group aspect-square rounded-xl overflow-hidden cursor-pointer"
                      onClick={() => setPrimary(i)}>
                      <img src={src} alt="" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all" />
                      {i === 0 && (
                        <div className="absolute bottom-0 left-0 right-0 bg-primary-500 text-white text-xs text-center py-1 font-semibold">
                          {t('createProperty.step4.primaryBadge')}
                        </div>
                      )}
                      <button type="button"
                        onClick={e => { e.stopPropagation(); removeImage(i) }}
                        className="absolute top-1.5 right-1.5 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 shadow-md">
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-5 bg-gray-50 rounded-xl border border-gray-200 space-y-2 text-sm">
              <p className="font-semibold text-gray-900 mb-3">{t('createProperty.step4.summaryTitle')}</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-gray-600">
                <span>{t('createProperty.step4.summaryType')}</span>
                <span className="font-medium text-gray-900">
                  {form.listing_type === 'sale' ? t('property.forSale') : t('property.forRent')}
                </span>
                <span>{t('createProperty.step4.summaryProperty')}</span>
                <span className="font-medium text-gray-900">{t(`createProperty.propertyTypes.${form.property_type}`)}</span>
                <span>{t('createProperty.step4.summaryCity')}</span>
                <span className="font-medium text-gray-900">{form.city || '—'}</span>
                <span>{t('createProperty.step4.summaryPrice')}</span>
                <span className="font-medium text-gray-900">{form.price ? `${parseInt(form.price).toLocaleString('fr-MA')} MAD` : '—'}</span>
                <span>{t('createProperty.step4.summaryArea')}</span>
                <span className="font-medium text-gray-900">{form.area ? `${form.area} m²` : '—'}</span>
                <span>{t('createProperty.step4.summaryPhotos')}</span>
                <span className="font-medium text-gray-900">{images.length}</span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <button type="button"
            onClick={step === 1 ? () => navigate('/my-properties') : prevStep}
            className="btn-outline flex items-center gap-2">
            <ArrowLeft size={16} />
            {step === 1 ? t('createProperty.nav.cancel') : t('createProperty.nav.prev')}
          </button>

          {step < 4 ? (
            <button type="button" onClick={nextStep} className="btn-primary flex items-center gap-2 px-8">
              {t('createProperty.nav.next')}
            </button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={isSubmitting}
              className="btn-primary flex items-center gap-2 px-8">
              {isSubmitting ? (
                <><Loader2 size={18} className="animate-spin" /> {t('createProperty.nav.submitting')}</>
              ) : (
                <><Building2 size={18} /> {t('createProperty.nav.submit')}</>
              )}
            </button>
          )}
        </div>

        {step < 4 && (
          <p className="text-center text-xs text-gray-400 mt-3">
            {t('createProperty.stepIndicator', { step })}
          </p>
        )}
      </div>
    </div>
  )
}
