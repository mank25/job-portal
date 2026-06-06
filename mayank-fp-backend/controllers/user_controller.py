from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database.database import get_db
from models.user import User
from services.user_service import delete_user_service, get_all_users_service, get_user_profile_service, update_user_profile_service,get_user_by_id_service
from utils.auth import get_current_user
from schemas.user import UserUpdateSchema, UserResponseSchema

router = APIRouter()

@router.get("/user/profile", tags=["User"], response_model=UserResponseSchema)
def get_user_profile(current_user: User = Depends(get_current_user)):
    return get_user_profile_service(current_user)

@router.get("/user/{user_id}", tags=["User"], response_model=UserResponseSchema)
def get_user_by_id(
    user_id: str,
    db: Session = Depends(get_db),
):
    return get_user_by_id_service(db, user_id)


@router.patch("/user/profile", tags=["User"], response_model=UserResponseSchema)
def update_user_profile(
    payload: UserUpdateSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return update_user_profile_service(db, payload, current_user)

@router.get("/users", tags=["User"], response_model=list[UserResponseSchema])
def get_all_users(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return get_all_users_service(db, current_user)

@router.delete("/user/{user_id}", tags=["User"])
def delete_user(
    user_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return delete_user_service(db, user_id, current_user)