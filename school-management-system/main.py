from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models

from routers.auth_router import router as auth_router
from routers.students import router as students_router
from routers.teachers import router as teachers_router
from routers.courses_enrollments_grades import (
    courses_router, enrollments_router, grades_router
)

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="School Management System API",
    description="A REST API for managing students, teachers, courses, enrollments, and grades.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(students_router)
app.include_router(teachers_router)
app.include_router(courses_router)
app.include_router(enrollments_router)
app.include_router(grades_router)

@app.get("/", tags=["Health"])
def root():
    return {"message": "School Management System API is running", "docs": "/docs"}
