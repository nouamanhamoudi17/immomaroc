import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import {
  Home, Search, Heart, MessageCircle, LayoutDashboard, Shield,
  ChevronDown, Menu, X, Globe, Plus, LogOut, User, Building2, Bell
} from 'lucide-react'
import { messageApi } from '../../services/api'

const LANGS = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'ar', label: 'العربية', flag: '🇲🇦' },
  { code: 'en', label: 'English',  flag: '🇬🇧' },
]

export default function Navbar() {
  const { t, i18n } = useTranslation()
  const { user, logout, isAdmin, canPublish } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [langMenuOpen, setLangMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const userMenuRef = useRef(null)
  const langMenuRef = useRef(null)

  const isHome = location.pathname === '/'

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (user) {
      messageApi.unreadCount().then(({ data }) => setUnreadCount(data.count)).catch(() => {})
    }
  }, [user, location])

  useEffect(() => {
    const closeMenus = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false)
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) setLangMenuOpen(false)
    }
    document.addEventListener('mousedown', closeMenus)
    return () => document.removeEventListener('mousedown', closeMenus)
  }, [])

  const changeLang = (code) => {
    i18n.changeLanguage(code)
    localStorage.setItem('immo_lang', code)
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr'
    setLangMenuOpen(false)
  }

  const currentLang = LANGS.find(l => l.code === i18n.language) || LANGS[0]

  const navBg = (!isHome || scrolled)
    ? 'bg-white shadow-nav'
    : 'bg-transparent'

  const textColor = (!isHome || scrolled) ? 'text-gray-700' : 'text-white'

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBg}`}>
      <div className="page-container">
        <div className="flex items-center justify-between h-16 lg:h-20">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Building2 size={20} className="text-white" />
            </div>
            <span className={`text-xl font-display font-bold tracking-tight ${(!isHome || scrolled) ? 'text-gray-900' : 'text-white'}`}>
              Immo<span className="text-accent-500">Maroc</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1">
            {[
              { to: '/', label: t('nav.home'), icon: Home },
              { to: '/properties?listing_type=sale', label: t('nav.buy'), icon: Search },
              { to: '/properties?listing_type=rent', label: t('nav.rent'), icon: Building2 },
            ].map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:bg-white/10 hover:text-primary-500 ${textColor}`}
              >
                <Icon size={16} />
                {label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden lg:flex items-center gap-2">
            {/* Language switcher */}
            <div className="relative" ref={langMenuRef}>
              <button
                onClick={() => setLangMenuOpen(v => !v)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all hover:bg-white/10 ${textColor}`}
              >
                <Globe size={16} />
                <span>{currentLang.flag} {currentLang.code.toUpperCase()}</span>
                <ChevronDown size={14} />
              </button>
              {langMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-xl shadow-card-hover border border-gray-100 overflow-hidden z-50">
                  {LANGS.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => changeLang(lang.code)}
                      className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors ${i18n.language === lang.code ? 'text-primary-500 font-semibold bg-primary-50' : 'text-gray-700'}`}
                    >
                      {lang.flag} {lang.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {user ? (
              <>
                {/* Messages */}
                <Link to="/messages" className={`relative p-2 rounded-xl transition-all hover:bg-white/10 ${textColor}`}>
                  <MessageCircle size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-accent-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Favorites */}
                <Link to="/favorites" className={`p-2 rounded-xl transition-all hover:bg-white/10 ${textColor}`}>
                  <Heart size={20} />
                </Link>

                {/* Publish button */}
                {canPublish && (
                  <Link to="/properties/create" className="btn-accent flex items-center gap-1.5 py-2 px-4 text-sm">
                    <Plus size={16} />
                    {t('nav.publishProperty')}
                  </Link>
                )}

                {/* User menu */}
                <div className="relative" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenuOpen(v => !v)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-white/10 transition-all"
                  >
                    <img
                      src={user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=1B7A3E&color=fff`}
                      alt={user.name}
                      className="w-8 h-8 rounded-lg object-cover"
                    />
                    <span className={`text-sm font-medium max-w-24 truncate ${textColor}`}>{user.name.split(' ')[0]}</span>
                    <ChevronDown size={14} className={textColor} />
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-card-hover border border-gray-100 overflow-hidden z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                      {[
                        { to: '/dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
                        { to: '/my-properties', label: t('nav.myProperties'), icon: Building2, show: canPublish },
                        { to: '/favorites', label: t('nav.favorites'), icon: Heart },
                        { to: '/messages', label: t('nav.messages'), icon: MessageCircle },
                        { to: '/profile', label: 'Mon profil', icon: User },
                        ...(isAdmin ? [{ to: '/admin', label: t('nav.admin'), icon: Shield }] : []),
                      ].filter(item => item.show !== false).map(({ to, label, icon: Icon }) => (
                        <Link
                          key={to}
                          to={to}
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-primary-500 transition-colors"
                        >
                          <Icon size={16} /> {label}
                        </Link>
                      ))}
                      <div className="border-t border-gray-100">
                        <button
                          onClick={() => { logout(); setUserMenuOpen(false) }}
                          className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <LogOut size={16} /> {t('nav.logout')}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className={`text-sm font-medium px-4 py-2 rounded-xl transition-all hover:bg-white/10 ${textColor}`}>
                  {t('nav.login')}
                </Link>
                <Link to="/register" className="btn-primary py-2 px-5 text-sm">
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className={`lg:hidden p-2 rounded-xl ${textColor}`}
            onClick={() => setMenuOpen(v => !v)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="page-container py-4 space-y-1">
            {[
              { to: '/', label: t('nav.home') },
              { to: '/properties?listing_type=sale', label: t('nav.buy') },
              { to: '/properties?listing_type=rent', label: t('nav.rent') },
            ].map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 font-medium"
              >
                {label}
              </Link>
            ))}
            <div className="border-t border-gray-100 pt-2 mt-2">
              {LANGS.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => { changeLang(lang.code); setMenuOpen(false) }}
                  className={`w-full text-left px-4 py-2.5 rounded-xl text-sm transition-colors ${i18n.language === lang.code ? 'bg-primary-50 text-primary-600 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  {lang.flag} {lang.label}
                </button>
              ))}
            </div>
            {user ? (
              <div className="border-t border-gray-100 pt-2 mt-2 space-y-1">
                <Link to="/dashboard"   onClick={() => setMenuOpen(false)} className="block px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 font-medium">{t('nav.dashboard')}</Link>
                <Link to="/favorites"   onClick={() => setMenuOpen(false)} className="block px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 font-medium">{t('nav.favorites')}</Link>
                <Link to="/messages"    onClick={() => setMenuOpen(false)} className="block px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 font-medium">{t('nav.messages')}</Link>
                {canPublish && <Link to="/properties/create" onClick={() => setMenuOpen(false)} className="block px-4 py-3 rounded-xl text-primary-600 hover:bg-primary-50 font-semibold">{t('nav.publishProperty')}</Link>}
                {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="block px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 font-medium">{t('nav.admin')}</Link>}
                <button onClick={() => { logout(); setMenuOpen(false) }} className="w-full text-left px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 font-medium">{t('nav.logout')}</button>
              </div>
            ) : (
              <div className="border-t border-gray-100 pt-2 mt-2 flex gap-2">
                <Link to="/login"    onClick={() => setMenuOpen(false)} className="flex-1 text-center btn-outline py-2.5 text-sm">{t('nav.login')}</Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="flex-1 text-center btn-primary py-2.5 text-sm">{t('nav.register')}</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
