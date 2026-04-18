from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime
from models import RoleEnum

# ── Auth ──────────────────────────────────────────────────
class UserCreate(BaseModel):
    full_name: str
    email: EmailStr
    password: str
    role: RoleEnum = RoleEnum.student

class UserOut(BaseModel):
    id: int
    full_name: str
    email: str
    role: RoleEnum
    is_active: bool
    created_at: datetime
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class LoginData(BaseModel):
    email: EmailStr
    password: str

# ── Students ──────────────────────────────────────────────
class StudentCreate(BaseModel):
    user_id: int
    student_code: str
    year_level: int

class StudentOut(BaseModel):
    id: int
    student_code: str
    year_level: int
    user: UserOut
    class Config:
        from_attributes = True

# ── Teachers ──────────────────────────────────────────────
class TeacherCreate(BaseModel):
    user_id: int
    employee_id: str
    department: str

class TeacherOut(BaseModel):
    id: int
    employee_id: str
    department: str
    user: UserOut
    class Config:
        from_attributes = True

# ── Courses ───────────────────────────────────────────────
class CourseCreate(BaseModel):
    name: str
    code: str
    description: Optional[str] = None
    credits: int = 3
    teacher_id: Optional[int] = None

class CourseOut(BaseModel):
    id: int
    name: str
    code: str
    description: Optional[str]
    credits: int
    class Config:
        from_attributes = True

# ── Enrollments ───────────────────────────────────────────
class EnrollmentCreate(BaseModel):
    student_id: int
    course_id: int

class EnrollmentOut(BaseModel):
    id: int
    student_id: int
    course_id: int
    enrolled_at: datetime
    class Config:
        from_attributes = True

# ── Grades ────────────────────────────────────────────────
class GradeCreate(BaseModel):
    enrollment_id: int
    score: float
    remarks: Optional[str] = None

class GradeOut(BaseModel):
    id: int
    enrollment_id: int
    score: float
    letter_grade: str
    remarks: Optional[str]
    graded_at: datetime
    class Config:
        from_attributes = True
