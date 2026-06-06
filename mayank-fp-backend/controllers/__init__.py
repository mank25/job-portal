from .user_controller import router as user_router
from .auth_controller import router as auth_router
from .job_controller import router as job_router
from .application_controller import router as application_router

__all__ = ["user_router", "auth_router", "job_router", "application_router"]