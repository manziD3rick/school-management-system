import { useEffect, useState } from 'react'
import { getStudents, getCourses, getGradesByStudent, getEnrollmentsByStudent, createEnrollment, assignGrade } from '../api'
import { useAuth } from '../components/AuthContext'

function gradeBadge(letter) {
  const map = { A: 'grade-a', B: 'grade-b', C: 'grade-c', D: 'grade-d', F: 'grade-f' }
  return `badge ${map[letter] || 'badge-gray'}`
}

export default function Grades() {
  const [students, setStudents] = useState([])
  const [courses, setCourses] = useState([])
  const [selected, setSelected] = useState(null)
  const [enrollments, setEnrollments] = useState([])
  const [grades, setGrades] = useState([])
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()

  const [enrForm, setEnrForm] = useState({ course_id: '' })
  const [gradeForm, setGradeForm] = useState({ enrollment_id: '', score: '' })
  const [msg, setMsg] = useState(null)

  useEffect(() => {
    Promise.all([getStudents(), getCourses()]).then(([s, c]) => {
      setStudents(s.data); setCourses(c.data)
    })
  }, [])

  const selectStudent = async (s) => {
    setSelected(s)
    setLoading(true)
    const [enr, grd] = await Promise.all([getEnrollmentsByStudent(s.id), getGradesByStudent(s.id)])
    setEnrollments(enr.data); setGrades(grd.data)
    setLoading(false)
    setMsg(null)
  }

  const handleEnroll = async () => {
    if (!enrForm.course_id) return
    try {
      await createEnrollment({ student_id: selected.id, course_id: Number(enrForm.course_id) })
      const enr = await getEnrollmentsByStudent(selected.id)
      setEnrollments(enr.data)
      setEnrForm({ course_id: '' })
      showMsg('success', 'Student enrolled successfully.')
    } catch (e) {
      showMsg('error', e.response?.data?.detail || 'Enrollment failed.')
    }
  }

  const handleGrade = async () => {
    if (!gradeForm.enrollment_id || !gradeForm.score) return
    try {
      await assignGrade({ enrollment_id: Number(gradeForm.enrollment_id), score: Number(gradeForm.score) })
      const grd = await getGradesByStudent(selected.id)
      setGrades(grd.data)
      setGradeForm({ enrollment_id: '', score: '' })
      showMsg('success', 'Grade assigned.')
    } catch (e) {
      showMsg('error', e.response?.data?.detail || 'Failed to assign grade.')
    }
  }

  const showMsg = (type, text) => {
    setMsg({ type, text })
    setTimeout(() => setMsg(null), 3000)
  }

  const enrolledCourseIds = enrollments.map(e => e.course_id)
  const unenrolledCourses = courses.filter(c => !enrolledCourseIds.includes(c.id))
  const gradedEnrollmentIds = grades.map(g => g.enrollment_id)
  const ungradedEnrollments = enrollments.filter(e => !gradedEnrollmentIds.includes(e.id))

  const getCourseById = (id) => courses.find(c => c.id === id)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Grades & Enrollments</h1>
          <p className="text-muted" style={{ marginTop: 4 }}>Select a student to manage their courses and grades</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 20, alignItems: 'start' }}>
        <div className="card" style={{ padding: '12px 0' }}>
          <div style={{ padding: '0 16px 10px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Students</div>
          {students.length === 0 ? (
            <p style={{ padding: '0 16px', color: '#94a3b8', fontSize: 13 }}>No students yet.</p>
          ) : students.map(s => (
            <button key={s.id}
              onClick={() => selectStudent(s)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                width: '100%', padding: '9px 16px', border: 'none', background: selected?.id === s.id ? '#eff6ff' : 'transparent',
                cursor: 'pointer', textAlign: 'left', borderLeft: selected?.id === s.id ? '3px solid #2563eb' : '3px solid transparent',
              }}
            >
              <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 10, flexShrink: 0 }}>
                {s.user?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 500, fontSize: 13 }}>{s.user?.full_name}</div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>{s.student_code}</div>
              </div>
            </button>
          ))}
        </div>

        <div>
          {!selected ? (
            <div className="card" style={{ textAlign: 'center', color: '#94a3b8', padding: 40 }}>
              Select a student from the list to view their grades
            </div>
          ) : loading ? (
            <div className="loading">Loading...</div>
          ) : (
            <>
              {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

              <div className="card" style={{ marginBottom: 16 }}>
                <h3 style={{ marginBottom: 14 }}>Enroll in a Course</h3>
                {unenrolledCourses.length === 0 ? (
                  <p className="text-muted" style={{ fontSize: 13 }}>Student is enrolled in all available courses.</p>
                ) : (
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <select
                      value={enrForm.course_id}
                      onChange={e => setEnrForm({ course_id: e.target.value })}
                      style={{ flex: 1, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14 }}
                    >
                      <option value="">Select a course...</option>
                      {unenrolledCourses.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.code})</option>
                      ))}
                    </select>
                    <button className="btn btn-primary" onClick={handleEnroll}>Enroll</button>
                  </div>
                )}
              </div>

              {user?.role !== 'student' && (
                <div className="card" style={{ marginBottom: 16 }}>
                  <h3 style={{ marginBottom: 14 }}>Assign Grade</h3>
                  {ungradedEnrollments.length === 0 ? (
                    <p className="text-muted" style={{ fontSize: 13 }}>All enrolled courses have been graded.</p>
                  ) : (
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <select
                        value={gradeForm.enrollment_id}
                        onChange={e => setGradeForm(f => ({ ...f, enrollment_id: e.target.value }))}
                        style={{ flex: 2, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14 }}
                      >
                        <option value="">Select enrollment...</option>
                        {ungradedEnrollments.map(e => {
                          const c = getCourseById(e.course_id)
                          return <option key={e.id} value={e.id}>{c?.name || 'Course'} ({c?.code})</option>
                        })}
                      </select>
                      <input
                        type="number" min="0" max="100" placeholder="Score (0–100)"
                        value={gradeForm.score}
                        onChange={e => setGradeForm(f => ({ ...f, score: e.target.value }))}
                        style={{ width: 140, padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14 }}
                      />
                      <button className="btn btn-primary" onClick={handleGrade}>Assign</button>
                    </div>
                  )}
                </div>
              )}

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Code</th>
                      <th>Credits</th>
                      <th>Score</th>
                      <th>Grade</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enrollments.length === 0 ? (
                      <tr className="empty-row"><td colSpan={6}>Not enrolled in any courses yet</td></tr>
                    ) : enrollments.map(enr => {
                      const course = getCourseById(enr.course_id)
                      const grade = grades.find(g => g.enrollment_id === enr.id)
                      return (
                        <tr key={enr.id}>
                          <td style={{ fontWeight: 500 }}>{course?.name || '—'}</td>
                          <td><code style={{ background: '#f1f5f9', padding: '2px 7px', borderRadius: 5, fontSize: 12 }}>{course?.code}</code></td>
                          <td>{course?.credits} cr</td>
                          <td>{grade ? `${grade.score}%` : <span className="text-muted">—</span>}</td>
                          <td>{grade ? <span className={gradeBadge(grade.letter_grade)}>{grade.letter_grade}</span> : <span className="badge badge-gray">Pending</span>}</td>
                          <td className="text-muted">{grade?.remarks || '—'}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
