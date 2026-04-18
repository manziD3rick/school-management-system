import { useEffect, useState } from 'react'
import { getStudents, createStudent, deleteStudent, register } from '../api'

function Modal({ onClose, onSaved }) {
  const [form, setForm] = useState({ full_name:'', email:'', password:'', student_code:'', year_level:1 })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (k, v) => setForm(f => ({...f, [k]: v}))

  const handleSave = async () => {
    if (!form.full_name || !form.email || !form.password || !form.student_code) {
      return setError('All fields are required.')
    }
    setSaving(true)
    try {
      const userRes = await register({ full_name: form.full_name, email: form.email, password: form.password, role: 'student' })
      await createStudent({ user_id: userRes.data.id, student_code: form.student_code, year_level: Number(form.year_level) })
      onSaved()
    } catch(e) {
      setError(e.response?.data?.detail || 'Failed to create student.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Add Student</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-row">
          <div className="form-group">
            <label>Full name</label>
            <input value={form.full_name} onChange={e=>set('full_name',e.target.value)} placeholder="John Doe" />
          </div>
          <div className="form-group">
            <label>Student code</label>
            <input value={form.student_code} onChange={e=>set('student_code',e.target.value)} placeholder="STU001" />
          </div>
        </div>
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="student@school.rw" />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e=>set('password',e.target.value)} placeholder="••••••••" />
          </div>
          <div className="form-group">
            <label>Year level</label>
            <select value={form.year_level} onChange={e=>set('year_level',e.target.value)}>
              {[1,2,3,4,5,6].map(y=><option key={y} value={y}>Year {y}</option>)}
            </select>
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving?'Saving...':'Add Student'}</button>
        </div>
      </div>
    </div>
  )
}

export default function Students() {
  const [students, setStudents] = useState([])
  const [loading, setLoading]   = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch]     = useState('')

  const load = () => getStudents().then(r=>setStudents(r.data)).finally(()=>setLoading(false))
  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    if (!confirm('Remove this student?')) return
    await deleteStudent(id)
    load()
  }

  const filtered = students.filter(s =>
    s.user?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.student_code?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Students</h1>
          <p className="text-muted" style={{marginTop:4}}>{students.length} registered students</p>
        </div>
        <button className="btn btn-primary" onClick={()=>setShowModal(true)}>+ Add Student</button>
      </div>

      <div style={{marginBottom:16}}>
        <input
          style={{padding:'8px 14px', border:'1px solid #e2e8f0', borderRadius:8, width:280, fontSize:14, outline:'none'}}
          placeholder="Search by name or code..."
          value={search} onChange={e=>setSearch(e.target.value)}
        />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Code</th>
              <th>Email</th>
              <th>Year</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{textAlign:'center', color:'#94a3b8', padding:32}}>Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr className="empty-row"><td colSpan={6}>No students found</td></tr>
            ) : filtered.map(s => (
              <tr key={s.id}>
                <td>
                  <div style={{display:'flex', alignItems:'center', gap:10}}>
                    <div style={{width:32, height:32, borderRadius:'50%', background:'#eff6ff', color:'#2563eb', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:600, fontSize:11, flexShrink:0}}>
                      {s.user?.full_name?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
                    </div>
                    <span style={{fontWeight:500}}>{s.user?.full_name}</span>
                  </div>
                </td>
                <td><code style={{background:'#f1f5f9', padding:'2px 7px', borderRadius:5, fontSize:12}}>{s.student_code}</code></td>
                <td className="text-muted">{s.user?.email}</td>
                <td><span className="badge badge-gray">Year {s.year_level}</span></td>
                <td><span className={`badge ${s.user?.is_active ? 'badge-green' : 'badge-red'}`}>{s.user?.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>
                  <button className="btn btn-danger btn-sm" onClick={()=>handleDelete(s.id)}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && <Modal onClose={()=>setShowModal(false)} onSaved={()=>{setShowModal(false);load()}} />}
    </div>
  )
}
