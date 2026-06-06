from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import User
from schemas import SignupSchema, LoginSchema, ForgotPasswordSchema, ResetPasswordSchema, ChangePasswordSchema
from utils import get_current_user, verify_otp, verify_password, hash_password
from utils import r
from utils.task import send_password_changed_email 

from services import auth_service

router = APIRouter()

@router.post("/auth/signup", tags=["Auth"])
def signup(data: SignupSchema, db: Session = Depends(get_db)):
    if data.password != data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")
    try:
        token = auth_service.signup_user(db, data)
        return {"message": "Signup successful", "token": token}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/auth/login", tags=["Auth"])
def login(data: LoginSchema, db: Session = Depends(get_db)):
    try:
        token = auth_service.login_user(db, data.email, data.password)
        return {"message": "Login successful", "token": token}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/auth/forgot-password", tags=["Auth"])
def forgot_password(data: ForgotPasswordSchema, db: Session = Depends(get_db)):
    try:
        auth_service.send_otp_email(db, data.email)
        return {"message": "OTP sent to registered email"}
    except Exception as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/auth/reset-password", tags=["Auth"])
def reset_password(data: ResetPasswordSchema, db: Session = Depends(get_db)):
    if data.new_password != data.confirm_password:
        raise HTTPException(status_code=400, detail="Passwords do not match")
    
    if not verify_otp(data.email, data.otp):
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    
    try:
        auth_service.reset_password(db, data.email, data.new_password)
        r.delete(f"otp:{data.email}")
        return {"message": "Password reset successfully"}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/auth/change-password", tags=["Auth"])
def change_password(
    data: ChangePasswordSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if data.new_password != data.confirm_new_password:
        raise HTTPException(status_code=400, detail="New passwords do not match")

    if not verify_password(data.old_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Old password is incorrect")

    current_user.hashed_password = hash_password(data.new_password)
    send_password_changed_email.delay(current_user.email, current_user.name)
    db.commit()
    return {"message": "Password changed successfully"}
