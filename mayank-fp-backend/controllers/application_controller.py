from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from models.user import User
from schemas.application import ApplicationWithJobResponse, UpdateApplicationStatus
from typing import List
from database.database import get_db
from services.application_service import change_application_status
from utils.auth import get_current_user
from services.job_service import get_applications_by_user_service

router = APIRouter(prefix="/applications", tags=["Applications"])

@router.get("", response_model=List[ApplicationWithJobResponse])
def get_my_applications(
    db: Session = Depends(get_db), 
    user=Depends(get_current_user)
):
    return get_applications_by_user_service(user, db)


@router.patch("/{application_id}/status", tags=["Applications"])
def update_application_status_route(
    application_id: str,
    update: UpdateApplicationStatus,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != 1:
        raise HTTPException(status_code=403, detail="Only recruiters can update status")

    try:
        updated_app = change_application_status(db, application_id, update.status, current_user)
        return {"message": f"Status updated to {updated_app.status}"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))