# models/application.py
import enum
from sqlalchemy import Column, String, ForeignKey, UniqueConstraint, Enum
from sqlalchemy.orm import relationship
from database.database import Base
from ulid import new

class ApplicationStatus(str, enum.Enum):
    APPLIED = "applied"
    ACCEPTED = "accepted"
    REJECTED = "rejected"

class Application(Base):
    __tablename__ = "applications"

    id = Column(String(26), primary_key=True, default=lambda: str(new()))
    job_id = Column(String(26), ForeignKey("jobs.id"), nullable=False)
    user_id = Column(String(26), ForeignKey("users.id"), nullable=False)
    status = Column(Enum(ApplicationStatus), default=ApplicationStatus.APPLIED)

    job = relationship("Job", back_populates="applications")
    user = relationship("User", back_populates="applications")

    __table_args__ = (UniqueConstraint("job_id", "user_id", name="uq_job_user"),)