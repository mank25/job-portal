from sqlalchemy import Column, String, Integer, JSON, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from database.database import Base
from ulid import new

class User(Base):
    __tablename__ = "users"

    id = Column(String(26), primary_key=True, default=lambda: str(new()),index=True)
    name = Column(String(255))
    email = Column(String(255), unique=True, index=True)
    hashed_password = Column(String(255))
    role = Column(Integer)  # 0-admin, 1-recruiter, 2-candidate
    skills = Column(JSON)

    jobs = relationship("Job", back_populates="recruiter", cascade="all, delete-orphan")
    applications = relationship("Application", back_populates="user", cascade="all, delete-orphan")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    deleted_at = Column(DateTime(timezone=True), nullable=True)