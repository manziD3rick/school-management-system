# School Management System API

A production-ready REST API for managing a school's core operations — students, teachers, courses, enrollments, and grades. Built with **FastAPI**, **SQLAlchemy**, and **JWT authentication**.

![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat&logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat&logo=jsonwebtokens&logoColor=white)

---

## Features

- **JWT Authentication** — register, login, and protected routes with role-based access
- **Role-based access control** — Admin, Teacher, Student roles
- **Student management** — full CRUD with unique student codes
- **Course management** — create and assign courses to teachers
- **Enrollment system** — enroll students in courses, prevent duplicates
- **Grade management** — assign and update grades with automatic letter grade calculation
- **Auto-generated docs** — Swagger UI available at `/docs`

---

## Project Structure

```
school-management-system/
├── main.py                          # App entry point
├── database.py                      # DB connection & session
├── models.py                        # SQLAlchemy ORM models
├── schemas.py                       # Pydantic request/response schemas
├── auth.py                          # JWT & password utilities
├── routers/
│   ├── auth_router.py               # /auth — register, login, me
│   ├── students.py                  # /students — CRUD
│   └── courses_enrollments_grades.py # /courses, /enrollments, /grades
├── requirements.txt
└── .gitignore
```

---

## Getting Started

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/school-management-system.git
cd school-management-system
```

### 2. Create a virtual environment
```bash
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Run the server
```bash
uvicorn main:app --reload
```

### 5. Open the docs
Visit **http://localhost:8000/docs** for the interactive Swagger UI.

---

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Login and get token | Public |
| GET | `/auth/me` | Get current user | Required |
| GET | `/students/` | List all students | Required |
| POST | `/students/` | Create a student | Admin |
| GET | `/students/{id}` | Get student by ID | Required |
| PUT | `/students/{id}` | Update student | Admin |
| DELETE | `/students/{id}` | Delete student | Admin |
| GET | `/courses/` | List all courses | Required |
| POST | `/courses/` | Create a course | Admin |
| DELETE | `/courses/{id}` | Delete a course | Admin |
| POST | `/enrollments/` | Enroll a student | Required |
| GET | `/enrollments/student/{id}` | Student's enrollments | Required |
| DELETE | `/enrollments/{id}` | Remove enrollment | Admin |
| POST | `/grades/` | Assign a grade | Required |
| PUT | `/grades/{id}` | Update a grade | Required |
| GET | `/grades/student/{id}` | Student's grades | Required |

---

## Grade Scale

| Score | Letter Grade |
|-------|-------------|
| 90–100 | A |
| 80–89 | B |
| 70–79 | C |
| 60–69 | D |
| Below 60 | F |

---

## Built By

**Manzi Derrick** — Backend & Full-Stack Developer, Kigali Rwanda  
[manzi.d3rick@gmail.com](mailto:manzi.d3rick@gmail.com)
