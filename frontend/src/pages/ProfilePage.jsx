import { useAuth } from '../context/AuthContext'
import { useForm } from 'react-hook-form'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'
import { useState, useEffect } from 'react'
import { Camera, Loader2, User } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export default function ProfilePage() {
  const { t, i18n } = useTranslation()
  const { user, refreshUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [avatar, setAvatar] = useState(null)

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: user?.name,
      phone: user?.phone,
      city: user?.city,
      bio: user?.bio,
      agency_name: user?.agency_name,
      preferred_language: user?.preferred_language || 'fr'
    }
  })

  // تحديث اللغة تلقائياً عند اختيار اللغة الجديدة
  useEffect(() => {
    if (user?.preferred_language) {
      i18n.changeLanguage(user.preferred_language)
    }
  }, [user?.preferred_language])

  const onSubmit = async (data) => {
    setLoading(true)
    const fd = new FormData()
    Object.entries(data).forEach(([k, v]) => { if (v) fd.append(k, v) })

    if (avatar) {
      fd.append('avatar', avatar)
    }

    try {
      await authApi.updateProfile(fd)
      await refreshUser()
      i18n.changeLanguage(data.preferred_language) // تغيير اللغة مباشرة بعد حفظ
      toast.success(t('common.successProfile'))
      reset(data)
    } catch {
      toast.error(t('common.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="pt-24 min-h-screen bg-gray-50">
      <div className="page-container py-8 max-w-2xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-3">
          <User size={24} className="text-primary-500" /> {t('profile.title')}
        </h1>
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <div className="flex items-center gap-5 mb-8">
            <div className="relative">
              <img src={user?.avatar_url + '?t=' + Date.now()} alt={user?.name} className="w-20 h-20 rounded-2xl object-cover"/>
              <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary-500 rounded-xl flex items-center justify-center cursor-pointer hover:bg-primary-600 transition-colors">
                <Camera size={14} className="text-white" />
                <input type="file" className="hidden" accept="image/*" onChange={(e) => {const file = e.target.files[0]
                  if (file) setAvatar(file)}}
                />
              </label>
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{user?.name}</p>
              <p className="text-gray-500 text-sm">{t(`roles.${user?.role}`)} · {user?.email}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('profile.name')}</label>
                <input type="text" className="input-field" {...register('name')} placeholder={t('profile.namePlaceholder')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('profile.phone')}</label>
                <input type="tel" className="input-field" {...register('phone')} placeholder={t('profile.phonePlaceholder')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('profile.city')}</label>
                <input type="text" className="input-field" {...register('city')} placeholder={t('profile.cityPlaceholder')} />
              </div>
              {user?.role === 'agent' && (
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('profile.agencyName')}</label>
                  <input type="text" className="input-field" {...register('agency_name')} placeholder={t('profile.agencyNamePlaceholder')} />
                </div>
              )}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('profile.bio')}</label>
                <textarea rows={3} className="input-field resize-none" placeholder={t('profile.bioPlaceholder')} {...register('bio')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('profile.preferredLanguage')}</label>
                <select className="input-field appearance-none" {...register('preferred_language')}>
                  <option value="fr">🇫🇷 Français</option>
                  <option value="ar">🇲🇦 العربية</option>
                  <option value="en">🇬🇧 English</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 size={18} className="animate-spin" />}
              {t('profile.saveChanges')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
