from fastapi import HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from models import User
from schemas import UserUpdateSchema

def get_user_by_id_repo(db: Session, user_id: str) -> User | None:
    return db.query(User).filter(User.id == user_id).first()

def get_user_by_email(db: Session, email: str) -> User | None:
    return db.query(User).filter(User.email == email, User.deleted_at == None).first()

def create_user(db: Session, user: User) -> User:
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

def update_user_password(db: Session, user: User, hashed_password: str) -> User:
    user.hashed_password = hashed_password
    db.commit()
    db.refresh(user)
    return user


def delete_user_by_id(db: Session, user_id: str) -> dict:
    user = db.query(User).filter(User.id == user_id, User.deleted_at == None).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    user.deleted_at = datetime.utcnow()
    db.commit()
    return {"message": "User deleted successfully"}


def get_all_users_repository(db: Session, current_user: User) -> list[User]:
    return db.query(User).filter(User.deleted_at == None, User.id != current_user.id, User.role != 0 ).all()


def update_user_by_id(db: Session, current_user: User, payload: UserUpdateSchema) -> User:
    current_user.name = payload.name or current_user.name
    current_user.skills = payload.skills or current_user.skills

    db.commit()
    db.refresh(current_user)
    return current_user