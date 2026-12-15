import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeading from '../../components/shared/PageHeading'
import SelectField from '../../components/shared/SelectField'
import TextAreaField from '../../components/shared/TextAreaField'
import Button from '../../components/shared/Button'
import PhotoUpload from './PhotoUpload'
import { categories, priorities } from './maintenanceData'
import { useCribsyOps } from './CribsyOpsContext'

const PROPERTY_OPTIONS = [
  'Greenview Apartments, Unit A2',
  'Oak Residence, Unit 4',
  'Sunrise Family Home',
]

function NewMaintenanceRequestPage() {
  const { createRequest, permissions, currentUser } = useCribsyOps()
  const [propertyName, setPropertyName] = useState(currentUser?.propertyName || PROPERTY_OPTIONS[0])
  const [category, setCategory] = useState(categories[0])
  const [priority, setPriority] = useState('Medium')
  const [description, setDescription] = useState('')
  const [photos, setPhotos] = useState([])
  const [error, setError] = useState('')
  const [statusMessage, setStatusMessage] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!permissions.canCreateRequest) {
      setError('Your current role does not allow submitting maintenance requests.')
      setStatusMessage('')
      return
    }
    if (description.trim().length < 15) {
      setError('Describe the problem in at least 15 characters.')
      setStatusMessage('')
      return
    }

    const res = createRequest({
      propertyName,
      category,
      priority,
      description,
      photos,
    })

    if (!res.ok) {
      setError(res.error)
      setStatusMessage('')
      return
    }

    setError('')
    setDescription('')
    setPriority('Medium')
    setPhotos([])
    setStatusMessage(`Submitted request (${res.data.id}) with ${res.data.photos} photo(s).`)
  }

  return (
    <section className="mx-auto max-w-2xl">
      <Link to="/tenant/maintenance" className="text-sm text-emerald-700 underline">Back to my requests</Link>
      <div className="mt-2">
        <PageHeading title="New maintenance request" description="Tell your landlord what needs fixing." />
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4 rounded-lg border border-slate-200 bg-white p-4 md:p-6">
        <SelectField
          id="propertyName"
          label="Property / Unit"
          value={propertyName}
          onChange={(e) => setPropertyName(e.target.value)}
          options={PROPERTY_OPTIONS}
        />
        <SelectField
          id="category"
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          options={categories}
        />
        <SelectField
          id="priority"
          label="Priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          options={priorities}
        />
        <TextAreaField
          id="description"
          label="Describe the problem"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          error={error}
        />
        <PhotoUpload files={photos} onChange={setPhotos} />
        <div>
          <Button type="submit">Submit request</Button>
        </div>
        {statusMessage && (
          <p role="status" className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">
            {statusMessage}
          </p>
        )}
      </form>
    </section>
  )
}

export default NewMaintenanceRequestPage
