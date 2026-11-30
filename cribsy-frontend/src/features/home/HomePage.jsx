import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Headset,
  Building2,
  CheckCircle2,
  KeyRound,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { useState } from 'react'
import CribsyLogo from '../../components/shared/CribsyLogo'
import { useAuth } from '../../context/AuthContext'
import { featuredProperties } from './homedata'

const benefits = [
  {
    icon: Search,
    title: 'Find a place to call home',
    description: 'Explore available rental properties and find a home that suits your needs and budget.',
  },
  {
    icon: Building2,
    title: 'Manage properties simply',
    description: 'Landlords and property managers can organise properties and keep track of their tenants.',
  },
  {
    icon: ShieldCheck,
    title: 'Keep everything organised',
    description: 'Bring important rental information, payments and maintenance records together.',
  },
]

const steps = [
  ['01', 'Create your account', 'Register as a tenant or landlord.'],
  ['02', 'Find your workspace', 'Access the tools designed for your role.'],
  ['03', 'Manage with confidence', 'Keep your rental activities organised.'],
]

function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [propertyType, setPropertyType] = useState('')
  const [budget, setBudget] = useState('')
  const navigate = useNavigate()
  const { user, isAuthenticated, logout } = useAuth()
  const workspace = {
    tenant: '/tenant',
    landlord: '/landlord',
    admin: '/admin',
    superadmin: '/admin',
  }[user?.role] || '/dashboard'

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  function handleSearch(event) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (searchTerm.trim()) params.set('location', searchTerm.trim())
    if (propertyType) params.set('type', propertyType)
    if (budget) params.set('max_rent', budget)
    navigate(`/properties${params.size ? `?${params}` : ''}`)
  }

  return (
    <main className="min-h-screen bg-white">
      <header className="relative z-30 border-b border-border bg-white">
        <div className="page-container flex h-[76px] items-center justify-between">
          <CribsyLogo />

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <Link to="/properties" className="hover:text-brand-800">Browse properties</Link>
            <a href="#features" className="hover:text-brand-800">Features</a>
            <a href="#how-it-works" className="hover:text-brand-800">How it works</a>
            <a href="#about" className="hover:text-brand-800">About</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {isAuthenticated ? (
              <>
                <Link to={workspace} className="px-4 py-2.5 text-sm font-semibold text-ink hover:text-brand-800">
                  My workspace
                </Link>
                <button type="button" onClick={handleLogout} className="btn btn-outline">
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2.5 text-sm font-semibold text-ink hover:text-brand-800">
                  Sign in
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Get started <ArrowRight size={16} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-10 w-10 items-center justify-center border border-border md:hidden"
            aria-label="Toggle navigation"
          >
            <Menu size={21} />
          </button>
        </div>

        {menuOpen && (
          <div className="absolute left-0 right-0 top-full border-b border-border bg-white p-5 shadow-lg md:hidden">
            <nav className="flex flex-col gap-4 text-sm font-medium">
              <Link to="/properties" onClick={() => setMenuOpen(false)}>Browse properties</Link>
              <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
              <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
              {isAuthenticated ? (
                <>
                  <Link to={workspace} onClick={() => setMenuOpen(false)}>My workspace</Link>
                  <button type="button" onClick={handleLogout} className="btn btn-outline">Log out</button>
                </>
              ) : (
                <>
                  <Link to="/login">Sign in</Link>
                  <Link to="/register" className="btn btn-primary">Create account</Link>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      <section className="public-hero relative overflow-hidden">
        <div className="public-hero-scene" aria-hidden="true">
          <div className="public-hero-building public-hero-building-back" />
          <div className="public-hero-building public-hero-building-front" />
          <div className="public-hero-trees" />
        </div>
        <div className="page-container relative z-10 grid items-center gap-10 py-14 md:min-h-[470px] md:grid-cols-[1.1fr_0.9fr] md:py-16">
          <div className="max-w-2xl text-white">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-emerald-50 backdrop-blur">
              <BadgeCheck size={15} />
              VERIFIED RENTAL PROPERTIES
            </div>
            <h1 className="max-w-xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[58px]">
              Find Your
              <span className="block text-emerald-200">Perfect Home</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-white/85 sm:text-base">
              Modern, secure and affordable homes across the city. Find a place
              that fits your life and manage your tenancy with confidence.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-7 grid gap-2 rounded-2xl bg-white p-2 text-ink shadow-xl sm:grid-cols-[minmax(160px,1.3fr)_minmax(120px,0.8fr)_minmax(120px,0.8fr)_auto] sm:rounded-full sm:pl-5"
            >
              <label className="flex min-w-0 items-center gap-2 px-2">
                <Search size={18} className="shrink-0 text-brand-800" />
                <span className="sr-only">Search by location</span>
                <input
                  value={searchTerm}
                  onChange={event => setSearchTerm(event.target.value)}
                  placeholder="Search by location..."
                  className="min-w-0 flex-1 border-0 bg-transparent py-2 text-sm outline-none placeholder:text-slate-400"
                />
              </label>
              <label className="border-t border-border px-3 py-1 sm:border-l sm:border-t-0 sm:px-5">
                <span className="sr-only">Property type</span>
                <select
                  value={propertyType}
                  onChange={event => setPropertyType(event.target.value)}
                  className="w-full bg-transparent py-2 text-sm text-slate-600 outline-none"
                >
                  <option value="">Any type</option>
                  <option value="Apartment">Apartment</option>
                  <option value="House">House</option>
                  <option value="Bedsitter">Bedsitter</option>
                </select>
              </label>
              <label className="border-t border-border px-3 py-1 sm:border-l sm:border-t-0">
                <span className="sr-only">Maximum monthly rent</span>
                <select
                  value={budget}
                  onChange={event => setBudget(event.target.value)}
                  className="w-full bg-transparent py-2 text-sm text-slate-600 outline-none"
                >
                  <option value="">Any budget</option>
                  <option value="20000">Up to KES 20,000</option>
                  <option value="40000">Up to KES 40,000</option>
                  <option value="60000">Up to KES 60,000</option>
                </select>
              </label>
              <button type="submit" className="public-search-button btn btn-primary justify-self-start rounded-full sm:ml-1">
                Search
              </button>
            </form>
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/80">
              <span className="flex items-center gap-1.5"><CheckCircle2 size={15} /> Verified listings</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 size={15} /> Easy applications</span>
            </div>
          </div>

          <div className="relative hidden min-h-[310px] md:block" aria-hidden="true">
            <div className="absolute right-0 top-4 h-[290px] w-[82%] rounded-[36%_36%_8%_8%] border border-white/30 bg-white/10 p-4 shadow-2xl backdrop-blur-sm">
              <div className="h-full rounded-[32%_32%_5%_5%] border border-white/50 bg-gradient-to-b from-emerald-100/70 to-emerald-950/20">
                <div className="mx-auto mt-8 grid h-[73%] w-[78%] grid-cols-3 gap-3 border-x-[7px] border-t-[7px] border-emerald-950/70 bg-emerald-950/50 p-3">
                  {Array.from({ length: 9 }, (_, index) => (
                    <span key={index} className="rounded-sm border border-white/60 bg-sky-100/75 shadow-inner" />
                  ))}
                </div>
              </div>
            </div>
            <div className="absolute bottom-3 left-2 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-xl">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-brand-800">
                <KeyRound size={20} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-ink">A place to call home</span>
                <span className="mt-0.5 block text-xs text-muted">Browse homes near you</span>
              </span>
            </div>
            <div className="absolute right-0 top-0 rounded-full bg-white px-4 py-2 text-xs font-semibold text-brand-900 shadow-lg">
              <MapPin size={14} className="mr-1 inline" /> Nairobi & beyond
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Why choose Cribsy" className="border-b border-border bg-white">
        <div className="page-container grid gap-5 py-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [ShieldCheck, 'Verified properties', 'Trusted and secure'],
            [ClipboardCheck, 'Easy applications', 'Apply in minutes'],
            [Headset, '24/7 support', "We're here to help"],
            [BadgeCheck, 'Transparent pricing', 'No hidden fees'],
          ].map(([Icon, title, caption]) => (
            <div key={title} className="flex items-center gap-3 px-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-800">
                <Icon size={19} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-ink">{title}</span>
                <span className="mt-0.5 block text-xs text-muted">{caption}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="page-container py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-800">HANDPICKED FOR YOU</p>
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Featured properties</h2>
          </div>
          <Link to="/properties" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-800">
            View all properties <ArrowRight size={16} />
          </Link>
        </div>
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProperties.map((property, index) => (
            <Link
              key={property.id}
              to="/properties"
              className="group overflow-hidden rounded-2xl border border-[#e8eeeb] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className={`property-preview property-preview-${index + 1}`}>
                <span className="absolute left-4 top-4 rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white">
                  For rent
                </span>
                <span className="property-preview-building" aria-hidden="true" />
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-ink group-hover:text-brand-800">{property.name}</h3>
                    <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                      <MapPin size={14} /> {property.location}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 p-2 text-brand-800"><ArrowRight size={16} /></span>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <span className="text-sm text-muted">{property.bedrooms} bedrooms · {property.type}</span>
                  <span className="font-bold text-brand-900">KES {Number(property.rent).toLocaleString('en-KE')}<span className="font-normal text-muted"> / mo</span></span>
                </div>
              </div>
            </Link>
          ))}
      <section className="hero-section">
        <div className="page-container grid items-center gap-12 py-16 md:grid-cols-2 md:py-24">
          <div className="max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 border border-brand-200 bg-white px-3 py-2 text-xs font-semibold text-brand-800">
              <span className="h-2 w-2 bg-brand-600" />
              PROPERTY RENTALS & MANAGEMENT
            </div>

            <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-ink sm:text-5xl lg:text-[58px]">
              A better way to
              <span className="block text-brand-800">rent and manage</span>
              property.
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-slate-600">
              Cribsy brings tenants, landlords and property managers together
              with a simpler way to organise rental activities.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/properties" className="btn btn-outline min-h-12 px-6">Browse properties</Link>
              <Link to="/register" className="btn btn-primary min-h-12 px-6">
                Get started <ArrowRight size={17} />
              </Link>
              <a href="#how-it-works" className="btn btn-outline min-h-12 px-6">
                Learn how it works
              </a>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600">
              <span className="flex items-center gap-2"><CheckCircle2 size={17} className="text-brand-700" /> Tenant accounts</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={17} className="text-brand-700" /> Landlord tools</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="absolute left-5 top-5 z-10 flex items-center gap-2 border border-white bg-white px-3 py-2 text-xs font-semibold text-brand-800 shadow-sm">
              <MapPin size={15} /> Find your next home
            </div>

            <div className="hero-building">
              <div className="hero-window" />
              <div className="hero-window second" />
              <div className="hero-door" />
            </div>

            <div className="absolute bottom-5 left-5 z-10 flex items-center gap-3 border border-border bg-white p-3 shadow-md">
              <span className="flex h-10 w-10 items-center justify-center bg-brand-50 text-brand-800">
                <KeyRound size={20} />
              </span>
              <span>
                <span className="block text-sm font-semibold text-ink">Your next chapter</span>
                <span className="mt-0.5 block text-xs text-muted">Starts with finding the right home.</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="page-container py-20 md:py-24">
        <div className="max-w-2xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-brand-800">WHAT CRIBSY OFFERS</p>
          <h2 className="section-heading">Rental management, made clearer.</h2>
          <p className="section-description">
            Whether you are looking for a home or managing rental property,
            Cribsy gives you one place to organise the process.
          </p>
        </div>

        <div className="mt-11 grid gap-5 md:grid-cols-3">
          {benefits.map(({ icon: Icon, title, description }) => (
            <article key={title} className="surface-card surface-card-interactive p-7">
              <div className="mb-6 flex h-12 w-12 items-center justify-center bg-brand-50 text-brand-800">
                <Icon size={23} />
              </div>
              <h3 className="text-lg font-bold text-ink">{title}</h3>
              <p className="mt-3 text-sm leading-7 text-muted">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="border-y border-border bg-page py-20 md:py-24">
        <div className="page-container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-brand-800">GETTING STARTED</p>
            <h2 className="section-heading">A straightforward way forward.</h2>
            <p className="section-description mx-auto">
              Get started with a few simple steps and access the tools relevant to your role.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {steps.map(([number, title, description]) => (
              <article key={number} className="border border-border bg-white p-7">
                <span className="text-sm font-bold text-brand-700">{number}</span>
                <h3 className="mt-5 text-lg font-bold text-ink">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="page-container py-20 md:py-24">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-brand-800">BUILT AROUND RENTING</p>
            <h2 className="section-heading">One platform. Different rental needs.</h2>
            <p className="section-description">
              Cribsy is designed to make everyday rental processes easier to
              understand and manage for the people involved.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="surface-card p-6">
              <Users size={24} className="text-brand-800" />
              <h3 className="mt-4 font-bold text-ink">For tenants</h3>
              <p className="mt-2 text-sm leading-6 text-muted">Access your rental information and keep track of your tenancy.</p>
            </div>
            <div className="surface-card p-6">
              <Building2 size={24} className="text-brand-800" />
              <h3 className="mt-4 font-bold text-ink">For landlords</h3>
              <p className="mt-2 text-sm leading-6 text-muted">Organise property information and manage rental activities.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-brand-900 py-16 text-white">
        <div className="page-container flex flex-col items-start justify-between gap-7 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Ready to get started?</h2>
            <p className="mt-3 text-sm leading-7 text-green-100">Create your Cribsy account and get started.</p>
          </div>
          <Link to="/register" className="public-cta-button btn border border-white bg-white px-6 hover:bg-green-50">
            Create an account <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <footer className="border-t border-border bg-white">
        <div className="page-container flex flex-col justify-between gap-5 py-8 sm:flex-row sm:items-center">
          <div>
            <CribsyLogo />
            <p className="mt-2 text-xs text-muted">A clearer way to rent and manage property.</p>
          </div>
          <div className="flex flex-wrap gap-5 text-sm text-muted">
            <Link to="/properties" className="hover:text-brand-800">Browse properties</Link>
            <Link to="/login" className="hover:text-brand-800">Sign in</Link>
            <Link to="/register" className="hover:text-brand-800">Create account</Link>
          </div>
          <p className="text-xs text-muted">© {new Date().getFullYear()} Cribsy. All rights reserved.</p>
        </div>
      </footer>
    </main>
  )
}

export default HomePage
