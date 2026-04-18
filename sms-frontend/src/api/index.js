import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// Auth
export const login     = (data) => api.post('/auth/login', data)
export const getMe     = ()     => api.get('/auth/me')
export const register  = (data) => api.post('/auth/register', data)

// Students
export const getStudents    = ()          => api.get('/students/')
export const createStudent  = (data)      => api.post('/students/', data)
export const updateStudent  = (id, data)  => api.put(`/students/${id}`, data)
export const deleteStudent  = (id)        => api.delete(`/students/${id}`)

// Courses
export const getCourses     = ()          => api.get('/courses/')
export const createCourse   = (data)      => api.post('/courses/', data)
export const deleteCourse   = (id)        => api.delete(`/courses/${id}`)

// Enrollments
export const getEnrollmentsByStudent = (studentId) => api.get(`/enrollments/student/${studentId}`)
export const createEnrollment        = (data)       => api.post('/enrollments/', data)
export const deleteEnrollment        = (id)         => api.delete(`/enrollments/${id}`)

// Grades
export const getGradesByStudent = (studentId) => api.get(`/grades/student/${studentId}`)
export const assignGrade        = (data)       => api.post('/grades/', data)
export const updateGrade        = (id, data)   => api.put(`/grades/${id}`, data)
