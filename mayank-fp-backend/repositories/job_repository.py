import datetime
from sqlite3 import IntegrityError
from typing import List
from fastapi import HTTPException
from sqlalchemy.orm import Session
from models import user
from models.application import Application
from models.job import Job
from schemas import job
from schemas.job import JobCreate
from sqlalchemy.orm import Session, joinedload
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException
from models.application import Application
from models.job import Job


def create_job_repo(job_data: JobCreate, recruiter_id: str, db: Session):
    new_job = Job(
        title=job_data.title,
        location=job_data.location,
        description=job_data.description,
        meta=job_data.meta,
        status=job_data.status,
        posted_by=recruiter_id,
    )
    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    return new_job


def update_job_repo(job_id: str, job_data: JobCreate, db: Session):
    job = db.query(Job).filter(Job.id == job_id, Job.deleted_at == None).first()
    if not job:
        return None

    job.title = job_data.title
    job.location = job_data.location
    job.description = job_data.description
    job.meta = job_data.meta
    job.status = job_data.status
    db.commit()
    return job


def get_job_by_id_repo(job_id: str, db: Session):
    job = db.query(Job).filter(Job.id == job_id, Job.deleted_at == None).first()
    if not job:
        return None
    return job


def get_jobs_by_recruiter_repo(user_id: str, per_page: int, db: Session, page: int):
    offset = (page - 1) * per_page

    total = (
        db.query(Job).filter(Job.posted_by == user_id, Job.deleted_at == None).count()
    )

    jobs = (
        db.query(Job)
        .filter(Job.posted_by == user_id, Job.deleted_at == None)
        .order_by(Job.created_at.desc())
        .offset(offset)
        .limit(per_page)
        .all()
    )

    return jobs, total


def soft_deleted_job_repo(job_id: str, user, db: Session):
    job = db.query(Job).filter(Job.id == job_id, Job.deleted_at == None).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if user.role != 0 and job.posted_by != user.id:
        raise HTTPException(
            status_code=403, detail="Only the job owner or admin can delete this job"
        )

    job.deleted_at = datetime.datetime.utcnow()
    db.commit()
    return {"detail": "Job deleted successfully"}


def apply_to_job_repo(job_id: str, user, db: Session):
    job = db.query(Job).filter(Job.id == job_id, Job.deleted_at == None).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    application = Application(job_id=job_id, user_id=user.id)

    try:
        db.add(application)
        db.commit()
        db.refresh(application)
        return application

    except IntegrityError as e:
        db.rollback()

        if "Duplicate entry" in str(e.orig):
            raise HTTPException(
                status_code=400, detail="You have already applied to this job"
            )

        raise HTTPException(
            status_code=500, detail="Database error while applying to job"
        )


def get_applications_for_job_repo(job_id: str, user, db: Session):
    job = db.query(Job).filter(Job.id == job_id, Job.deleted_at == None).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    # if user.role != 0 and job.posted_by != user.id:
    #     raise HTTPException(status_code=403, detail="You do not have access to this job's applications")

    applications = (
        db.query(Application)
        .options(joinedload(Application.user), joinedload(Application.job))
        .filter(Application.job_id == job_id)
        .all()
    )
    return applications


def get_applications_by_user_repo(user, db: Session):
    return (
        db.query(Application)
        .join(Application.job)
        .options(joinedload(Application.job))
        .filter(
            Application.user_id == user.id,
        )
        .all()
    )


def get_all_jobs_repo(db: Session, per_page: int, page: int):
    query = db.query(Job).filter(Job.deleted_at == None).order_by(Job.created_at.desc())
    total = query.count()
    jobs = query.offset((page - 1) * per_page).limit(per_page).all()
    return jobs, total
