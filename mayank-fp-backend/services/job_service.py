from fastapi import HTTPException
from sqlalchemy.orm import Session
from models.job import Job
from schemas.job import JobCreate, JobResponse, PaginatedJobResponse
from repositories.job_repository import (
    create_job_repo,
    get_all_jobs_repo,
    get_applications_by_user_repo,
    get_applications_for_job_repo,
    get_jobs_by_recruiter_repo,
    update_job_repo,
    get_job_by_id_repo,
    soft_deleted_job_repo,
    apply_to_job_repo,
)
from utils.task import send_application_applied_email
from utils.logging_utils import get_logger
from math import ceil


def create_job_service(job_data: JobCreate, user, db: Session):
    if user.role != 1:
        raise HTTPException(status_code=404, detail="Only recruiters can create jobs")
    return create_job_repo(job_data, recruiter_id=user.id, db=db)


def update_job_service(job_id: str, job_data: JobCreate, user, db: Session):
    if user.role != 1:
        raise HTTPException(status_code=403, detail="Only recruiters can update jobs")

    if not db.query(Job).filter(Job.id == job_id, Job.posted_by == user.id).first():
        raise HTTPException(
            status_code=404,
            detail="Job not found or you do not have permission to update this job",
        )
    return update_job_repo(job_id, job_data, db)


def get_job_by_id_service(job_id: str, db: Session):
    job = get_job_by_id_repo(job_id, db)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


def get_jobs_by_recruiter_service(user, db: Session, per_page: int, page: int):
    if user.role != 1:
        raise HTTPException(
            status_code=403, detail="Only recruiters can access this route"
        )

    jobs, total = get_jobs_by_recruiter_repo(user.id, per_page, db, page)

    total_pages = ceil(total / per_page) if total > 0 else 1

    return {
        "page": page,
        "per_page": per_page,
        "total": total,
        "total_pages": total_pages,
        "jobs": jobs,
    }


def delete_job_service(job_id: str, user, db: Session):
    if user.role == 2:
        raise HTTPException(status_code=403, detail="Candidates cannot delete jobs")
    soft_deleted_job_repo(job_id, user, db)
    return {"detail": "Job deleted successfully"}


def apply_for_job_service(job_id: str, user, db: Session):
    if user.role != 2:
        raise HTTPException(
            status_code=403, detail="Only candidates can apply for jobs"
        )
    application = apply_to_job_repo(job_id, user, db)

    # try to notify candidate and recruiter asynchronously and log the action
    try:
        # fetch recruiter email
        job = db.query(Job).filter(Job.id == job_id).first()
        recruiter_email = None
        if job:
            # Safer: join recruiter from Job.posted_by -> User
            from models.user import User

            recruiter_obj = db.query(User).filter(User.id == job.posted_by).first()
            recruiter_email = recruiter_obj.email if recruiter_obj else None

        send_application_applied_email.delay(
            candidate_email=user.email,
            candidate_name=user.name,
            job_title=job.title if job else "<unknown>",
            recruiter_email=recruiter_email or "",
        )
    except Exception as e:
        # Log failure to enqueue notifications but do not fail the request
        get_logger().error(
            f"Failed to send application notification for job {job_id}: {e}"
        )

    # Log the application creation
    try:
        get_logger().info(
            f"Application created: id={application.id} job_id={job_id} user_id={user.id}"
        )
    except Exception:
        pass

    return application


def get_applications_for_job_service(job_id: str, user, db: Session):
    try:
        return get_applications_for_job_repo(job_id, user, db)
    except Exception as e:
        print(e)
        raise HTTPException(status_code=500, detail=f"Error fetching job applications")


def get_applications_by_user_service(user, db: Session):
    if user.role != 2:
        raise HTTPException(
            status_code=403, detail="Only candidates can view their applications"
        )
    return get_applications_by_user_repo(user, db)


def get_all_jobs_service(db: Session, per_page: int, page: int):
    jobs, total = get_all_jobs_repo(db, per_page, page)
    total_pages = max((total + per_page - 1) // per_page, 1)

    return PaginatedJobResponse(
        page=page,
        per_page=per_page,
        total=total,
        total_pages=total_pages,
        jobs=[JobResponse.from_orm(job) for job in jobs],
    )
