<<<<<<< HEAD
// OWNER: Member 4 - Nato. List of the landlord's properties.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Bath, BedDouble, Plus } from "lucide-react";
import PageHeading from "../../components/shared/PageHeading";
import StateMessage from "../../components/shared/StateMessage";
import SampleDataNotice from "../../components/shared/SampleDataNotice";
import StatusBadge from "../../components/shared/StatusBadge";
import { formatKES } from "../../utils/format";
import { landlordProperties, statusTone } from "./landlordData";

function MyPropertiesPage() {
  const [query, setQuery] = useState("");

  const shown = landlordProperties.filter((p) =>
    `${p.name} ${p.location}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeading
          title="My properties"
          description="View and manage the properties you rent out."
        />
        <Link
          to="/landlord/properties/new"
          className="flex items-center gap-2 rounded-md bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          <Plus size={16} /> Add property
        </Link>
      </div>
      <SampleDataNotice />

      <label htmlFor="search" className="sr-only">
        Search properties
      </label>
      <input
        id="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by name or location"
        className="mb-4 w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none focus:ring-1 focus:ring-emerald-600"
      />

      {shown.length === 0 ? (
        <StateMessage
          title="No properties found"
          message="Try a different search or add a new property."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((p) => (
            <article
              key={p.id}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-semibold">{p.name}</h2>
                <StatusBadge tone={statusTone(p.status)}>
                  {p.status}
                </StatusBadge>
              </div>
              <p className="text-sm text-slate-600">{p.location}</p>
              <p className="mt-2 flex items-center gap-4 text-sm text-slate-600">
                <span>{p.type}</span>
                <span className="flex items-center gap-1">
                  <BedDouble size={16} /> {p.bedrooms}
                </span>
                <span className="flex items-center gap-1">
                  <Bath size={16} /> {p.bathrooms}
                </span>
              </p>
              <p className="mt-2 font-semibold text-emerald-800">
                {formatKES(p.rent)} / month
              </p>
              <Link
                to={`/landlord/properties/${p.id}/edit`}
                className="mt-3 inline-block text-sm text-emerald-700 underline"
              >
                Edit property
              </Link>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

export default MyPropertiesPage;
=======
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, MapPin, Pencil } from 'lucide-react'
import PageHeading from '../../components/shared/PageHeading'
import StatusBadge from '../../components/shared/StatusBadge'
import { landlordAPI } from '../../services/api'

const money = value => `KES ${Number(value || 0).toLocaleString('en-KE')}`

export default function MyPropertiesPage() {
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    landlordAPI.properties()
      .then(data => setProperties(Array.isArray(data) ? data : []))
      .catch(err => setError(err.message || 'Unable to load properties.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <PageHeading
        title="My properties"
        description="Review and manage the properties under your account."
        action={<Link to="/landlord/properties/new" className="btn btn-primary"><Plus size={17} /> Add property</Link>}
      />

      {loading ? <div className="surface-card p-8 text-center text-muted">Loading properties...</div>
        : error ? <div role="alert" className="surface-card p-6 text-red-700">{error}</div>
        : properties.length ? (
          <div className="surface-card overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-muted">
                <tr>
                  <th className="px-5 py-4">Property</th>
                  <th className="px-5 py-4">Type</th>
                  <th className="px-5 py-4">Bedrooms</th>
                  <th className="px-5 py-4">Monthly rent</th>
                  <th className="px-5 py-4">Approval</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {properties.map(property => (
                  <tr key={property.id} className="border-t border-border">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-ink">{property.name}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-muted"><MapPin size={13} /> {property.location}</p>
                    </td>
                    <td className="px-5 py-4">{property.property_type}</td>
                    <td className="px-5 py-4">{property.bedrooms ?? 0}</td>
                    <td className="px-5 py-4">{money(property.monthly_rent)}</td>
                    <td className="px-5 py-4">
                      <StatusBadge tone={property.approval_status === 'approved' ? 'green' : 'amber'}>
                        {property.approval_status || 'Pending'}
                      </StatusBadge>
                    </td>
                    <td className="px-5 py-4">
                      <Link to={`/landlord/properties/${property.id}/edit`} className="inline-flex items-center gap-2 font-semibold text-brand-800"><Pencil size={15} /> Edit</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <div className="surface-card p-8 text-center text-muted">You have not added any properties yet.</div>}
    </>
  )
}
>>>>>>> 37e1eabc769c4978f1fe1ae9d881592b0ecbc313
