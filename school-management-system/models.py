from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum

class RoleEnum(str, enum.Enum):
    admin = "admin"
    teacher = "teacher"
    student = "student"

class User(Base):
    __tablename__ = "users"
    id         = Column(Integer, primary_key=True, index=True)
    full_name  = Column(String, nullable=False)
    email      = Column(String, unique=True, index=True, nullable=False)
    password   = Column(String, nullable=False)
    role       = Column(Enum(RoleEnum), default=RoleEnum.student)
    is_active  = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Student(Base):
    __tablename__ = "students"
    id           = Column(Integer, primary_key=True, index=True)
    user_id      = Column(Integer, ForeignKey("users.id"), unique=True)
    student_code = Column(String, unique=True, index=True)
    year_level   = Column(Integer)
    user         = relationship("User")
    enrollments  = relationship("Enrollment", back_populates="student")

class Teacher(Base):
    __tablename__ = "teachers"
    id          = Column(Integer, primary_key=True, index=True)
    user_id     = Column(Integer, ForeignKey("users.id"), unique=True)
    employee_id = Column(String, unique=True, index=True)
    department  = Column(String)
    user        = relationship("User")
    courses     = relationship("Course", back_populates="teacher")

class Course(Base):
    __tablename__ = "courses"
    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String, nullable=False)
    code        = Column(String, unique=True, index=True)
    description = Column(String)
    credits     = Column(Integer, default=3)
    teacher_id  = Column(Integer, ForeignKey("teachers.id"), nullable=True)
    teacher     = relationship("Teacher", back_populates="courses")
    enrollments = relationship("Enrollment", back_populates="course")

class Enrollment(Base):
    __tablename__ = "enrollments"
    id           = Column(Integer, primary_key=True, index=True)
    student_id   = Column(Integer, ForeignKey("students.id"))
    course_id    = Column(Integer, ForeignKey("courses.id"))
    enrolled_at  = Column(DateTime(timezone=True), server_default=func.now())
    student      = relationship("Student", back_populates="enrollments")
    course       = relationship("Course", back_populates="enrollments")
    grade        = relationship("Grade", back_populates="enrollment", uselist=False)

class Grade(Base):
    __tablename__ = "grades"
    id            = Column(Integer, primary_key=True, index=True)
    enrollment_id = Column(Integer, ForeignKey("enrollments.id"), unique=True)
    score         = Column(Float)
    letter_grade  = Column(String)
    remarks       = Column(String, nullable=True)
    graded_at     = Column(DateTime(timezone=True), server_default=func.now())
    enrollment    = relationship("Enrollment", back_populates="grade")
