export const categories = [
  'Plumbing',
  'Electrical',
  'Appliances',
  'Doors and locks',
  'Pests',
  'Structural',
  'Other',
]

export const priorities = ['Low', 'Medium', 'High', 'Urgent']

export const statuses = ['Pending', 'In progress', 'Resolved', 'Rejected']

export const allowedTransitions = {
  Pending: ['Pending', 'In progress', 'Rejected'],
  'In progress': ['In progress', 'Resolved', 'Pending', 'Rejected'],
  Resolved: ['Resolved', 'In progress'],
  Rejected: ['Rejected', 'Pending'],
}

export const initialCaretakers = [
  {
    id: 'ct1',
    name: 'David Mwangi',
    email: 'david.mwangi@cribsy.local',
    propertyNames: ['Greenview Apartments, Unit A2'],
  },
  {
    id: 'ct2',
    name: 'Grace Akinyi',
    email: 'grace.akinyi@cribsy.local',
    propertyNames: ['Oak Residence, Unit 4', 'Sunrise Family Home'],
  },
]

export const initialMaintenanceRequests = [
  {
    id: 'mr1',
    propertyName: 'Greenview Apartments, Unit A2',
    tenantName: 'Jane Wanjiku',
    category: 'Plumbing',
    priority: 'High',
    description: 'The kitchen tap has been leaking for three days and the cabinet below is getting wet.',
    status: 'In progress',
    assignedCaretakerId: 'ct1',
    submittedOn: '2026-11-04',
    updatedOn: '2026-11-05',
    resolvedOn: null,
    photos: 2,
    history: [
      { at: '2026-11-04', text: 'Submitted by Jane Wanjiku' },
      { at: '2026-11-05', text: 'Assigned to David Mwangi and marked In progress' },
    ],
  },
  {
    id: 'mr2',
    propertyName: 'Oak Residence, Unit 4',
    tenantName: 'Brian Otieno',
    category: 'Doors and locks',
    priority: 'Urgent',
    description: 'The balcony door lock is broken and the door cannot be secured.',
    status: 'Pending',
    assignedCaretakerId: null,
    submittedOn: '2026-11-06',
    updatedOn: '2026-11-06',
    resolvedOn: null,
    photos: 1,
    history: [{ at: '2026-11-06', text: 'Submitted by Brian Otieno' }],
  },
  {
    id: 'mr3',
    propertyName: 'Sunrise Family Home',
    tenantName: 'Mercy Chebet',
    category: 'Plumbing',
    priority: 'Medium',
    description: 'The drain in the garden is blocked after the rains.',
    status: 'Pending',
    assignedCaretakerId: 'ct2',
    submittedOn: '2026-11-07',
    updatedOn: '2026-11-07',
    resolvedOn: null,
    photos: 0,
    history: [
      { at: '2026-11-07', text: 'Submitted by Mercy Chebet' },
      { at: '2026-11-07', text: 'Assigned to Grace Akinyi' },
    ],
  },
  {
    id: 'mr4',
    propertyName: 'Greenview Apartments, Unit A2',
    tenantName: 'Jane Wanjiku',
    category: 'Electrical',
    priority: 'Low',
    description: 'The hallway light does not switch on.',
    status: 'Resolved',
    assignedCaretakerId: 'ct1',
    submittedOn: '2026-10-20',
    updatedOn: '2026-10-22',
    resolvedOn: '2026-10-22',
    photos: 0,
    history: [
      { at: '2026-10-20', text: 'Submitted by Jane Wanjiku' },
      { at: '2026-10-22', text: 'Marked Resolved' },
    ],
  },
  {
    id: 'mr5',
    propertyName: 'Oak Residence, Unit 4',
    tenantName: 'Brian Otieno',
    category: 'Other',
    priority: 'Low',
    description: 'Request to repaint the whole apartment.',
    status: 'Rejected',
    assignedCaretakerId: null,
    submittedOn: '2026-10-12',
    updatedOn: '2026-10-13',
    resolvedOn: null,
    photos: 0,
    history: [
      { at: '2026-10-12', text: 'Submitted by Brian Otieno' },
      { at: '2026-10-13', text: 'Marked Rejected' },
    ],
  },
]

export function statusTone(status) {
  if (status === 'Resolved') return 'green'
  if (status === 'In progress') return 'blue'
  if (status === 'Pending') return 'amber'
  if (status === 'Rejected') return 'red'
  return 'slate'
}

export function priorityTone(priority) {
  if (priority === 'Urgent') return 'red'
  if (priority === 'High') return 'amber'
  if (priority === 'Medium') return 'blue'
  return 'slate'
}

export function canTransitionStatus(currentStatus, nextStatus) {
  if (currentStatus === nextStatus) return true
  const allowed = allowedTransitions[currentStatus] || []
  return allowed.includes(nextStatus)
}

export function computeMaintenanceMetrics(requests, caretakers = []) {
  const byStatus = statuses.reduce((acc, s) => ({ ...acc, [s]: 0 }), {})
  const byCategory = {}
  const byProperty = {}
  const byCaretaker = {}

  for (const ct of caretakers) {
    byCaretaker[ct.id] = { name: ct.name, openAssigned: 0, resolvedAssigned: 0 }
  }

  let urgentOpen = 0
  let totalResolutionDays = 0
  let resolvedCount = 0

  for (const r of requests) {
    byStatus[r.status] = (byStatus[r.status] || 0) + 1
    byCategory[r.category] = (byCategory[r.category] || 0) + 1
    byProperty[r.propertyName] = (byProperty[r.propertyName] || 0) + 1

    const isOpen = r.status === 'Pending' || r.status === 'In progress'
    if (isOpen && (r.priority === 'Urgent' || r.priority === 'High')) {
      urgentOpen += 1
    }

    if (r.assignedCaretakerId && byCaretaker[r.assignedCaretakerId]) {
      if (isOpen) byCaretaker[r.assignedCaretakerId].openAssigned += 1
      if (r.status === 'Resolved') byCaretaker[r.assignedCaretakerId].resolvedAssigned += 1
    }

    if (r.status === 'Resolved' && r.submittedOn && r.resolvedOn) {
      const start = new Date(r.submittedOn).getTime()
      const end = new Date(r.resolvedOn).getTime()
      if (!Number.isNaN(start) && !Number.isNaN(end) && end >= start) {
        totalResolutionDays += Math.round((end - start) / (1000 * 60 * 60 * 24))
        resolvedCount += 1
      }
    }
  }

  return {
    total: requests.length,
    openCount: (byStatus.Pending || 0) + (byStatus['In progress'] || 0),
    urgentOpen,
    avgResolutionDays: resolvedCount > 0 ? (totalResolutionDays / resolvedCount).toFixed(1) : 'N/A',
    byStatus,
    byCategory,
    byProperty,
    byCaretaker: Object.values(byCaretaker),
  }
}
