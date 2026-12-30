import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Banknote,
  CalendarDays,
  CircleDollarSign,
  FileText,
  Plus,
  Receipt,
  RefreshCw,
  Wallet,
} from 'lucide-react'
import PageHeading from '../../components/shared/PageHeading'
import StatusBadge from '../../components/shared/StatusBadge'
import { landlordAPI } from '../../services/api'

const today = new Date()
const localDate = date => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
const initialPeriod = {
  from: localDate(new Date(today.getFullYear(), today.getMonth(), 1)),
  to: localDate(today),
}

const money = value => {
  if (value === null || value === undefined || value === '') return '—'
  const amount = Number(value)
  return Number.isFinite(amount)
    ? `KES ${amount.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '—'
}

const dateLabel = value => {
  if (!value) return '—'
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('en-KE', { dateStyle: 'medium' }).format(date)
}

function getList(data, name) {
  if (Array.isArray(data)) return data
  if (Array.isArray(data?.items)) return data.items
  throw new Error(`The server returned an invalid ${name} response.`)
}

function getSummary(data) {
  const fields = [
    'total_invoiced',
    'total_collected',
    'outstanding_balance',
    'overdue_balance',
    'total_expenses',
    'net_income',
  ]
  if (!data || typeof data !== 'object' || fields.some(field =>
    data[field] === null || data[field] === undefined || !Number.isFinite(Number(data[field]))
  )) {
    throw new Error('The server returned an invalid financial summary.')
  }
  return data
}

function statusTone(status) {
  if (['paid', 'active'].includes(String(status).toLowerCase())) return 'green'
  if (['overdue', 'past_due'].includes(String(status).toLowerCase())) return 'red'
  if (['partial', 'partially_paid', 'pending'].includes(String(status).toLowerCase())) return 'amber'
  return 'slate'
}

function PropertyName({ item }) {
  return item.property?.name || item.property_name || 'Property'
}

async function fetchFinancialData(periodQuery) {
  const [summaryData, scheduleData, invoiceData, expenseData, propertyData] = await Promise.all([
    landlordAPI.financialSummary(periodQuery),
    landlordAPI.rentSchedules(),
    landlordAPI.invoices(periodQuery),
    landlordAPI.expenses(periodQuery),
    landlordAPI.properties(),
  ])
  return {
    summary: getSummary(summaryData),
    schedules: getList(scheduleData, 'rent schedules'),
    invoices: getList(invoiceData, 'invoices'),
    expenses: getList(expenseData, 'expenses'),
    properties: getList(propertyData, 'properties'),
  }
}

function SummaryCard({ label, value, icon: Icon, tone }) {
  const colors = {
    green: 'bg-emerald-50 text-brand-800',
    blue: 'bg-sky-50 text-sky-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-rose-50 text-rose-700',
  }

  return (
    <article className="surface-card p-5">
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${colors[tone]}`}>
        <Icon size={20} />
      </span>
      <p className="mt-4 text-sm text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl">{money(value)}</p>
    </article>
  )
}

function EmptyState({ icon: Icon, children }) {
  return (
    <div className="px-5 py-12 text-center">
      <Icon size={28} className="mx-auto text-slate-300" />
      <p className="mt-3 text-sm text-muted">{children}</p>
    </div>
  )
}

