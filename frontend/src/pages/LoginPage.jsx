import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../context/AuthContext'
import { Building2, Eye, EyeOff, Loader2, Chrome } from 'lucide-react'
import { authApi } from '../services/api'

export function LoginPage() {
  const { t } = useTranslation()
  const { login } = useAuth()
  const navigate = useNavigate()
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    setLoading(true)
    const result = await login(data)
    if (result.success) {
      navigate(result.user.role === 'admin' ? '/admin' : '/dashboard')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Building2 size={22} className="text-white" />
            </div>
            <span className="text-2xl font-display font-bold text-gray-900">Immo<span className="text-accent-500">Maroc</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-6 mb-1">{t('auth.loginTitle')}</h1>
          <p className="text-gray-500 text-sm">Bienvenue de retour 👋</p>
        </div>

        <div className="card p-8">
          {/* Google OAuth */}
          <a
            href={authApi.googleUrl()}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-sm font-semibold text-gray-700 transition-all mb-6"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            {t('auth.orGoogle')}
          </a>

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100" /></div>
            <div className="relative text-center"><span className="bg-white px-4 text-xs text-gray-400">ou continuer avec email</span></div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.email')}</label>
              <input
                type="email"
                className={`input-field ${errors.email ? 'border-red-400' : ''}`}
                placeholder="vous@exemple.com"
                {...register('email', { required: 'Email requis', pattern: { value: /\S+@\S+\.\S+/, message: 'Email invalide' } })}
              />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.password')}</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  className={`input-field pr-11 ${errors.password ? 'border-red-400' : ''}`}
                  placeholder="••••••••"
                  {...register('password', { required: 'Mot de passe requis' })}
                />
                <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="rounded" />
                <span className="text-gray-600">Se souvenir de moi</span>
              </label>
              <a href="#" className="text-primary-500 hover:underline">{t('auth.forgotPassword')}</a>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary flex items-center justify-center gap-2">
              {loading ? <Loader2 size={18} className="animate-spin" /> : t('auth.loginBtn')}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-primary-500 font-semibold hover:underline">{t('nav.register')}</Link>
          </p>

          {/* Demo credentials */}
          <div className="mt-5 p-4 bg-amber-50 rounded-xl border border-amber-100">
            <p className="text-xs font-bold text-amber-700 mb-2">🔑 Comptes de démonstration</p>
            <div className="space-y-1 text-xs text-amber-600 font-mono">
              <p>Admin: admin@immomaroc.ma / Admin@1234</p>
              <p>Agent: agent@immomaroc.ma / Agent@1234</p>
              <p>Client: client@immomaroc.ma / Client@1234</p>
            </div>
          </div>
        </div>

        <Link to="/" className="block text-center text-sm text-gray-400 hover:text-gray-600 mt-5 transition-colors">
          ← Retour à l'accueil
        </Link>
      </div>
    </div>
  )
}

export default LoginPage

export function RegisterPage() {
  const { t } = useTranslation()
  const { register: registerUser } = useAuth()
  const navigate = useNavigate()
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { role: 'client' } })
  const selectedRole = watch('role')

  const onSubmit = async (data) => {
    setLoading(true)
    const result = await registerUser(data)
    if (result.success) navigate('/dashboard')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-lg">
              <Building2 size={22} className="text-white" />
            </div>
            <span className="text-2xl font-display font-bold text-gray-900">Immo<span className="text-accent-500">Maroc</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-6 mb-1">{t('auth.registerTitle')}</h1>
          <p className="text-gray-500 text-sm">Rejoignez des milliers d'utilisateurs au Maroc 🇲🇦</p>
        </div>

        <div className="card p-8">
          {/* Role selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">{t('auth.role')}</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: 'client', label: t('auth.client'), emoji: '🏠' },
                { value: 'agent',  label: t('auth.agent'),  emoji: '💼' },
                { value: 'owner',  label: t('auth.owner'),  emoji: '🔑' },
              ].map(({ value, label, emoji }) => (
                <label key={value} className={`relative flex flex-col items-center gap-1 p-3 rounded-xl border-2 cursor-pointer transition-all text-center
                  ${selectedRole === value ? 'border-primary-500 bg-primary-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <input type="radio" value={value} {...register('role')} className="sr-only" />
                  <span className="text-xl">{emoji}</span>
                  <span className={`text-xs font-semibold ${selectedRole === value ? 'text-primary-600' : 'text-gray-600'}`}>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.name')}</label>
                <input type="text" className={`input-field ${errors.name ? 'border-red-400' : ''}`} placeholder="Mohammed Alami"
                  {...register('name', { required: 'Nom requis', minLength: { value: 2, message: 'Min 2 caractères' } })} />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.email')}</label>
                <input type="email" className={`input-field ${errors.email ? 'border-red-400' : ''}`} placeholder="vous@exemple.com"
                  {...register('email', { required: 'Email requis', pattern: { value: /\S+@\S+\.\S+/, message: 'Email invalide' } })} />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.password')}</label>
                <div className="relative">
                  <input type={showPwd ? 'text' : 'password'} className={`input-field pr-10 ${errors.password ? 'border-red-400' : ''}`} placeholder="••••••••"
                    {...register('password', { required: 'Requis', minLength: { value: 8, message: 'Min 8 caractères' } })} />
                  <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.confirmPassword')}</label>
                <input type="password" className={`input-field ${errors.password_confirmation ? 'border-red-400' : ''}`} placeholder="••••••••"
                  {...register('password_confirmation', { required: 'Requis', validate: v => v === watch('password') || 'Mots de passe différents' })} />
                {errors.password_confirmation && <p className="text-red-500 text-xs mt-1">{errors.password_confirmation.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.phone')}</label>
                <input type="tel" className="input-field" placeholder="+212 6 00 00 00 00" {...register('phone')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Ville</label>
                <input type="text" className="input-field" placeholder="Casablanca" {...register('city')} />
              </div>
              {selectedRole === 'agent' && (
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t('auth.agencyName')}</label>
                  <input type="text" className="input-field" placeholder="Benali Immobilier" {...register('agency_name')} />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Langue préférée</label>
              <select className="input-field appearance-none" {...register('preferred_language')}>
                <option value="fr">🇫🇷 Français</option>
                <option value="ar">🇲🇦 العربية</option>
                <option value="en">🇬🇧 English</option>
              </select>
            </div>

            <button type="submit" disabled={loading} className="w-full btn-primary flex items-center justify-center gap-2">
              {loading ? <Loader2 size={18} className="animate-spin" /> : t('auth.registerBtn')}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-primary-500 font-semibold hover:underline">{t('auth.loginBtn')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
