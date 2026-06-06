from fastapi import HTTPException,status
from repositories import delete_user_by_id, get_all_users_repository, update_user_by_id,get_user_by_id_repo
from sqlalchemy.orm import Session
from models.user import User
from utils.task import send_account_deleted_email

def get_user_profile_service(current_user):
    return current_user

def get_user_by_id_service(db: Session, user_id: str) -> User:
    user = get_user_by_id_repo(db, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return user


def update_user_profile_service(db, payload, current_user):
    update_user = update_user_by_id(db, current_user, payload)
    return update_user

def get_all_users_service(db, current_user):
    if current_user.role != 0: 
        raise HTTPException(status_code=403, detail="Unauthorized access")

    all_users = get_all_users_repository(db, current_user)
    return all_users

def delete_user_service(db, user_id, current_user):
    if current_user.role != 0: 
        raise HTTPException(status_code=403, detail="Unauthorized access")
    delete_user_by_id(db, user_id)
    send_account_deleted_email.delay(current_user.email, current_user.name)
    return {"message": "User deleted successfully"}
