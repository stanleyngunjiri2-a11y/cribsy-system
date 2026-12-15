export const ROLES = {
  TENANT: 'tenant',
  CARETAKER: 'caretaker',
  LANDLORD: 'landlord',
  ADMIN: 'admin',
}

export function normalizeRole(user) {
  const raw = (user?.role || user?.user_role || user?.accountType || ROLES.LANDLORD).toLowerCase()
  if (raw === 'property_manager' || raw === 'manager') return ROLES.LANDLORD
  if (Object.values(ROLES).includes(raw)) return raw
  return ROLES.LANDLORD
}

export function getPermissions(user) {
  const role = normalizeRole(user)
  const isStaff = role === ROLES.LANDLORD || role === ROLES.ADMIN

  return {
    role,
    canCreateRequest: role === ROLES.TENANT || isStaff,
    canViewAllRequests: isStaff,
    canViewAssignedRequests: role === ROLES.CARETAKER,
    canAssignCaretaker: isStaff,
    canRejectRequest: isStaff,
    canResolveRequest: isStaff || role === ROLES.CARETAKER,
    canUpdateProgress: isStaff || role === ROLES.CARETAKER,
    canManageCaretakers: isStaff,
    canPublishAnnouncement: isStaff,
    canViewReports: isStaff,
  }
}

export function scopeRequestsForUser(requests, user, caretakers = []) {
  const role = normalizeRole(user)
  if (role === ROLES.LANDLORD || role === ROLES.ADMIN) {
    return requests
  }

  if (role === ROLES.CARETAKER) {
    const profile = caretakers.find(
      (c) => c.id === user?.caretakerId || c.id === user?.id || c.email === user?.email
    )
    const managedProps = new Set(profile?.propertyNames || user?.propertyNames || [])
    return requests.filter(
      (r) =>
        r.assignedCaretakerId === profile?.id ||
        r.assignedCaretakerId === user?.id ||
        managedProps.has(r.propertyName)
    )
  }

  return requests.filter(
    (r) => r.tenantId === user?.id || r.tenantName === user?.name
  )
}
