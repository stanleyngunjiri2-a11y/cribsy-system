import { useState } from 'react'
import PageHeading from '../../components/shared/PageHeading'
import StateMessage from '../../components/shared/StateMessage'
import StatusBadge from '../../components/shared/StatusBadge'
import SelectField from '../../components/shared/SelectField'
import Button from '../../components/shared/Button'
import { formatDate } from '../../utils/format'
import {
  allowedTransitions,
  categories,
  priorities,
  priorityTone,
  statuses,
  statusTone,
} from './maintenanceData'
import { useCribsyOps } from './CribsyOpsContext'

function LandlordMaintenancePage() {
  const {
    requests,
    caretakers,
    permissions,
    updateRequestStatus,
    assignCaretaker,
  } = useCribsyOps()

  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [actionError, setActionError] = useState('')

  const shown = requests.filter((r) => {
    if (statusFilter && r.status !== statusFilter) return false
    if (categoryFilter && r.category !== categoryFilter) return false
    if (priorityFilter && r.priority !== priorityFilter) return false
    return true
  })

  const selected = shown.find((r) => r.id === selectedId) || null
  const allowedNext = selected ? allowedTransitions[selected.status] || statuses : statuses

  function handleFilterChange(setter, value) {
    setter(value)
    setSelectedId(null)
    setActionError('')
  }

  function handleStatusChange(id, nextStatus) {
    const res = updateRequestStatus(id, nextStatus)
    setActionError(res.ok ? '' : res.error)
  }

  function handleCaretakerChange(id, caretakerId) {
    const res = assignCaretaker(id, caretakerId)
    setActionError(res.ok ? '' : res.error)
  }

  return (
    <>
      <PageHeading title="Maintenance requests" description="Review requests, assign caretakers, and manage lifecycle status." />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <SelectField
          id="statusFilter"
          label="Status"
          value={statusFilter}
          onChange={(e) => handleFilterChange(setStatusFilter, e.target.value)}
          options={[{ value: '', label: 'All statuses' }, ...statuses]}
        />
        <SelectField
          id="categoryFilter"
          label="Category"
          value={categoryFilter}
          onChange={(e) => handleFilterChange(setCategoryFilter, e.target.value)}
          options={[{ value: '', label: 'All categories' }, ...categories]}
        />
        <SelectField
          id="priorityFilter"
          label="Priority"
          value={priorityFilter}
          onChange={(e) => handleFilterChange(setPriorityFilter, e.target.value)}
          options={[{ value: '', label: 'All priorities' }, ...priorities]}
        />
      </div>

      {actionError && (
        <p role="alert" className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {actionError}
        </p>
      )}

      {shown.length === 0 ? (
        <StateMessage title="No requests" message="No requests match the active filters." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <ul className="flex flex-col gap-3">
            {shown.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(r.id)
                    setActionError('')
                  }}
                  className={`w-full rounded-lg border bg-white p-4 text-left ${
                    r.id === selectedId ? 'border-emerald-600' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium">{r.category} — {r.tenantName}</span>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge tone={priorityTone(r.priority)}>{r.priority}</StatusBadge>
                      <StatusBadge tone={statusTone(r.status)}>{r.status}</StatusBadge>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600">{r.propertyName}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-700">{r.description}</p>
                </button>
              </li>
            ))}
          </ul>

          <aside aria-live="polite" className="rounded-lg border border-slate-200 bg-white p-4">
            {selected ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold">{selected.category}</h2>
                  <StatusBadge tone={priorityTone(selected.priority)}>{selected.priority}</StatusBadge>
                </div>
                <p className="text-sm text-slate-600">{selected.tenantName} | {selected.propertyName}</p>
                <p className="text-xs text-slate-500">
                  Submitted {formatDate(selected.submittedOn)} | Updated {formatDate(selected.updatedOn)} | {selected.photos} photo(s)
                </p>
                <p className="mt-3 text-sm text-slate-700">{selected.description}</p>

                <div className="mt-4 max-w-xs">
                  <SelectField
                    id="status"
                    label="Lifecycle status"
                    value={selected.status}
                    onChange={(e) => handleStatusChange(selected.id, e.target.value)}
                    options={allowedNext}
                  />
                </div>

                {permissions.canAssignCaretaker && (
                  <div className="mt-3 max-w-xs">
                    <SelectField
                      id="caretaker"
                      label="Assigned caretaker"
                      value={selected.assignedCaretakerId || ''}
                      onChange={(e) => handleCaretakerChange(selected.id, e.target.value)}
                      options={[
                        { value: '', label: 'Unassigned' },
                        ...caretakers.map((c) => ({ value: c.id, label: c.name })),
                      ]}
                    />
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-2">
                  {permissions.canResolveRequest && selected.status !== 'Resolved' && (
                    <Button onClick={() => handleStatusChange(selected.id, 'Resolved')}>Mark as resolved</Button>
                  )}
                  {permissions.canRejectRequest && selected.status !== 'Rejected' && (
                    <Button variant="outline" onClick={() => handleStatusChange(selected.id, 'Rejected')}>Reject</Button>
                  )}
                </div>

                <div className="mt-5 border-t border-slate-100 pt-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Activity log</h3>
                  <ul className="mt-2 flex flex-col gap-1 text-xs text-slate-600">
                    {(selected.history || []).map((entry, idx) => (
                      <li key={`${entry.at}-${idx}`}>{entry.at}: {entry.text}</li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-600">Select a request to review it.</p>
            )}
          </aside>
        </div>
      )}
    </>
  )
}

export default LandlordMaintenancePage
