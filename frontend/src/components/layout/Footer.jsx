import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Building2, Phone, Mail, MapPin, Facebook, Instagram, Linkedin, Twitter } from 'lucide-react'

export default function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="page-container py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                <Building2 size={20} className="text-white" />
              </div>
              <span className="text-xl font-display font-bold text-white">
                Immo<span className="text-accent-400">Maroc</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-5">{t('footer.description')}</p>
            <div className="flex gap-3">
              {[Facebook, Instagram, Linkedin, Twitter].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-lg bg-gray-800 hover:bg-primary-500 flex items-center justify-center transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.navigation')}</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/', label: t('nav.home') },
                { to: '/properties?listing_type=sale', label: t('nav.buy') },
                { to: '/properties?listing_type=rent', label: t('nav.rent') },
                { to: '/dashboard', label: t('nav.dashboard') },
                { to: '/register', label: t('nav.register') },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} className="hover:text-accent-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.legal')}</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { href: '#', label: t('footer.about') },
                { href: '#', label: t('footer.terms') },
                { href: '#', label: t('footer.privacy') },
                { href: '#', label: t('footer.contact') },
              ].map(({ href, label }) => (
                <li key={label}>
                  <a href={href} className="hover:text-accent-400 transition-colors">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t('footer.contact')}</h4>
            <ul className="space-y-3 text-sm">
              {[
                { icon: MapPin, text: 'Boulevard Hassan II, Casablanca, Maroc' },
                { icon: Phone, text: '+212 5 22 00 00 00' },
                { icon: Mail, text: 'contact@immomaroc.ma' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2.5">
                  <Icon size={16} className="mt-0.5 text-accent-400 flex-shrink-0" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="page-container py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500">
          <p>
            © {new Date().getFullYear()} ImmoMaroc. {t('footer.rights')}.
          </p>
          <p>{t('footer.madeWithLove')}</p>
        </div>
      </div>
    </footer>
  )
}
