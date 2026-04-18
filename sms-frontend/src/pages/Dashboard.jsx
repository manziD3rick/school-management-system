import { useEffect, useState } from 'react'
import { getStudents, getCourses } from '../api'

export default function Dashboard() {
  const [students, setStudents] = useState([])
  const [courses, setCourses]   = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([getStudents(), getCourses()])
      .then(([s, c]) => { setStudents(s.data); setCourses(c.data) })
      .finally(() => setLoading(false))
  }, [])

  const enrollmentCount = students.reduce((acc, s) => acc + (s.enrollments?.length || 0), 0)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="text-muted" style={{marginTop:4}}>Welcome back — here's what's happening</p>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading...</div>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-icon">👤</div>
              <div className="stat-label">Total Students</div>
              <div className="stat-value">{students.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📚</div>
              <div className="stat-label">Total Courses</div>
              <div className="stat-value">{courses.length}</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📝</div>
              <div className="stat-label">Enrollments</div>
              <div className="stat-value">{enrollmentCount}</div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🎓</div>
              <div className="stat-label">Year Levels</div>
              <div className="stat-value">
                {students.length ? Math.max(...students.map(s => s.year_level || 0)) : 0}
              </div>
            </div>
          </div>

          <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:20}}>
            <div className="card">
              <h3 style={{marginBottom:16}}>Recent Students</h3>
              {students.length === 0 ? (
                <p className="text-muted">No students yet.</p>
              ) : (
                <div style={{display:'flex', flexDirection:'column', gap:10}}>
                  {students.slice(0, 5).map(s => (
                    <div key={s.id} style={{display:'flex', alignItems:'center', gap:12}}>
                      <div style={{
                        width:34, height:34, borderRadius:'50%',
                        background:'#eff6ff', color:'#2563eb',
                        display:'flex', alignItems:'center', justifyContent:'center',
                        fontWeight:600, fontSize:12, flexShrink:0
                      }}>
                        {s.user?.full_name?.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase()}
                      </div>
                      <div>
                        <div style={{fontWeight:500, fontSize:13.5}}>{s.user?.full_name}</div>
                        <div style={{fontSize:12, color:'#94a3b8'}}>Year {s.year_level} · {s.student_code}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <h3 style={{marginBottom:16}}>Available Courses</h3>
              {courses.length === 0 ? (
                <p className="text-muted">No courses yet.</p>
              ) : (
                <div style={{display:'flex', flexDirection:'column', gap:8}}>
                  {courses.slice(0, 5).map(c => (
                    <div key={c.id} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid #f1f5f9'}}>
                      <div>
                        <div style={{fontWeight:500, fontSize:13.5}}>{c.name}</div>
                        <div style={{fontSize:12, color:'#94a3b8'}}>{c.code}</div>
                      </div>
                      <span className="badge badge-blue">{c.credits} cr</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
