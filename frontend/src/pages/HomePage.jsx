import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { propertyApi, cityApi } from '../services/api'
import SearchBar from '../components/property/SearchBar'
import PropertyCard from '../components/property/PropertyCard'
import { Search } from 'lucide-react'
import {
  Building2, Users, TrendingUp, Shield, Star, ArrowRight,
  CheckCircle, MapPin, Phone
} from 'lucide-react'

const CITIES_IMAGES = {
  Casablanca: 'http://upload.wikimedia.org/wikipedia/commons/7/73/Casablanca_mix.jpg',
  Marrakech:  'https://upload.wikimedia.org/wikipedia/commons/7/79/Djemaa_el_Fna.jpg',
  Rabat:      'https://upload.wikimedia.org/wikipedia/commons/3/3b/Tour_Hassan-Rabat.jpg',
  Agadir:     'https://upload.wikimedia.org/wikipedia/commons/2/27/Agadir_Areal_view_cropped.jpg',
  Tanger:     'https://upload.wikimedia.org/wikipedia/commons/a/a4/Tanger_cor.jpg',
  Fès:        'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Medina_of_Fes%2C_Marocco.jpg/1280px-Medina_of_Fes%2C_Marocco.jpg',
  Kénitra:    'https://upload.wikimedia.org/wikipedia/commons/9/9e/Angle_de_la_route_nationale_1_et_l%E2%80%99avenue_Mohammed_Diouri.jpg',
  "El Jadida":'https://upload.wikimedia.org/wikipedia/commons/0/06/Mazagan2-CCBY.jpg',
}

export default function HomePage() {
  const { t } = useTranslation()

  const { data: featuredData } = useQuery({
    queryKey: ['properties', 'featured'],
    queryFn: () => propertyApi.featured().then(r => r.data),
  })

  const { data: citiesData } = useQuery({
    queryKey: ['cities'],
    queryFn: () => cityApi.list().then(r => r.data),
    staleTime: Infinity,
  })

  const featured = featuredData || []
  const cities = (citiesData || []).slice(0, 6)

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=85"
            alt="Morocco Real Estate"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900/85 via-gray-900/60 to-transparent" />
        </div>

        {/* Floating stats */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 hidden xl:flex flex-col gap-4">
          {[
            { label: t('home.stats.properties'), value: '12,000+', icon: Building2, color: 'text-primary-400' },
            { label: t('home.stats.agents'), value: '850+', icon: Users, color: 'text-secondary-400' },
            { label: t('home.stats.cities'), value: '40+', icon: MapPin, color: 'text-accent-400' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-5 py-4 text-white text-center min-w-[120px]">
              <Icon size={22} className={`${color} mx-auto mb-1`} />
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-white/70">{label}</p>
            </div>
          ))}
        </div>

        <div className="page-container relative z-10 pt-24 pb-16">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-5">
              <span className="w-10 h-0.5 bg-accent-400" />
              <span className="text-accent-400 font-semibold text-sm tracking-widest uppercase">
                ImmoMaroc 🇲🇦
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-bold text-white leading-tight mb-6">
              {t('hero.title')}
            </h1>

            <p className="text-lg text-white/75 mb-10 leading-relaxed max-w-xl">
              {t('hero.subtitle')}
            </p>

            <SearchBar />

            {/* Quick links */}
            <div className="mt-6 flex flex-wrap gap-2">
              {[
                t('home.quick.apartmentCasablanca'),
                t('home.quick.villaMarrakech'),
                t('home.quick.riadFes'),
                t('home.quick.studioAgadir')
              ].map(q => (
                <Link
                  key={q}
                  to={`/properties?search=${encodeURIComponent(q)}`}
                  className="text-xs text-white/70 hover:text-white border border-white/20 hover:border-white/40 rounded-full px-3 py-1.5 transition-all"
                >
                  {q}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary-500 py-6">
        <div className="page-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center text-white">
            {[
              { label: t('home.stats.activeListings'), value: '12,500+' },
              { label: t('home.stats.coveredCities'), value: '40+' },
              { label: t('home.stats.certifiedAgents'), value: '850+' },
              { label: t('home.stats.satisfiedClients'), value: '28,000+' },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-3xl font-bold text-white">{value}</p>
                <p className="text-sm text-white/80 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured */}
      {featured.length > 0 && (
        <section className="py-20">
          <div className="page-container">
            <div className="flex items-end justify-between mb-10">
              <div>
                <p className="text-accent-500 font-semibold text-sm mb-2 uppercase tracking-wider">
                  {t('home.featured.badge')}
                </p>
                <h2 className="section-title">
                  {t('home.featured.title')}
                </h2>
              </div>

              <Link to="/properties" className="flex items-center gap-2 text-primary-500 font-semibold hover:gap-3 transition-all">
                {t('common.seeAll')} <ArrowRight size={18} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {featured.map(p => <PropertyCard key={p.id} property={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* Cities */}
      {cities.length > 0 && (
        <section className="py-20 bg-white">
          <div className="page-container">
            <div className="text-center mb-12">
              <p className="text-accent-500 font-semibold text-sm mb-2 uppercase tracking-wider">
                {t('home.cities.badge')}
              </p>
              <h2 className="section-title mb-3">
                {t('home.cities.title')}
              </h2>
              <p className="text-gray-500 max-w-xl mx-auto">
                {t('home.cities.subtitle')}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {cities.map(city => (
                <Link
                  key={city.id}
                  to={`/properties?city=${encodeURIComponent(city.name)}`}
                  className="group relative aspect-square rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover"
                >
                  <img
                    src={CITIES_IMAGES[city.name] || `https://source.unsplash.com/400x400/?${city.name},morocco,city`}
                    alt={city.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-white text-center">
                    <p className="font-semibold text-sm">{city.name}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* HOW */}
      <section className="py-20 bg-gray-50">
        <div className="page-container">
          <div className="text-center mb-14">
            <p className="text-accent-500 font-semibold text-sm mb-2 uppercase tracking-wider">
              {t('home.how.badge')}
            </p>
            <h2 className="section-title">
              {t('home.how.title')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Search,
                title: t('home.how.search'),
                desc: t('home.how.searchDesc'),
                color: 'bg-primary-50 text-primary-500',
              },
              {
                step: '02',
                icon: MapPin,
                title: t('home.how.visit'),
                desc: t('home.how.visitDesc'),
                color: 'bg-secondary-50 text-secondary-500',
              },
              {
                step: '03',
                icon: CheckCircle,
                title: t('home.how.close'),
                desc: t('home.how.closeDesc'),
                color: 'bg-accent-50 text-accent-600',
              },
            ].map(({ step, icon: Icon, title, desc, color }) => (
              <div key={step} className="card p-8 text-center group hover:-translate-y-1 transition-transform">
                <div className={`w-16 h-16 rounded-2xl ${color} flex items-center justify-center mx-auto mb-5`}>
                  <Icon size={28} />
                </div>
                <p className="text-4xl font-bold text-gray-100 mb-2">{step}</p>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
                <p className="text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-secondary-600">
        <div className="page-container text-center">
          <h2 className="text-4xl font-display font-bold text-white mb-4">
            {t('home.cta.title')}
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
            {t('home.cta.subtitle')}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-primary-600 font-bold px-8 py-4 rounded-xl hover:bg-gray-50 transition-colors shadow-lg">
              {t('home.cta.publish')}
            </Link>

            <Link to="/properties" className="border-2 border-white text-white font-bold px-8 py-4 rounded-xl hover:bg-white/10 transition-colors">
              {t('home.cta.browse')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
