from typing import List
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from schemas.application import ApplicationWithUserAndJob, ApplicationWithUserResponse
from schemas.job import JobCreate, JobResponse, PaginatedJobResponse
from services.job_service import create_job_service, get_all_jobs_service, get_jobs_by_recruiter_service,update_job_service, get_job_by_id_service,delete_job_service,apply_for_job_service,get_applications_for_job_service
from utils.auth import get_current_user
from database.database import get_db

router = APIRouter(prefix="/jobs", tags=["Jobs"])



@router.post("/", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(job: JobCreate, db: Session = Depends(get_db), user=Depends(get_current_user)):
    return create_job_service(job, user, db)

@router.get("/getjobs/all", response_model=PaginatedJobResponse)
def get_all_jobs(
    perPage: int = Query(12, gt=0, alias="perPage"),
    page: int = Query(1, gt=0),
    db: Session = Depends(get_db)
):
    return get_all_jobs_service(db, per_page=perPage, page=page)

@router.patch("/{job_id}", response_model=JobResponse)
def update_job(
    job_id: str, 
    job: JobCreate, 
    db: Session = Depends(get_db),
    user=Depends(get_current_user)):
    return update_job_service(job_id, job, user, db)

@router.get("/{job_id}", response_model=JobResponse)
def get_job_by_id(
    job_id: str,
    db: Session = Depends(get_db)):
    return get_job_by_id_service(job_id, db)

@router.get("", response_model=PaginatedJobResponse)
def get_jobs_for_recruiter(
    perPage: int = Query(12, gt=0, alias="perPage"),
    page: int = Query(1, gt=0),
    db: Session = Depends(get_db),
    user=Depends(get_current_user)
):
    print("HITTING ENDPOINT")
    return get_jobs_by_recruiter_service(user, db, perPage, page)


@router.delete("/{job_id}")
def delete_job(
    job_id: str,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)):
    return delete_job_service(job_id, user, db)

@router.post("/apply/{job_id}")
def apply_for_job(
    job_id: str,
    db: Session = Depends(get_db),
    user=Depends(get_current_user)):
    return apply_for_job_service(job_id, user, db)



@router.get("/{job_id}/application",response_model=List[ApplicationWithUserResponse])
def get_job_applications(
    job_id: str, 
    db: Session = Depends(get_db),
    user=Depends(get_current_user)):
    return get_applications_for_job_service(job_id, user, db)