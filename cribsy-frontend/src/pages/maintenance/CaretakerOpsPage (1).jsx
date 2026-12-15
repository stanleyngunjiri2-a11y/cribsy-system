import { useState } from 'react'
import PageHeading from '../../components/shared/PageHeading'
import Button from '../../components/shared/Button'
import StatusBadge from '../../components/shared/StatusBadge'
import { statusTone } from './maintenanceData'
import { useCribsyOps } from './CribsyOpsContext'

function CaretakerOpsPage() {
  const {
    caretakers,
    requests,
    permissions,
    addCaretaker,
    assignCaretakerProperty,
    updateRequestStatus,
  } = useCribsyOps()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [propertyName, setPropertyName] = useState('')
  const [selectedCaretakerId, setSelectedCaretakerId] = useState(caretakers[0]?.id || '')
  const [extraProperty, setExtraProperty] = useState('')
  const [feedback, setFeedback] = useState('')

  function handleCreateCaretaker(e) {
    e.preventDefault()
    if (!name.trim() || !propertyName.trim()) {
      setFeedback('Enter caretaker name and initial property.')
      return
    }
    const res = addCaretaker({ name, email, phone, propertyName })
    if (!res.ok) {
      setFeedback(res.error)
      return
    }
    setName('')
    setEmail('')
    setPhone('')
    setPropertyName('')
    setSelectedCaretakerId(res.data.id)
    setFeedback(`Added caretaker ${res.data.name}.`)
  }

  function handleAssignProperty(e) {
    e.preventDefault()
    const res = assignCaretakerProperty(selectedCaretakerId, extraProperty)
    if (!res.ok) {
      setFeedback(res.error)
      return
    }
    setExtraProperty('')
    setFeedback('Property assigned to caretaker.')
  }

  return (
    <section className="flex flex-col gap-6">
      <PageHeading
        title="Caretaker operations & assignments"
        description="Manage caretaker accounts, property coverage, and assigned maintenance queues."
      />

      {feedback && (
        <p role="status" className="rounded-md bg-slate-100 p-3 text-sm text-slate-800">
          {feedback}
        </p>
      )}

      {permissions.canManageCaretakers && (
        <div className="grid gap-4 md:grid-cols-2">
          <form onSubmit={handleCreateCaretaker} className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">Create caretaker account</h2>
            <input
              type="text"
              placeholder="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Assigned property / unit"
              value={propertyName}
              onChange={(e) => setPropertyName(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            />
            <div>
              <Button type="submit">Add caretaker</Button>
            </div>
          </form>

          <form onSubmit={handleAssignProperty} className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold">Assign property to caretaker</h2>
            <select
              value={selectedCaretakerId}
              onChange={(e) => setSelectedCaretakerId(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            >
              {caretakers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Property or unit name"
              value={extraProperty}
              onChange={(e) => setExtraProperty(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            />
            <div>
              <Button type="submit" variant="outline">Assign property</Button>
            </div>
          </form>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {caretakers.map((ct) => {
          const assignedItems = requests.filter((r) => r.assignedCaretakerId === ct.id)
          return (
            <div key={ct.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{ct.name}</h3>
                <span className="text-xs text-slate-500">{assignedItems.length} assigned</span>
              </div>
              <p className="text-xs text-slate-600">{ct.email || 'No email'} | {ct.phone || 'No phone'}</p>
              <p className="mt-2 text-xs font-medium text-slate-700">Properties:</p>
              <ul className="mt-1 flex flex-wrap gap-1.5">
                {ct.propertyNames.map((prop) => (
                  <li key={prop} className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{prop}</li>
                ))}
              </ul>
              {assignedItems.length > 0 && (
                <ul className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
                  {assignedItems.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-2 text-xs">
                      <span>{item.category} — {item.propertyName}</span>
                      <div className="flex items-center gap-2">
                        <StatusBadge tone={statusTone(item.status)}>{item.status}</StatusBadge>
                        {permissions.canUpdateProgress && item.status !== 'Resolved' && (
                          <button
                            type="button"
                            onClick={() => updateRequestStatus(item.id, 'In progress', `Worked by ${ct.name}`)}
                            className="text-emerald-700 underline"
                          >
                            Start work
                          </button>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default CaretakerOpsPage
