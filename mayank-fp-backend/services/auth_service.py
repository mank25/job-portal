from sqlalchemy.orm import Session
from utils import (
    hash_password,
    verify_password,
    generate_otp,
    create_access_token,
    store_otp,
    verify_otp
)
from fastapi import HTTPException, status
from repositories import get_user_by_email, create_user, update_user_password
from models.user import User
from utils.task import send_otp_email_task, send_welcome_email

def signup_user(db: Session, data):
    existing_user = db.query(User).filter(User.email == data.email).first()

    if existing_user:
        # If found, block registration
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This email has already been used and cannot be registered again."
        )
    user = User(
        name=data.name,
        email=data.email,
        hashed_password=hash_password(data.password),
        role=data.role,
        skills=data.skills,
    )
    create_user(db, user)
    send_welcome_email.delay(user.email, user.name)
    return create_access_token({"sub": user.email})

def login_user(db: Session, email: str, password: str):
    user = get_user_by_email(db, email)
    if not user or not verify_password(password, user.hashed_password):
        raise Exception("Incorrect email address or password.")
    return create_access_token({"sub": user.email})

def send_otp_email(db: Session, email: str):
    print("send otp service reached")
    user = get_user_by_email(db, email)
    if not user:
        raise Exception("User not found or deleted")
    
    otp = generate_otp()
    store_otp(email, otp)
    print("OTP generation and Celery task about to be sent to:", email)
    send_otp_email_task.delay(
        to_email=email,
        otp=otp
    )

def reset_password(db: Session, email: str, new_password: str):
    user = get_user_by_email(db, email)
    if not user:
        raise Exception("User not found")
    
    update_user_password(db, user, hash_password(new_password))
