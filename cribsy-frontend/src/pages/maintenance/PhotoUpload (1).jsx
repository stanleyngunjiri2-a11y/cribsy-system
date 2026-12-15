import { useEffect, useState } from 'react'

const MAX_FILES = 4
const MAX_SIZE = 2 * 1024 * 1024

function PhotoUpload({ files = [], onChange }) {
  const [previews, setPreviews] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    const next = files.map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}`,
      url: URL.createObjectURL(file),
      name: file.name,
    }))
    setPreviews(next)
    return () => next.forEach((p) => URL.revokeObjectURL(p.url))
  }, [files])

  function handleChange(e) {
    const incoming = Array.from(e.target.files || [])
    if (incoming.length === 0) return

    const merged = [...files, ...incoming]
    if (merged.length > MAX_FILES) {
      setError(`Choose at most ${MAX_FILES} photos in total.`)
      return
    }
    if (merged.some((f) => !f.type.startsWith('image/'))) {
      setError('Only image files are allowed.')
      return
    }
    if (merged.some((f) => f.size > MAX_SIZE)) {
      setError('Each photo must be 2 MB or smaller.')
      return
    }

    setError('')
    onChange(merged)
    e.target.value = ''
  }

  function removePhoto(index) {
    setError('')
    onChange(files.filter((_, i) => i !== index))
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="photos" className="text-sm font-medium text-slate-700">
        Photos (optional, up to {MAX_FILES}, max 2 MB each)
      </label>
      <input id="photos" type="file" accept="image/*" multiple onChange={handleChange} className="text-sm" />
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="mt-2 flex flex-wrap gap-3">
        {previews.map((item, idx) => (
          <div key={item.id} className="flex flex-col items-start gap-1">
            <img src={item.url} alt={`Selected photo ${idx + 1}`} className="h-20 w-20 rounded-md object-cover" />
            <button type="button" onClick={() => removePhoto(idx)} className="text-xs text-red-600 underline">
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default PhotoUpload
