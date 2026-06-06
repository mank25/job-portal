from celery import Celery
import os
from dotenv import load_dotenv

load_dotenv()

celery = Celery(
    "worker",
    broker=os.getenv("CELERY_BROKER_URL"),
    backend=os.getenv("CELERY_RESULT_BACKEND"),
)

celery.conf.task_routes = {
    "utils.task.send_welcome_email": {"queue": "email"},
    "utils.task.send_otp_email_task": {"queue": "email"},
    "utils.task.send_password_changed_email": {"queue": "email"},
    "utils.task.send_account_deleted_email": {"queue": "email"},
    "utils.task.send_application_applied_email": {"queue": "email"},
    "utils.task.send_application_status_changed_email": {"queue": "email"},
}

import utils.task
