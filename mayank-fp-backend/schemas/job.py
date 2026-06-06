from pydantic import BaseModel, Field
from typing import List, Optional, Dict
from datetime import datetime

class JobCreate(BaseModel):
    title: str = Field(..., min_length=5, max_length=150, description="Job title (required, 3-255 chars)")
    location: str = Field(..., min_length=2, max_length=100, description="Job location (required, 2-255 chars)")
    description: str = Field(..., min_length=10, max_length=8000, description="Job description (required, 10-1000 chars)")
    meta: Optional[Dict] = Field(default_factory=dict, description="Optional metadata like tags, skills, etc.")
    status: Optional[int] = Field(0, ge=0, le=2, description="Job status (0=open, 1=closed, 2=paused)")

class JobResponse(BaseModel):
    id: str
    title: str
    location: str
    description: str
    meta: Optional[Dict]
    status: int
    posted_by: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class JobBasicDetails(BaseModel):
    id: str
    title: str
    location: str
    description: str
    meta: Optional[Dict]
    status: int
    deleted_at: Optional[datetime]

    class Config:
        orm_mode = True

class PaginatedJobResponse(BaseModel):
    page: int = Field(..., gt=0, description="Current page number (must be > 0)")
    per_page: int = Field(..., gt=0, le=100, description="Items per page (1-100 allowed)")
    total: int = Field(..., ge=0, description="Total number of jobs")
    total_pages: int = Field(..., ge=1, description="Total number of pages")
    jobs: List[JobResponse]
