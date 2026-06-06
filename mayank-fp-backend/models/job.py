from sqlalchemy import Column, String, Integer, ForeignKey, DateTime, JSON,Text
from sqlalchemy.orm import relationship
from database.database import Base
from datetime import datetime
from ulid import new

class Job(Base):
    __tablename__ = "jobs"

    id = Column(String(26), primary_key=True, default=lambda: str(new()),index=True)
    title = Column(String(255), nullable=False)
    location = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    meta = Column(JSON)
    status = Column(Integer, default=0)
    posted_by = Column(String(26), ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    deleted_at = Column(DateTime, nullable=True)

    recruiter = relationship("User", back_populates="jobs")
    applications = relationship("Application", back_populates="job", cascade="all, delete-orphan")