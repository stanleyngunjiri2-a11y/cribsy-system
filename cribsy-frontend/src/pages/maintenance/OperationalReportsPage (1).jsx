import PageHeading from '../../components/shared/PageHeading'
import StateMessage from '../../components/shared/StateMessage'
import { useCribsyOps } from './CribsyOpsContext'

function OperationalReportsPage() {
  const { metrics, permissions } = useCribsyOps()

  if (!permissions.canViewReports) {
    return (
      <StateMessage
        title="Restricted access"
        message="Operational maintenance reports are available to landlords and property managers."
      />
    )
  }

  return (
    <section className="flex flex-col gap-6">
      <PageHeading
        title="Operational maintenance reports"
        description="Live summary across request lifecycle, priorities, properties, and caretakers."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Total requests</p>
          <p className="mt-1 text-2xl font-semibold">{metrics.total}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Open queue</p>
          <p className="mt-1 text-2xl font-semibold">{metrics.openCount}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">High / Urgent open</p>
          <p className="mt-1 text-2xl font-semibold">{metrics.urgentOpen}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Avg resolution (days)</p>
          <p className="mt-1 text-2xl font-semibold">{metrics.avgResolutionDays}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">By status</h2>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm">
            {Object.entries(metrics.byStatus).map(([status, count]) => (
              <li key={status} className="flex justify-between">
                <span>{status}</span>
                <span className="font-medium">{count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">By category</h2>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm">
            {Object.entries(metrics.byCategory).map(([cat, count]) => (
              <li key={cat} className="flex justify-between">
                <span>{cat}</span>
                <span className="font-medium">{count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">By property</h2>
          <ul className="mt-2 flex flex-col gap-1.5 text-sm">
            {Object.entries(metrics.byProperty).map(([prop, count]) => (
              <li key={prop} className="flex justify-between gap-2">
                <span className="truncate">{prop}</span>
                <span className="font-medium">{count}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Caretaker workload</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2 pr-4">Caretaker</th>
                <th className="py-2 pr-4">Open assigned</th>
                <th className="py-2">Resolved assigned</th>
              </tr>
            </thead>
            <tbody>
              {metrics.byCaretaker.map((row) => (
                <tr key={row.name} className="border-b border-slate-100">
                  <td className="py-2 pr-4 font-medium">{row.name}</td>
                  <td className="py-2 pr-4">{row.openAssigned}</td>
                  <td className="py-2">{row.resolvedAssigned}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export default OperationalReportsPage
