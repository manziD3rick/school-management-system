from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models, schemas, auth

# ── Courses ───────────────────────────────────────────────
courses_router = APIRouter(prefix="/courses", tags=["Courses"])

@courses_router.post("/", response_model=schemas.CourseOut, status_code=201)
def create_course(payload: schemas.CourseCreate, db: Session = Depends(get_db),
                  _=Depends(auth.require_admin)):
    if db.query(models.Course).filter(models.Course.code == payload.code).first():
        raise HTTPException(status_code=400, detail="Course code already exists")
    course = models.Course(**payload.model_dump())
    db.add(course)
    db.commit()
    db.refresh(course)
    return course

@courses_router.get("/", response_model=List[schemas.CourseOut])
def list_courses(db: Session = Depends(get_db), _=Depends(auth.get_current_user)):
    return db.query(models.Course).all()

@courses_router.get("/{course_id}", response_model=schemas.CourseOut)
def get_course(course_id: int, db: Session = Depends(get_db),
               _=Depends(auth.get_current_user)):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course

@courses_router.delete("/{course_id}", status_code=204)
def delete_course(course_id: int, db: Session = Depends(get_db),
                  _=Depends(auth.require_admin)):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    db.delete(course)
    db.commit()


# ── Enrollments ───────────────────────────────────────────
enrollments_router = APIRouter(prefix="/enrollments", tags=["Enrollments"])

@enrollments_router.post("/", response_model=schemas.EnrollmentOut, status_code=201)
def enroll(payload: schemas.EnrollmentCreate, db: Session = Depends(get_db),
           _=Depends(auth.get_current_user)):
    exists = db.query(models.Enrollment).filter_by(
        student_id=payload.student_id, course_id=payload.course_id
    ).first()
    if exists:
        raise HTTPException(status_code=400, detail="Student already enrolled in this course")
    enrollment = models.Enrollment(**payload.model_dump())
    db.add(enrollment)
    db.commit()
    db.refresh(enrollment)
    return enrollment

@enrollments_router.get("/student/{student_id}", response_model=List[schemas.EnrollmentOut])
def student_enrollments(student_id: int, db: Session = Depends(get_db),
                        _=Depends(auth.get_current_user)):
    return db.query(models.Enrollment).filter(
        models.Enrollment.student_id == student_id
    ).all()

@enrollments_router.delete("/{enrollment_id}", status_code=204)
def unenroll(enrollment_id: int, db: Session = Depends(get_db),
             _=Depends(auth.require_admin)):
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.id == enrollment_id
    ).first()
    if not enrollment:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    db.delete(enrollment)
    db.commit()


# ── Grades ────────────────────────────────────────────────
grades_router = APIRouter(prefix="/grades", tags=["Grades"])

def calculate_letter(score: float) -> str:
    if score >= 90: return "A"
    if score >= 80: return "B"
    if score >= 70: return "C"
    if score >= 60: return "D"
    return "F"

@grades_router.post("/", response_model=schemas.GradeOut, status_code=201)
def assign_grade(payload: schemas.GradeCreate, db: Session = Depends(get_db),
                 _=Depends(auth.require_teacher_or_admin)):
    if not (0 <= payload.score <= 100):
        raise HTTPException(status_code=400, detail="Score must be between 0 and 100")
    enrollment = db.query(models.Enrollment).filter(
        models.Enrollment.id == payload.enrollment_id
    ).first()
    if not enrollment:
        raise HTTPException(status_code=404, detail="Enrollment not found")
    if enrollment.grade:
        raise HTTPException(status_code=400, detail="Grade already assigned. Use PUT to update.")
    grade = models.Grade(
        enrollment_id=payload.enrollment_id,
        score=payload.score,
        letter_grade=calculate_letter(payload.score),
        remarks=payload.remarks,
    )
    db.add(grade)
    db.commit()
    db.refresh(grade)
    return grade

@grades_router.put("/{grade_id}", response_model=schemas.GradeOut)
def update_grade(grade_id: int, payload: schemas.GradeCreate,
                 db: Session = Depends(get_db), _=Depends(auth.require_teacher_or_admin)):
    if not (0 <= payload.score <= 100):
        raise HTTPException(status_code=400, detail="Score must be between 0 and 100")
    grade = db.query(models.Grade).filter(models.Grade.id == grade_id).first()
    if not grade:
        raise HTTPException(status_code=404, detail="Grade not found")
    grade.score = payload.score
    grade.letter_grade = calculate_letter(payload.score)
    grade.remarks = payload.remarks
    db.commit()
    db.refresh(grade)
    return grade

@grades_router.get("/student/{student_id}", response_model=List[schemas.GradeOut])
def student_grades(student_id: int, db: Session = Depends(get_db),
                   _=Depends(auth.get_current_user)):
    enrollments = db.query(models.Enrollment).filter(
        models.Enrollment.student_id == student_id
    ).all()
    return [e.grade for e in enrollments if e.grade]
