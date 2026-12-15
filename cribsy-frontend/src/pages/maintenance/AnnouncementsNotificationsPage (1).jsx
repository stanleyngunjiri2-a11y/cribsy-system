import { useState } from 'react'
import PageHeading from '../../components/shared/PageHeading'
import Button from '../../components/shared/Button'
import StatusBadge from '../../components/shared/StatusBadge'
import { useCribsyOps } from './CribsyOpsContext'

function AnnouncementsNotificationsPage() {
  const {
    announcements,
    notifications,
    unreadCount,
    permissions,
    publishAnnouncement,
    markNotificationRead,
    markAllNotificationsRead,
  } = useCribsyOps()

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [audience, setAudience] = useState('all_tenants')
  const [propertyName, setPropertyName] = useState('All Properties')
  const [urgent, setUrgent] = useState(false)
  const [error, setError] = useState('')

  function handlePublish(e) {
    e.preventDefault()
    if (!title.trim() || !body.trim()) {
      setError('Both title and message body are required.')
      return
    }
    const res = publishAnnouncement({ title, body, audience, propertyName, urgent })
    if (!res.ok) {
      setError(res.error)
      return
    }
    setError('')
    setTitle('')
    setBody('')
    setUrgent(false)
  }

  return (
    <section className="flex flex-col gap-6">
      <PageHeading
        title="Announcements & event notifications"
        description="Broadcast property updates and track real-time workflow triggers."
      />

      {permissions.canPublishAnnouncement && (
        <form onSubmit={handlePublish} className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">Publish announcement</h2>
          {error && <p className="text-xs text-red-600">{error}</p>}
          <input
            type="text"
            placeholder="Announcement title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            placeholder="Message details for tenants or caretakers..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="all_tenants">All Tenants</option>
              <option value="property_tenants">Specific Property Tenants</option>
              <option value="caretakers">Caretakers</option>
              <option value="all">Everyone</option>
            </select>
            <input
              type="text"
              placeholder="Property scope (e.g. All Properties)"
              value={propertyName}
              onChange={(e) => setPropertyName(e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} />
            Mark as urgent notice
          </label>
          <div>
            <Button type="submit">Post announcement</Button>
          </div>
        </form>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-3">
          <h2 className="font-semibold">Announcements</h2>
          {announcements.map((a) => (
            <article key={a.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-medium">{a.title}</h3>
                {a.urgent && <StatusBadge tone="red">Urgent</StatusBadge>}
              </div>
              <p className="text-xs text-slate-500">{a.propertyName} | {a.audience} | {a.publishedOn}</p>
              <p className="mt-2 text-sm text-slate-700">{a.body}</p>
            </article>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Event notifications ({unreadCount} unread)</h2>
            {notifications.length > 0 && (
              <button type="button" onClick={markAllNotificationsRead} className="text-xs text-emerald-700 underline">
                Mark all read
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600">
              No triggered events yet. Creating, assigning, or updating a request or announcement generates an event here.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {notifications.map((n) => (
                <li
                  key={n.id}
                  className={`rounded-lg border p-3 text-sm ${
                    n.read ? 'border-slate-200 bg-white text-slate-600' : 'border-emerald-300 bg-emerald-50/40 text-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium uppercase text-slate-500">{n.eventType}</span>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="text-xs text-emerald-700 underline"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                  <p className="mt-1">{n.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}

export default AnnouncementsNotificationsPage
