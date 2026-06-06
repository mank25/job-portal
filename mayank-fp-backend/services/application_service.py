# services/application_service.py
from sqlalchemy.orm import Session
from models.user import User
from models.job import Job
from models.application import ApplicationStatus
from repositories.application_repository import (
    get_application_by_id,
    update_application_status,
)
from models.job import Job
from utils.task import send_application_status_changed_email
from utils.logging_utils import get_logger


def change_application_status(
    db: Session, application_id: str, new_status: ApplicationStatus, current_user: User
):
    application = get_application_by_id(db, application_id)
    if not application:
        raise Exception("Application not found")

    job = db.query(Job).filter(Job.id == application.job_id).first()
    if not job or job.posted_by != current_user.id:
        raise Exception("You are not authorized to update this application")

    updated = update_application_status(db, application, new_status)

    # enqueue email notifications and log the status change
    try:
        # fetch candidate and recruiter details
        candidate = db.query(User).filter(User.id == application.user_id).first()
        recruiter = db.query(User).filter(User.id == job.posted_by).first()
        send_application_status_changed_email.delay(
            candidate_email=candidate.email if candidate else "",
            candidate_name=candidate.name if candidate else "Candidate",
            job_title=job.title if job else "<unknown>",
            new_status=str(new_status),
            recruiter_email=recruiter.email if recruiter else "",
        )
    except Exception as e:
        get_logger().error(
            f"Failed to enqueue application status email for application {application_id}: {e}"
        )

    try:
        get_logger().info(
            f"Application status changed: application_id={application_id} new_status={new_status} changed_by={current_user.id}"
        )
    except Exception:
        pass

    return updated