function LandlordFinancesPage() {
  const [period, setPeriod] = useState(initialPeriod)
  const [tab, setTab] = useState('invoices')
  const [summary, setSummary] = useState(null)
  const [schedules, setSchedules] = useState([])
  const [invoices, setInvoices] = useState([])
  const [expenses, setExpenses] = useState([])
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [showScheduleForm, setShowScheduleForm] = useState(false)
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [scheduleForm, setScheduleForm] = useState({
    property_id: '',
    amount: '',
    frequency: 'monthly',
    start_date: '',
    due_day: '1',
    end_date: '',
  })
  const [expenseForm, setExpenseForm] = useState({
    property_id: '',
    category: 'maintenance',
    amount: '',
    expense_date: localDate(today),
    description: '',
  })

  const periodQuery = useMemo(() => ({ from: period.from, to: period.to }), [period])

  const applyFinancialData = useCallback(data => {
    setSummary(data.summary)
    setSchedules(data.schedules)
    setInvoices(data.invoices)
    setExpenses(data.expenses)
    setProperties(data.properties)
  }, [])

  const loadData = useCallback(async () => {
    setError('')
    setRefreshing(true)
    try {
      applyFinancialData(await fetchFinancialData(periodQuery))
    } catch (err) {
      setError(err.message || 'Unable to load financial information.')
    } finally {
      setRefreshing(false)
    }
  }, [applyFinancialData, periodQuery])

  useEffect(() => {
    let active = true
    fetchFinancialData(periodQuery)
      .then(data => {
        if (active) {
          applyFinancialData(data)
          setError('')
        }
      })
      .catch(err => {
        if (active) setError(err.message || 'Unable to load financial information.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [applyFinancialData, periodQuery])

  function updatePeriod(field, value) {
    setError('')
    setLoading(true)
    setPeriod(current => ({ ...current, [field]: value }))
  }

  function updateForm(setForm, event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }))
    setFormError('')
    setSuccess('')
  }

  async function submitSchedule(event) {
    event.preventDefault()
    setFormError('')
    setSuccess('')

    const amount = Number(scheduleForm.amount)
    const dueDay = Number(scheduleForm.due_day)
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError('Enter a rent amount greater than zero.')
      return
    }
    if (scheduleForm.frequency === 'monthly' && (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 28)) {
      setFormError('For monthly rent, choose a due day from 1 to 28.')
      return
    }
    if (scheduleForm.end_date && scheduleForm.end_date < scheduleForm.start_date) {
      setFormError('The schedule end date must be on or after its start date.')
      return
    }

    setSubmitting(true)
    try {
      await landlordAPI.createRentSchedule({
        property_id: Number(scheduleForm.property_id),
        amount,
        frequency: scheduleForm.frequency,
        start_date: scheduleForm.start_date,
        due_day: scheduleForm.frequency === 'monthly' ? dueDay : null,
        end_date: scheduleForm.end_date || null,
      })
      setShowScheduleForm(false)
      setScheduleForm(current => ({ ...current, amount: '', start_date: '', end_date: '' }))
      setSuccess('Rent schedule created. Invoices will be generated according to its schedule.')
      await loadData()
    } catch (err) {
      setFormError(err.message || 'Unable to create the rent schedule.')
    } finally {
      setSubmitting(false)
    }
  }

  async function submitExpense(event) {
    event.preventDefault()
    setFormError('')
    setSuccess('')

    const amount = Number(expenseForm.amount)
    if (!Number.isFinite(amount) || amount <= 0) {
      setFormError('Enter an expense amount greater than zero.')
      return
    }

    setSubmitting(true)
    try {
      await landlordAPI.createExpense({
        property_id: expenseForm.property_id ? Number(expenseForm.property_id) : null,
        category: expenseForm.category,
        amount,
        expense_date: expenseForm.expense_date,
        description: expenseForm.description.trim(),
      })
      setShowExpenseForm(false)
      setExpenseForm(current => ({
        ...current,
        amount: '',
        description: '',
        expense_date: localDate(new Date()),
      }))
      setSuccess('Expense recorded.')
      await loadData()
    } catch (err) {
      setFormError(err.message || 'Unable to record the expense.')
    } finally {
      setSubmitting(false)
    }
  }

  const tabs = [
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'schedules', label: 'Rent schedules', icon: CalendarDays },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <PageHeading
          title="Rent & finances"
          description="Manage recurring rent, review invoices, and track property expenses."
        />
        <button
          type="button"
          onClick={loadData}
          disabled={loading || refreshing}
          className="btn btn-outline self-start sm:self-auto"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <section className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-ink">Reporting period</h2>
          <p className="mt-1 text-xs text-muted">Summary, invoices, and expenses use these dates.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="form-label">
            From
            <input
              type="date"
              className="form-control mt-1"
              value={period.from}
              max={period.to}
              onChange={event => updatePeriod('from', event.target.value)}
            />
          </label>
          <label className="form-label">
            To
            <input
              type="date"
              className="form-control mt-1"
              value={period.to}
              min={period.from}
              max={localDate(today)}
              onChange={event => updatePeriod('to', event.target.value)}
            />
          </label>
        </div>
      </section>

      {error && (
        <div role="alert" className="surface-card flex flex-col gap-3 border-red-200 p-5 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{error}</span>
          <button type="button" onClick={loadData} className="btn btn-outline self-start sm:self-auto">
            Try again
          </button>
        </div>
      )}

      {success && <p role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">{success}</p>}
      {formError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{formError}</p>}

      {loading ? (
        <div className="surface-card p-8 text-center text-muted">Loading financial information...</div>
      ) : !error ? (
        <>
          <section aria-label="Financial summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <SummaryCard label="Rent invoiced" value={summary?.total_invoiced} icon={FileText} tone="blue" />
            <SummaryCard label="Rent collected" value={summary?.total_collected} icon={Banknote} tone="green" />
            <SummaryCard label="Outstanding balance" value={summary?.outstanding_balance} icon={Wallet} tone="amber" />
            <SummaryCard label="Overdue rent" value={summary?.overdue_balance} icon={CircleDollarSign} tone="red" />
            <SummaryCard label="Expenses" value={summary?.total_expenses} icon={Receipt} tone="amber" />
            <SummaryCard label="Net income" value={summary?.net_income} icon={CircleDollarSign} tone="green" />
          </section>

          <section className="surface-card overflow-hidden">
            <div role="tablist" aria-label="Financial records" className="flex overflow-x-auto border-b border-border">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => { setTab(id); setFormError(''); setSuccess('') }}
                  className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-sm font-semibold ${
                    tab === id ? 'border-brand-800 text-brand-800' : 'border-transparent text-muted hover:text-ink'
                  }`}
                >
                  <Icon size={17} /> {label}
                </button>
              ))}
            </div>

            {tab === 'invoices' && (
              <div role="tabpanel">
                <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div>
                    <h2 className="font-semibold text-ink">Rent invoices</h2>
                    <p className="mt-1 text-sm text-muted">Invoices generated from your recurring rent schedules.</p>
                  </div>
                </div>
                {invoices.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                      <thead className="bg-slate-50 text-muted">
                        <tr>
                          <th className="px-5 py-3 font-medium">Tenant / property</th>
                          <th className="px-5 py-3 font-medium">Billing period</th>
                          <th className="px-5 py-3 font-medium">Due date</th>
                          <th className="px-5 py-3 font-medium">Amount</th>
                          <th className="px-5 py-3 font-medium">Balance</th>
                          <th className="px-5 py-3 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoices.map(invoice => (
                          <tr key={invoice.id} className="border-t border-border">
                            <td className="px-5 py-4">
                              <p className="font-semibold text-ink">{invoice.tenant?.full_name || invoice.tenant_name || 'Tenant'}</p>
                              <p className="mt-1 text-xs text-muted"><PropertyName item={invoice} /></p>
                            </td>
                            <td className="px-5 py-4 text-slate-600">
                              {dateLabel(invoice.period_start)} – {dateLabel(invoice.period_end)}
                            </td>
                            <td className="px-5 py-4 text-slate-600">{dateLabel(invoice.due_date)}</td>
                            <td className="px-5 py-4 font-medium text-ink">{money(invoice.amount ?? invoice.total_amount)}</td>
                            <td className="px-5 py-4 font-medium text-ink">{money(invoice.balance ?? invoice.outstanding_balance)}</td>
                            <td className="px-5 py-4">
                              <StatusBadge tone={statusTone(invoice.status)}>{invoice.status || 'Unknown'}</StatusBadge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <EmptyState icon={FileText}>No invoices found for this reporting period.</EmptyState>}
              </div>
            )}

            {tab === 'schedules' && (
              <div role="tabpanel">
                <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div>
                    <h2 className="font-semibold text-ink">Recurring rent schedules</h2>
                    <p className="mt-1 text-sm text-muted">Invoices are created automatically according to each schedule.</p>
                  </div>
                  <button type="button" onClick={() => { setShowScheduleForm(value => !value); setFormError('') }} className="btn btn-primary">
                    <Plus size={16} /> {showScheduleForm ? 'Cancel' : 'New schedule'}
                  </button>
                </div>
                {showScheduleForm && (
                  <form onSubmit={submitSchedule} className="grid gap-4 border-y border-border bg-slate-50 p-5 sm:grid-cols-2 xl:grid-cols-3">
                    <label className="form-label">
                      Property *
                      <select
                        name="property_id"
                        required
                        value={scheduleForm.property_id}
                        onChange={event => updateForm(setScheduleForm, event)}
                        className="form-control mt-2"
                      >
                        <option value="">Select a property</option>
                        {properties.map(property => (
                          <option key={property.id} value={property.id}>{property.name || property.location}</option>
                        ))}
                      </select>
                    </label>
                    <label className="form-label">
                      Rent amount (KES) *
                      <input name="amount" type="number" min="0.01" step="0.01" required value={scheduleForm.amount} onChange={event => updateForm(setScheduleForm, event)} className="form-control mt-2" />
                    </label>
                    <label className="form-label">
                      Billing frequency *
                      <select name="frequency" value={scheduleForm.frequency} onChange={event => updateForm(setScheduleForm, event)} className="form-control mt-2">
                        <option value="monthly">Monthly</option>
                        <option value="weekly">Weekly</option>
                        <option value="quarterly">Quarterly</option>
                        <option value="annually">Annually</option>
                      </select>
                    </label>
                    <label className="form-label">
                      First billing date *
                      <input name="start_date" type="date" required value={scheduleForm.start_date} onChange={event => updateForm(setScheduleForm, event)} className="form-control mt-2" />
                    </label>
                    {scheduleForm.frequency === 'monthly' && (
                      <label className="form-label">
                        Due day of month *
                        <input name="due_day" type="number" min="1" max="28" required value={scheduleForm.due_day} onChange={event => updateForm(setScheduleForm, event)} className="form-control mt-2" />
                        <span className="mt-1 block text-xs font-normal text-muted">Choose 1–28 to keep monthly due dates valid in every month.</span>
                      </label>
                    )}
                    <label className="form-label">
                      End date (optional)
                      <input name="end_date" type="date" min={scheduleForm.start_date || undefined} value={scheduleForm.end_date} onChange={event => updateForm(setScheduleForm, event)} className="form-control mt-2" />
                    </label>
                    <div className="flex items-end">
                      <button type="submit" disabled={submitting || !properties.length} className="btn btn-primary">
                        {submitting ? 'Saving...' : 'Create schedule'}
                      </button>
                    </div>
                  </form>
                )}
                {schedules.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-sm">
                      <thead className="bg-slate-50 text-muted">
                        <tr>
                          <th className="px-5 py-3 font-medium">Property</th>
                          <th className="px-5 py-3 font-medium">Rent</th>
                          <th className="px-5 py-3 font-medium">Frequency</th>
                          <th className="px-5 py-3 font-medium">Starts</th>
                          <th className="px-5 py-3 font-medium">Ends</th>
                          <th className="px-5 py-3 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schedules.map(schedule => (
                          <tr key={schedule.id} className="border-t border-border">
                            <td className="px-5 py-4 font-semibold text-ink"><PropertyName item={schedule} /></td>
                            <td className="px-5 py-4">{money(schedule.amount ?? schedule.rent_amount)}</td>
                            <td className="px-5 py-4 capitalize">{schedule.frequency || 'Unknown'}</td>
                            <td className="px-5 py-4">{dateLabel(schedule.start_date)}</td>
                            <td className="px-5 py-4">{dateLabel(schedule.end_date)}</td>
                            <td className="px-5 py-4"><StatusBadge tone={statusTone(schedule.status)}>{schedule.status || 'Unknown'}</StatusBadge></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <EmptyState icon={CalendarDays}>No rent schedules yet. Create one to start recurring invoice generation.</EmptyState>}
              </div>
            )}

            {tab === 'expenses' && (
              <div role="tabpanel">
                <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div>
                    <h2 className="font-semibold text-ink">Property expenses</h2>
                    <p className="mt-1 text-sm text-muted">Record costs and include them in your financial reports.</p>
                  </div>
                  <button type="button" onClick={() => { setShowExpenseForm(value => !value); setFormError('') }} className="btn btn-primary">
                    <Plus size={16} /> {showExpenseForm ? 'Cancel' : 'Record expense'}
                  </button>
                </div>
                {showExpenseForm && (
                  <form onSubmit={submitExpense} className="grid gap-4 border-y border-border bg-slate-50 p-5 sm:grid-cols-2 xl:grid-cols-3">
                    <label className="form-label">
                      Property
                      <select name="property_id" value={expenseForm.property_id} onChange={event => updateForm(setExpenseForm, event)} className="form-control mt-2">
                        <option value="">General / not property-specific</option>
                        {properties.map(property => (
                          <option key={property.id} value={property.id}>{property.name || property.location}</option>
                        ))}
                      </select>
                    </label>
                    <label className="form-label">
                      Category *
                      <select name="category" required value={expenseForm.category} onChange={event => updateForm(setExpenseForm, event)} className="form-control mt-2">
                        <option value="maintenance">Maintenance</option>
                        <option value="repairs">Repairs</option>
                        <option value="utilities">Utilities</option>
                        <option value="taxes">Taxes</option>
                        <option value="insurance">Insurance</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                    <label className="form-label">
                      Amount (KES) *
                      <input name="amount" type="number" min="0.01" step="0.01" required value={expenseForm.amount} onChange={event => updateForm(setExpenseForm, event)} className="form-control mt-2" />
                    </label>
                    <label className="form-label">
                      Expense date *
                      <input name="expense_date" type="date" required value={expenseForm.expense_date} onChange={event => updateForm(setExpenseForm, event)} className="form-control mt-2" />
                    </label>
                    <label className="form-label sm:col-span-2">
                      Description *
                      <input name="description" required maxLength="300" value={expenseForm.description} onChange={event => updateForm(setExpenseForm, event)} className="form-control mt-2" placeholder="What was this expense for?" />
                    </label>
                    <div className="flex items-end">
                      <button type="submit" disabled={submitting} className="btn btn-primary">
                        {submitting ? 'Saving...' : 'Save expense'}
                      </button>
                    </div>
                  </form>
                )}
                {expenses.length ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-sm">
                      <thead className="bg-slate-50 text-muted">
                        <tr>
                          <th className="px-5 py-3 font-medium">Date</th>
                          <th className="px-5 py-3 font-medium">Property</th>
                          <th className="px-5 py-3 font-medium">Category</th>
                          <th className="px-5 py-3 font-medium">Description</th>
                          <th className="px-5 py-3 text-right font-medium">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {expenses.map(expense => (
                          <tr key={expense.id} className="border-t border-border">
                            <td className="px-5 py-4">{dateLabel(expense.expense_date)}</td>
                            <td className="px-5 py-4"><PropertyName item={expense} /></td>
                            <td className="px-5 py-4 capitalize">{String(expense.category || 'Other').replaceAll('_', ' ')}</td>
                            <td className="px-5 py-4 text-slate-600">{expense.description || '—'}</td>
                            <td className="px-5 py-4 text-right font-semibold text-ink">{money(expense.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : <EmptyState icon={Receipt}>No expenses found for this reporting period.</EmptyState>}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}

export default LandlordFinancesPage
