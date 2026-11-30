import { useEffect, useState } from 'react'
import { Users, Building2, UserCheck, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import PageHeading from '../../components/shared/PageHeading'
import StateMessage from '../../components/shared/StateMessage'
import StatusBadge from '../../components/shared/StatusBadge'
import { adminAPI } from '../../services/api'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(null)

  useEffect(() => {
    Promise.all([adminAPI.stats(), adminAPI.properties()])
      .then(([statsData, propertyData]) => {
        setStats(statsData)
        setProperties(Array.isArray(propertyData) ? propertyData : [])
      })
      .catch(err => setError(err.message || 'Unable to load dashboard.'))
      .finally(() => setLoading(false))
  }, [])

  async function reviewProperty(property, approval_status) {
    setUpdating(property.id)
    setError('')

    try {
      const updated = await adminAPI.updatePropertyApproval(property.id, approval_status)
      setProperties(current => current.map(item => (
        item.id === property.id
          ? updated || { ...item, approval_status }
          : item
      )))

      if (property.approval_status === 'pending' && approval_status !== 'pending') {
        setStats(current => current && ({
          ...current,
          properties_pending_approval: Math.max(0, (current.properties_pending_approval || 0) - 1),
        }))
      }
    } catch (err) {
      setError(err.message || 'Unable to update property approval.')
    } finally {
      setUpdating(null)
    }
  }

  if (loading) return <p className="py-8 text-sm text-muted">Loading dashboard...</p>
  if (error) return <StateMessage title="Unable to load dashboard" message={error} />

  const pendingProperties = properties.filter(property => property.approval_status === 'pending')
  const cards = [
    { label: 'Total users', value: stats?.total_users ?? 0, icon: Users },
    { label: 'Properties', value: properties.length, icon: Building2 },
    { label: 'Tenants', value: stats?.tenants ?? 0, icon: UserCheck },
    { label: 'Pending approvals', value: stats?.properties_pending_approval ?? pendingProperties.length, icon: Clock },
  ]
  const platformMetrics = [
    { label: 'Users', value: Number(stats?.total_users || 0), color: 'bg-brand-800' },
    { label: 'Properties', value: properties.length, color: 'bg-emerald-500' },
    { label: 'Pending approvals', value: Number(stats?.properties_pending_approval ?? pendingProperties.length), color: 'bg-amber-400' },
  ]
  const maxMetric = Math.max(...platformMetrics.map(metric => metric.value), 1)

  return (
    <>
      <div className="mb-6">
        <p className="text-sm font-medium text-brand-800">Administration</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">Platform overview</h2>
        <p className="mt-1 text-sm text-muted">Platform activity and management tools.</p>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-[#e8eeeb] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-brand-800">
    { label: 'Registered users', value: stats?.total_users ?? 0, icon: Users },
    { label: 'Landlords', value: stats?.landlords ?? 0, icon: Building2 },
    { label: 'Tenants', value: stats?.tenants ?? 0, icon: UserCheck },
    { label: 'Listed properties', value: properties.length, icon: Building2 },
    { label: 'Pending reviews', value: stats?.properties_pending_approval ?? 0, icon: Clock },
  ]

  return (
    <>
      <PageHeading title="Administrator dashboard" description="Review property listings and manage tenants, landlords and platform activity." />

      {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="surface-card p-5">
            <div className="flex h-10 w-10 items-center justify-center bg-brand-50 text-brand-800">
              <Icon size={20} />
            </div>
            <p className="mt-4 text-sm text-muted">{label}</p>
            <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,0.9fr)]">
        <section className="rounded-2xl border border-[#e8eeeb] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-ink">Platform activity</h3>
              <p className="mt-1 text-sm text-muted">Current users, listings and items needing review.</p>
            </div>
            <Link to="/admin/users" className="text-sm font-semibold text-brand-800">Manage</Link>
          </div>
          <div className="mt-6 space-y-5">
            {platformMetrics.map(metric => (
              <div key={metric.label}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-600">{metric.label}</span>
                  <span className="font-semibold text-ink">{metric.value.toLocaleString()}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${metric.color}`}
                    style={{ width: `${Math.max((metric.value / maxMetric) * 100, metric.value ? 8 : 0)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap gap-3 border-t border-border pt-5">
            <Link to="/admin/users" className="btn btn-outline">Manage users</Link>
            <Link to="/admin/properties" className="btn btn-outline">Manage properties</Link>
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-[#e8eeeb] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-3 border-b border-border p-5">
            <div>
              <h3 className="font-semibold text-ink">Pending approvals</h3>
              <p className="mt-1 text-sm text-muted">Listings waiting for review.</p>
            </div>
            <Link to="/admin/properties" className="text-xs font-semibold text-brand-800">View all</Link>
          </div>
          {pendingProperties.length === 0 ? (
            <div className="p-6 text-sm text-muted">There are no pending property reviews.</div>
          ) : pendingProperties.slice(0, 4).map(property => (
            <div key={property.id} className="border-b border-border px-5 py-4 last:border-0">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{property.name}</p>
                  <p className="mt-1 truncate text-xs text-muted">
                    {property.landlord_name || property.landlord?.full_name || property.owner_name || 'Landlord'} · {property.location}
                  </p>
                </div>
                <StatusBadge tone="amber">{property.approval_status}</StatusBadge>
              </div>
              <div className="mt-3 flex gap-4">
      <div className="mt-7 grid gap-6 xl:grid-cols-[2fr_1fr]">
        <section className="surface-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-border p-5">
            <div>
              <h2 className="font-semibold text-ink">Pending property reviews</h2>
              <p className="mt-1 text-sm text-muted">Approve or reject listings submitted by landlords.</p>
            </div>
            <Link to="/admin/properties" className="text-sm font-semibold text-brand-800">
              All properties
            </Link>
          </div>

          {pendingProperties.length === 0 ? (
            <p className="p-6 text-sm text-muted">There are no pending property reviews.</p>
          ) : pendingProperties.slice(0, 5).map(property => (
            <div key={property.id} className="flex flex-col justify-between gap-3 border-b border-border px-5 py-4 last:border-0 sm:flex-row sm:items-center">
              <div>
                <p className="font-semibold text-ink">{property.name}</p>
                <p className="mt-1 text-sm text-muted">
                  {property.landlord_name || property.landlord?.full_name || property.owner_name || 'Landlord'} · {property.location}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <StatusBadge tone="amber">{property.approval_status}</StatusBadge>
                <button
                  type="button"
                  disabled={updating === property.id}
                  onClick={() => reviewProperty(property, 'approved')}
                  className="text-xs font-semibold text-green-700 hover:underline disabled:opacity-50"
                  className="text-sm font-medium text-green-700 underline disabled:opacity-50"
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={updating === property.id}
                  onClick={() => reviewProperty(property, 'rejected')}
                  className="text-xs font-semibold text-red-700 hover:underline disabled:opacity-50"
                  className="text-sm font-medium text-red-700 underline disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>

      <section className="mt-6 overflow-hidden rounded-2xl border border-[#e8eeeb] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.03)]">

        <section className="surface-card overflow-hidden">
          <div className="border-b border-border p-5">
            <h2 className="font-semibold text-ink">System management</h2>
            <p className="mt-1 text-sm text-muted">Open a complete list to manage accounts and listings.</p>
          </div>
          <div className="flex flex-col">
            <Link to="/admin/users" className="border-b border-border px-5 py-4 text-sm font-semibold text-brand-800 hover:bg-slate-50">
              Manage tenants and landlords
            </Link>
            <Link to="/admin/properties" className="px-5 py-4 text-sm font-semibold text-brand-800 hover:bg-slate-50">
              Manage all properties
            </Link>
          </div>
        </section>
      </div>

      <section className="surface-card mt-7 overflow-hidden">
        <div className="flex items-center justify-between border-b border-border p-5">
          <div>
            <h2 className="font-semibold text-ink">Recent property submissions</h2>
            <p className="mt-1 text-sm text-muted">The latest listings submitted to the platform.</p>
          </div>
          <Link to="/admin/properties" className="text-sm font-semibold text-brand-800">
            View all properties
          </Link>
        </div>

        {properties.length === 0 ? (
          <p className="p-6 text-sm text-muted">No property submissions found.</p>
        ) : properties.slice(0, 5).map(property => (
          <div key={property.id} className="flex flex-col justify-between gap-2 border-b border-border px-5 py-4 last:border-0 sm:flex-row">
            <div>
              <p className="font-semibold text-ink">{property.name}</p>
              <p className="mt-1 text-sm text-muted">
                {property.landlord_name || property.landlord?.full_name || property.owner_name || 'Landlord'} · {property.location}
              </p>
            </div>
            <StatusBadge tone={
              property.approval_status === 'approved' ? 'green' :
              property.approval_status === 'rejected' ? 'red' : 'amber'
            }>
              {property.approval_status}
            </StatusBadge>
          </div>
        ))}
      </section>
    </>
  )
}
