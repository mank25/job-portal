from pydantic import BaseModel
from schemas.user import UserBasicDetails
from schemas.job import JobBasicDetails
from enum import Enum


class ApplicationStatus(str, Enum):
    APPLIED = "applied"
    ACCEPTED = "accepted"
    REJECTED = "rejected"


class ApplicationWithUserResponse(BaseModel):
    id: str
    job_id: str
    user: UserBasicDetails
    status: ApplicationStatus

    class Config:
        orm_mode = True


class UpdateApplicationStatus(BaseModel):
    status: ApplicationStatus


class ApplicationWithUserAndJob(BaseModel):
    id: str
    user: UserBasicDetails
    job: JobBasicDetails

    class Config:
        orm_mode = True


class ApplicationWithJobResponse(BaseModel):
    id: str
    job: JobBasicDetails
    status: ApplicationStatus

    class Config:
        orm_mode = True
