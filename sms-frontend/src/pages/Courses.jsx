import { useEffect, useState } from 'react'
import { getCourses, createCourse, deleteCourse } from '../api'

function Modal({ onClose, onSaved }) {
  const [form, setForm] = useState({ name:'', code:'', description:'', credits:3 })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(f => ({...f, [k]: v}))

  const handleSave = async () => {
    if (!form.name || !form.code) return setError('Name and code are required.')
    setSaving(true)
    try {
      await createCourse({ ...form, credits: Number(form.credits) })
      onSaved()
    } catch(e) {
      setError(e.response?.data?.detail || 'Failed to create course.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <h2>Add Course</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-row">
          <div className="form-group">
            <label>Course name</label>
            <input value={form.name} onChange={e=>set('name',e.target.value)} placeholder="Mathematics" />
          </div>
          <div className="form-group">
            <label>Course code</label>
            <input value={form.code} onChange={e=>set('code',e.target.value)} placeholder="MATH101" />
          </div>
        </div>
        <div className="form-group">
          <label>Description</label>
          <input value={form.description} onChange={e=>set('description',e.target.value)} placeholder="Brief description..." />
        </div>
        <div className="form-group">
          <label>Credits</label>
          <select value={form.credits} onChange={e=>set('credits',e.target.value)}>
            {[1,2,3,4,5].map(c=><option key={c} value={c}>{c} credits</option>)}
          </select>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving?'Saving...':'Add Course'}</button>
        </div>
      </div>
    </div>
  )
}

export default function Courses() {
  const [courses, setCourses]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [showModal, setShowModal] = useState(false)

  const load = () => getCourses().then(r=>setCourses(r.data)).finally(()=>setLoading(false))
  useEffect(()=>{ load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this course?')) return
    await deleteCourse(id)
    load()
  }

  const totalCredits = courses.reduce((a, c) => a + c.credits, 0)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Courses</h1>
          <p className="text-muted" style={{marginTop:4}}>{courses.length} courses · {totalCredits} total credits</p>
        </div>
        <button className="btn btn-primary" onClick={()=>setShowModal(true)}>+ Add Course</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Course</th>
              <th>Code</th>
              <th>Description</th>
              <th>Credits</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{textAlign:'center', color:'#94a3b8', padding:32}}>Loading...</td></tr>
            ) : courses.length === 0 ? (
              <tr className="empty-row"><td colSpan={5}>No courses yet. Add one to get started.</td></tr>
            ) : courses.map(c => (
              <tr key={c.id}>
                <td style={{fontWeight:500}}>{c.name}</td>
                <td><code style={{background:'#f1f5f9', padding:'2px 7px', borderRadius:5, fontSize:12}}>{c.code}</code></td>
                <td className="text-muted" style={{maxWidth:240}}>{c.description || '—'}</td>
                <td><span className="badge badge-blue">{c.credits} cr</span></td>
                <td><button className="btn btn-danger btn-sm" onClick={()=>handleDelete(c.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && <Modal onClose={()=>setShowModal(false)} onSaved={()=>{setShowModal(false);load()}} />}
    </div>
  )
}
