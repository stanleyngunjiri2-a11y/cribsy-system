import { createContext, useContext, useMemo, useState } from 'react'
import { apiRequest } from './apiClient'
import {
  canTransitionStatus,
  computeMaintenanceMetrics,
  initialCaretakers,
  initialMaintenanceRequests,
} from './maintenanceData'

const CribsyOpsContext = createContext(null)

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export function CribsyOpsProvider({
  currentUser = { id: 1, name: 'Landlord', role: 'landlord' },
  useLiveApi = false,
  token = null,
  children,
}) {
  const [requests, setRequests] = useState(initialMaintenanceRequests)
  const [caretakers, setCaretakers] = useState(initialCaretakers)
  const [announcements, setAnnouncements] = useState([])
  const [notifications, setNotifications] = useState([])

  const role = (currentUser?.role || 'landlord').toLowerCase()
  const isStaff = role === 'landlord' || role === 'admin'
  const isCaretaker = role === 'caretaker'
  const isTenant = role === 'tenant'

  const permissions = useMemo(
    () => ({
      role,
      canCreateRequest: isTenant || isStaff,
      canAssignCaretaker: isStaff,
      canRejectRequest: isStaff,
      canResolveRequest: isStaff || isCaretaker,
      canUpdateProgress: isStaff || isCaretaker,
      canManageCaretakers: isStaff,
      canPublishAnnouncement: isStaff,
      canViewReports: isStaff,
    }),
    [role, isStaff, isCaretaker, isTenant]
  )

  const metrics = useMemo(
    () => computeMaintenanceMetrics(requests, caretakers),
    [requests, caretakers]
  )

  function pushNotification(eventType, message) {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        eventType,
        message,
        read: false,
      },
      ...prev,
    ])
  }

  async function createRequest({ propertyName, category, priority = 'Medium', description, photoUrls = [], photos = [] }) {
    if (!permissions.canCreateRequest) {
      return { ok: false, error: 'You are not allowed to create maintenance requests.' }
    }

    if (useLiveApi) {
      try {
        const created = await apiRequest('/tenant/maintenance', {
          method: 'POST',
          token,
          body: { category, priority, description, photo_urls: photoUrls },
        })
        setRequests((prev) => [created, ...prev])
        pushNotification('request.created', `Submitted ${category} request (${priority})`)
        return { ok: true, data: created }
      } catch (err) {
        return { ok: false, error: err.message }
      }
    }

    const now = todayIso()
    const newReq = {
      id: `mr-${Date.now()}`,
      propertyName,
      tenantName: currentUser?.name || 'Tenant',
      category,
      priority,
      description: description.trim(),
      status: 'Pending',
      assignedCaretakerId: null,
      submittedOn: now,
      updatedOn: now,
      resolvedOn: null,
      photos: photoUrls.length || photos.length || 0,
      history: [{ at: now, text: `Submitted by ${currentUser?.name || 'Tenant'}` }],
    }
    setRequests((prev) => [newReq, ...prev])
    pushNotification('request.created', `New ${priority} ${category} request at ${propertyName}`)
    return { ok: true, data: newReq }
  }

  async function updateRequestStatus(requestId, nextStatus, note = '') {
    if (nextStatus === 'Rejected' && !permissions.canRejectRequest) {
      return { ok: false, error: 'Caretakers cannot reject requests.' }
    }
    if (!permissions.canUpdateProgress) {
      return { ok: false, error: 'You do not have permission to update status.' }
    }

    const target = requests.find((r) => r.id === requestId)
    if (!target) return { ok: false, error: 'Request not found.' }
    if (!canTransitionStatus(target.status, nextStatus)) {
      return { ok: false, error: `Cannot change status from ${target.status} to ${nextStatus}.` }
    }

    if (useLiveApi && typeof requestId === 'number') {
      try {
        const updated = await apiRequest(`/landlord/maintenance/${requestId}`, {
          method: 'PATCH',
          token,
          body: { status: nextStatus, note },
        })
        setRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, ...updated } : r)))
        pushNotification('request.status_changed', `Request #${requestId} updated to ${nextStatus}`)
        return { ok: true }
      } catch (err) {
        return { ok: false, error: err.message }
      }
    }

    const now = todayIso()
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: nextStatus,
              updatedOn: now,
              resolvedOn: nextStatus === 'Resolved' ? now : nextStatus === 'In progress' ? null : r.resolvedOn,
              history: [
                ...(r.history || []),
                { at: now, text: `Status changed to ${nextStatus}${note ? ` (${note})` : ''}` },
              ],
            }
          : r
      )
    )
    pushNotification('request.status_changed', `Request ${requestId} is now ${nextStatus}`)
    return { ok: true }
  }

  async function assignCaretaker(requestId, caretakerId) {
    if (!permissions.canAssignCaretaker) {
      return { ok: false, error: 'Only landlords can assign caretakers.' }
    }
    const caretaker = caretakers.find((c) => String(c.id) === String(caretakerId))
    const label = caretaker ? caretaker.name : 'Unassigned'

    if (useLiveApi && typeof requestId === 'number') {
      try {
        await apiRequest(`/landlord/maintenance/${requestId}/assign`, {
          method: 'PATCH',
          token,
          body: { caretaker_id: caretakerId ? Number(caretakerId) : null },
        })
      } catch (err) {
        return { ok: false, error: err.message }
      }
    }

    const now = todayIso()
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              assignedCaretakerId: caretakerId || null,
              updatedOn: now,
              history: [...(r.history || []), { at: now, text: `Assigned to ${label}` }],
            }
          : r
      )
    )
    pushNotification('request.assigned', `Request ${requestId} assigned to ${label}`)
    return { ok: true }
  }

  async function publishAnnouncement({ title, message, propertyId = null, propertyName = 'All Properties' }) {
    if (!permissions.canPublishAnnouncement) {
      return { ok: false, error: 'Only landlords can publish announcements.' }
    }
    if (useLiveApi) {
      try {
        const res = await apiRequest('/landlord/announcements', {
          method: 'POST',
          token,
          body: { title, message, property_id: propertyId },
        })
        setAnnouncements((prev) => [{ id: `ann-${Date.now()}`, title, message, propertyName, ...res }, ...prev])
        pushNotification('announcement.published', `Announcement: ${title}`)
        return { ok: true }
      } catch (err) {
        return { ok: false, error: err.message }
      }
    }

    setAnnouncements((prev) => [
      { id: `ann-${Date.now()}`, title, message, propertyName, publishedOn: todayIso() },
      ...prev,
    ])
    pushNotification('announcement.published', `Announcement: ${title}`)
    return { ok: true }
  }

  const value = {
    currentUser,
    permissions,
    requests,
    caretakers,
    setCaretakers,
    announcements,
    notifications,
    unreadCount: notifications.filter((n) => !n.read).length,
    metrics,
    createRequest,
    updateRequestStatus,
    assignCaretaker,
    publishAnnouncement,
    markNotificationRead: (id) =>
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n))),
  }

  return <CribsyOpsContext.Provider value={value}>{children}</CribsyOpsContext.Provider>
}

export function useCribsyOps() {
  const ctx = useContext(CribsyOpsContext)
  if (!ctx) throw new Error('useCribsyOps must be used inside CribsyOpsProvider')
  return ctx
}
