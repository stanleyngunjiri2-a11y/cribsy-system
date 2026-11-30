import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  CreditCard,
  Home,
  Wrench,
} from 'lucide-react'
import { Home } from 'lucide-react'
import PageHeading from '../../components/shared/PageHeading'
import StatusBadge from '../../components/shared/StatusBadge'
import { formatDate, formatKES } from '../../utils/format'
import { tenantAPI } from '../../services/api'

function statusTone(status) {
  const value = String(status || '').toLowerCase()
  if (['paid', 'resolved'].includes(value)) return 'green'
  if (['pending', 'in_progress'].includes(value)) return 'amber'
  if (['overdue', 'rejected'].includes(value)) return 'red'
  return 'slate'
}

function TenantDashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    tenantAPI.dashboard()
      .then(result => {
        if (active) setData(result)
      })
      .catch(err => {
      .then((result) => {
        if (active) setData(result)
      })
      .catch((err) => {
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
    return <div className="rounded-2xl border border-border bg-white p-8 text-center text-sm text-muted">Loading your dashboard...</div>
  }

  if (error) {
    return (
      <div role="alert" className="rounded-2xl border border-red-200 bg-white p-6">
  if (loading) return <p className="p-6 text-sm text-slate-500">Loading your dashboard...</p>

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-white p-6">
        <h2 className="font-semibold text-red-700">Unable to load dashboard</h2>
        <p className="mt-2 text-sm text-slate-600">{error}</p>
      </div>
    )
  }

  const tenancy = data?.tenancy
  const property = tenancy?.property
  const payments = data?.recent_payments || []
  const maintenance = data?.maintenance_requests || []
  const latestPayment = payments[0]
  const nextPaymentDate = data?.next_payment_date || tenancy?.next_payment_date
  const recentActivity = [
    ...maintenance.slice(0, 3).map(item => ({
      id: `maintenance-${item.id}`,
      title: item.category || 'Maintenance request',
      description: item.description || 'Maintenance request submitted',
      date: item.created_at,
      icon: Wrench,
      tone: 'amber',
    })),
    ...payments.slice(0, 3).map(payment => ({
      id: `payment-${payment.id}`,
      title: 'Rent payment received',
      description: `${formatKES(payment.amount)} · ${String(payment.status || 'recorded').replaceAll('_', ' ')}`,
      date: payment.paid_on || payment.created_at,
      icon: CreditCard,
      tone: 'green',
    })),
  ]
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .slice(0, 4)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-800">Tenant workspace</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">Your tenancy overview</h2>
        <p className="mt-1 text-sm text-muted">Your home, rent and maintenance at a glance.</p>
      </div>

      <section aria-label="Tenancy summary" className="grid gap-4 md:grid-cols-3">
        <article className="flex items-center gap-4 rounded-2xl border border-[#e8eeeb] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-brand-800">
            <Home size={22} />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted">Your property</p>
            <p className="mt-1 truncate font-semibold text-ink">{property?.name || 'No active property'}</p>
            <p className="mt-1 truncate text-xs text-muted">{property?.location || 'Browse available homes'}</p>
          </div>
        </article>
        <article className="flex items-center gap-4 rounded-2xl border border-[#e8eeeb] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
            <CalendarDays size={22} />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted">Monthly rent</p>
            <p className="mt-1 truncate font-semibold text-ink">{tenancy ? formatKES(tenancy.monthly_rent) : 'Not assigned'}</p>
            <p className="mt-1 text-xs text-muted">{nextPaymentDate ? `Next payment: ${formatDate(nextPaymentDate)}` : 'Next payment date unavailable'}</p>
          </div>
        </article>
        <article className="flex items-center gap-4 rounded-2xl border border-[#e8eeeb] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Wrench size={22} />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-muted">Open requests</p>
            <p className="mt-1 font-semibold text-ink">{maintenance.filter(item => !['resolved', 'closed'].includes(String(item.status).toLowerCase())).length}</p>
            <Link to="/tenant/maintenance" className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand-800">
              View maintenance <ArrowRight size={13} />
            </Link>
          </div>
        </article>
      </section>

      {!tenancy && (
        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h3 className="font-semibold text-ink">No active tenancy found</h3>
            <p className="mt-1 text-sm text-slate-600">Your rent and property information will appear once a landlord assigns you a home.</p>
          </div>
          <Link to="/properties" className="btn btn-primary shrink-0">Browse properties <ArrowRight size={16} /></Link>
        </section>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <section className="overflow-hidden rounded-2xl border border-[#e8eeeb] bg-white shadow-[0_3px_14px_rgba(15,23,42,0.03)]">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-5 sm:px-6">
            <div>
              <h3 className="font-semibold text-ink">Rent payment status</h3>
              <p className="mt-1 text-sm text-muted">Your latest rent record.</p>
            </div>
            {latestPayment && <StatusBadge tone={statusTone(latestPayment.status)}>{latestPayment.status}</StatusBadge>}
          </div>
          <div className="p-5 sm:p-6">
            {latestPayment ? (
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${
                  statusTone(latestPayment.status) === 'green' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {statusTone(latestPayment.status) === 'green' ? <CheckCircle2 size={28} /> : <CircleAlert size={27} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xl font-bold text-ink">{formatKES(latestPayment.amount)}</p>
                  <p className="mt-1 text-sm text-muted">
                    {latestPayment.paid_on ? `Recorded ${formatDate(latestPayment.paid_on)}` : 'Latest rent record'}
                  </p>
                  <Link to="/tenant/rent-history" className="mt-4 inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-ink hover:bg-slate-200">
                    View payment details <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="py-5 text-center sm:py-8">
                <CreditCard size={30} className="mx-auto text-slate-300" />
                <p className="mt-3 text-sm text-muted">No payment records available yet.</p>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e8eeeb] bg-white p-5 shadow-[0_3px_14px_rgba(15,23,42,0.03)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-ink">Recent activity</h3>
              <p className="mt-1 text-sm text-muted">Your latest rent and maintenance updates.</p>
            </div>
            <Link to="/tenant/maintenance" aria-label="View maintenance" className="text-brand-800"><ArrowRight size={18} /></Link>
          </div>
          {recentActivity.length ? (
            <ul className="mt-4 divide-y divide-border">
              {recentActivity.map(({ id, title, description, icon: Icon, tone }) => (
                <li key={id} className="flex gap-3 py-4 first:pt-1 last:pb-1">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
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
            <p className="py-8 text-center text-sm text-muted">No recent activity to show.</p>
          )}
        </section>
      </div>

      {tenancy && (
        <section className="grid overflow-hidden rounded-2xl border border-[#e8eeeb] bg-white md:grid-cols-[1.1fr_0.9fr]">
          <div className="relative min-h-52">
            {property?.image_url ? (
              <img src={property.image_url} alt={property.name || 'Your rental property'} className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="property-preview h-full min-h-52">
                <span className="property-preview-building" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="flex flex-col justify-center p-5 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-800">Your home</p>
            <h3 className="mt-2 text-xl font-semibold text-ink">{property?.name || 'Your rental property'}</h3>
            <p className="mt-1 text-sm text-muted">{property?.location || 'Location unavailable'}</p>
            <Link to="/tenant/profile" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-800">
              View tenancy <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      )}
    </div>

  return (
    <>
      <PageHeading
        title="Welcome back"
        description="Your home, rent and maintenance at a glance."
      />

      {!tenancy ? (
        <section className="rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="font-semibold">No active tenancy found</h2>
          <p className="mt-2 text-sm text-slate-600">
            Your property and rent information will appear here once a landlord assigns you to a property.
          </p>
          <Link to="/properties" className="mt-4 inline-block text-sm text-emerald-700 underline">
            Browse properties
          </Link>
        </section>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          <section className="overflow-hidden rounded-lg border border-slate-200 bg-white lg:col-span-2">
            <div role="img" aria-label={`Photo of ${property?.name || 'your property'}`}
              className="flex h-40 items-center justify-center overflow-hidden bg-emerald-50 text-emerald-700">
              {property?.image_url ? (
                <img src={property.image_url} alt={property.name} className="h-full w-full object-cover" />
              ) : (
                <Home size={36} />
              )}
            </div>

            <div className="p-4">
              <h2 className="text-lg font-semibold">{property?.name || 'Your property'}</h2>
              <p className="text-sm text-slate-600">{property?.location || 'Location unavailable'}</p>

              <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                <div>
                  <dt className="text-slate-500">Monthly rent</dt>
                  <dd className="font-semibold text-emerald-800">{formatKES(tenancy.monthly_rent)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Lease starts</dt>
                  <dd className="font-medium">{formatDate(tenancy.start_date)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Lease ends</dt>
                  <dd className="font-medium">{formatDate(tenancy.end_date)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Landlord</dt>
                  <dd className="font-medium">{property?.landlord_name || 'Not available'}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">Maintenance requests</h2>

            {maintenance.length ? (
              <ul className="mt-3 flex flex-col gap-3">
                {maintenance.slice(0, 4).map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-2 text-sm">
                    <span>{item.category}</span>
                    <StatusBadge tone={statusTone(item.status)}>{item.status}</StatusBadge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500">You have no maintenance requests.</p>
            )}

            <Link to="/tenant/maintenance/new" className="mt-4 inline-block text-sm text-emerald-700 underline">
              Report an issue
            </Link>
          </section>
        </div>
      )}

      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent rent records</h2>
          <Link to="/tenant/rent-history" className="text-sm text-emerald-700 underline">
            View all
          </Link>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2">Amount</th>
                <th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.length ? payments.slice(0, 3).map((payment) => (
                <tr key={payment.id} className="border-t border-slate-100">
                  <td className="px-4 py-2">{formatDate(payment.paid_on)}</td>
                  <td className="px-4 py-2">{formatKES(payment.amount)}</td>
                  <td className="px-4 py-2">
                    <StatusBadge tone={statusTone(payment.status)}>{payment.status}</StatusBadge>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="3" className="px-4 py-6 text-center text-slate-500">
                    No payment records available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

export default TenantDashboardPage
