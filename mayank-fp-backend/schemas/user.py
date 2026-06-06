from pydantic import BaseModel, EmailStr, Field
from typing import Union, List, Optional

class SignupSchema(BaseModel):
    name: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)
    confirm_password: str = Field(..., min_length=6, max_length=100)
    role: int = Field(..., ge=0, le=2)
    skills: Union[List[str], dict]

class LoginSchema(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=100)

class ChangePasswordSchema(BaseModel):
    old_password: str = Field(..., min_length=6, max_length=100)
    new_password: str = Field(..., min_length=6, max_length=100)
    confirm_new_password: str = Field(..., min_length=6, max_length=100)

class ForgotPasswordSchema(BaseModel):
    email: EmailStr

class ResetPasswordSchema(BaseModel):
    email: EmailStr
    otp: str = Field(..., min_length=6, max_length=6, description="OTP must be exactly 6 digits")
    new_password: str = Field(..., min_length=6, max_length=100)
    confirm_password: str = Field(..., min_length=6, max_length=100)

class UserResponseSchema(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: int
    skills: Union[List[str], dict]

    class Config:
        orm_mode = True

class UserUpdateSchema(BaseModel):
    name: Optional[str] = Field(None, min_length=3, max_length=50)
    skills: Optional[Union[List[str], dict]] = None

class UserBasicDetails(BaseModel):
    name: str
    email: str
    skills: List[str]

    class Config:
        orm_mode = True