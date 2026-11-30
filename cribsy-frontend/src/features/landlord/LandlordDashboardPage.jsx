import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Banknote,
  Building2,
  CheckCircle2,
  Clock3,
  Users,
  Wrench,
} from 'lucide-react'
import { Building2, Users, Banknote, Wrench, ArrowRight } from 'lucide-react'
import PageHeading from '../../components/shared/PageHeading'
import StatusBadge from '../../components/shared/StatusBadge'
import { landlordAPI } from '../../services/api'

const money = value => `KES ${Number(value || 0).toLocaleString('en-KE')}`

function LandlordDashboardPage() {
export default function LandlordDashboardPage() {
  const [dashboard, setDashboard] = useState(null)
  const [properties, setProperties] = useState([])
  const [maintenance, setMaintenance] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    Promise.all([
      landlordAPI.dashboard(),
      landlordAPI.properties(),
      landlordAPI.maintenance(),
    ])
      .then(([stats, propertyData, maintenanceData]) => {
        if (!active) return
        setDashboard(stats)
        setProperties(Array.isArray(propertyData) ? propertyData : [])
        setMaintenance(Array.isArray(maintenanceData) ? maintenanceData : [])
      })
      .catch(err => {
        if (active) setError(err.message || 'Unable to load your dashboard.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return <div className="rounded-2xl border border-border bg-white p-8 text-center text-muted">Loading your dashboard...</div>
  }

  if (error) {
    return <div role="alert" className="rounded-2xl border border-red-200 bg-white p-6 text-red-700">{error}</div>
  }

  const totalRent = properties.reduce((sum, property) => sum + Number(property.monthly_rent || 0), 0)
  const monthlyRent = [...properties]
    .sort((a, b) => Number(b.monthly_rent || 0) - Number(a.monthly_rent || 0))
    .slice(0, 6)
  const maxRent = Math.max(...monthlyRent.map(property => Number(property.monthly_rent || 0)), 1)
  const cards = [
    { label: 'Total properties', value: dashboard?.total_properties ?? properties.length, icon: Building2 },
    { label: 'Total tenants', value: dashboard?.registered_tenants ?? 0, icon: Users },
    { label: 'Monthly rent', value: money(dashboard?.monthly_income ?? totalRent), icon: Banknote },
    { label: 'Maintenance requests', value: dashboard?.pending_maintenance ?? maintenance.length, icon: Wrench },
  ]

  const activity = [
    ...maintenance.slice(0, 3).map(item => ({
      id: `maintenance-${item.id}`,
      title: item.category || 'Maintenance request',
      description: item.description || 'A tenant reported a maintenance issue.',
      icon: Wrench,
      tone: 'amber',
      date: item.created_at,
    })),
    ...properties.slice(0, 3).map(property => ({
      id: `property-${property.id}`,
      title: property.name || 'Property added',
      description: property.location || 'Property listing',
      icon: Building2,
      tone: 'green',
      date: property.created_at,
    })),
  ]
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 4)

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-brand-800">Landlord workspace</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">Your overview</h2>
          <p className="mt-1 text-sm text-muted">A quick look at your properties and rental activity.</p>
        </div>
        <Link to="/landlord/properties/new" className="btn btn-primary self-start sm:self-auto">
          <Building2 size={17} /> Add property
        </Link>
      </div>

      <section aria-label="Property summary" className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <article key={label} className="rounded-2xl border border-[#e8eeeb] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-brand-800">
              <Icon size={20} />
            </div>
            <p className="mt-4 text-sm text-muted">{label}</p>
            <p className="mt-1 truncate text-2xl font-bold tracking-tight text-ink">{value}</p>
          </article>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.9fr)]">
        <section className="rounded-2xl border border-[#e8eeeb] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-ink">Monthly rent by property</h3>
              <p className="mt-1 text-sm text-muted">Listed monthly rent across your properties.</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-medium text-brand-800">KES</span>
          </div>

          {monthlyRent.length ? (
            <div className="mt-7 flex h-48 items-end gap-3 border-b border-l border-border px-3 sm:gap-5">
              {monthlyRent.map(property => {
                const amount = Number(property.monthly_rent || 0)
                const height = Math.max((amount / maxRent) * 100, 8)

                return (
                  <div key={property.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                    <span className="text-[10px] font-medium text-slate-500 sm:text-xs">
                      {amount ? `${Math.round(amount / 1000)}k` : '0'}
                    </span>
                    <div
                      className="w-full max-w-12 rounded-t-md bg-brand-800 transition-[height] duration-300"
                      style={{ height: `${height}%` }}
                      title={`${property.name}: ${money(amount)}`}
                    />
                    <span className="w-full truncate pb-2 text-center text-[10px] text-muted sm:text-xs">
                      {property.name || 'Property'}
                    </span>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="mt-6 flex h-48 items-center justify-center rounded-xl bg-[#f7faf8] text-sm text-muted">
              Add a property to see its rent overview.
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#e8eeeb] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-ink">Recent activity</h3>
              <p className="mt-1 text-sm text-muted">Updates from your workspace.</p>
            </div>
            <Clock3 size={18} className="text-muted" />
          </div>

          {activity.length ? (
            <ul className="mt-5 divide-y divide-border">
              {activity.map(({ id, title, description, icon: Icon, tone }) => (
                <li key={id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                  <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    tone === 'amber' ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-brand-800'
                  }`}>
                    <Icon size={17} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{title}</p>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted">{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-12 text-center">
              <CheckCircle2 size={26} className="mx-auto text-emerald-600" />
              <p className="mt-3 text-sm text-muted">You&apos;re all caught up.</p>
            </div>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#e8eeeb] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <h3 className="font-semibold text-ink">Your properties</h3>
            <p className="mt-1 text-sm text-muted">Quick access to your latest listings.</p>
          </div>
          <Link to="/landlord/properties" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-800">
            View all <ArrowRight size={15} />
          </Link>
        </div>
        {properties.length ? properties.slice(0, 4).map(property => (
          <div key={property.id} className="flex flex-col justify-between gap-3 border-b border-border px-5 py-4 last:border-0 sm:flex-row sm:items-center sm:px-6">
            <div className="min-w-0">
              <h4 className="truncate font-medium text-ink">{property.name}</h4>
              <p className="mt-1 text-sm text-muted">{property.location || 'Location unavailable'}</p>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="text-sm font-semibold text-ink">{money(property.monthly_rent)} / month</span>
              <StatusBadge tone={property.approval_status === 'approved' ? 'green' : 'amber'}>
                {property.approval_status || 'Pending review'}
              </StatusBadge>
            </div>
          </div>
        )) : (
          <div className="px-6 py-10 text-center">
            <Building2 size={28} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm text-muted">You have not added any properties yet.</p>
            <Link to="/landlord/properties/new" className="mt-4 inline-flex text-sm font-semibold text-brand-800">
              Add your first property
            </Link>
          </div>
        )}
      </section>
    </div>
  )
}

export default LandlordDashboardPage
      .catch(err => setError(err.message || 'Unable to load your dashboard.'))
      .finally(() => setLoading(false))
  }, [])

  const stats = [
    { label: 'Properties', value: dashboard?.total_properties ?? 0, icon: Building2 },
    { label: 'Occupied properties', value: dashboard?.occupied_properties ?? 0, icon: Users },
    { label: 'Registered tenants', value: dashboard?.registered_tenants ?? 0, icon: Banknote },
    { label: 'Pending maintenance', value: dashboard?.pending_maintenance ?? 0, icon: Wrench },
  ]

  if (loading) return <div className="surface-card p-8 text-center text-muted">Loading your dashboard...</div>
  if (error) return <div role="alert" className="surface-card p-6 text-red-700">{error}</div>

  return (
    <>
      <PageHeading title="Landlord dashboard" description="An overview of your properties, tenants and rental activity." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div className="surface-card p-5" key={label}>
            <div className="flex h-10 w-10 items-center justify-center bg-brand-50 text-brand-800"><Icon size={20} /></div>
            <p className="mt-4 text-sm text-muted">{label}</p>
            <p className="mt-1 text-xl font-bold text-ink">{value}</p>
          </div>
        ))}
      </div>

      <section className="surface-card mt-7 overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-semibold text-ink">Your properties</h2>
          <Link to="/landlord/properties" className="text-sm font-semibold text-brand-800">View all</Link>
        </div>
        {properties.length ? properties.slice(0, 5).map(property => (
          <div key={property.id} className="flex flex-col justify-between gap-3 border-b border-border px-5 py-4 last:border-0 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-semibold text-ink">{property.name}</h3>
              <p className="mt-1 text-sm text-muted">{property.location}</p>
              <p className="mt-1 text-sm text-muted">{money(property.monthly_rent)} per month</p>
            </div>
            <StatusBadge tone={property.approval_status === 'approved' ? 'green' : 'amber'}>
              {property.approval_status || 'Pending review'}
            </StatusBadge>
          </div>
        )) : <p className="p-6 text-sm text-muted">You have not added any properties yet.</p>}
      </section>

      <section className="surface-card mt-7 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-ink">Recent maintenance requests</h2>
          <Link to="/landlord/maintenance" className="text-sm font-semibold text-brand-800">View requests</Link>
        </div>
        {maintenance.length ? maintenance.slice(0, 5).map(request => (
          <div key={request.id} className="mt-4 flex flex-col justify-between gap-2 border-t border-border pt-4 sm:flex-row">
            <div>
              <p className="font-medium text-ink">{request.category || 'Maintenance request'}</p>
              <p className="mt-1 text-sm text-muted">{request.description}</p>
            </div>
            <StatusBadge tone={request.status === 'pending' ? 'amber' : 'green'}>{request.status}</StatusBadge>
          </div>
        )) : <p className="mt-4 text-sm text-muted">There are no maintenance requests.</p>}
      </section>

      <Link to="/landlord/properties/new" className="btn btn-primary mt-6">
        Add a property <ArrowRight size={16} />
      </Link>
    </>
  )
}
