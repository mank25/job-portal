from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from fastapi.responses import JSONResponse

import sentry_sdk

from database import Base, engine
from controllers import user_router, auth_router, job_router, application_router

from dotenv import load_dotenv
import os
load_dotenv()

SENTRY_LINK = os.getenv("SENTRY_LINK")

sentry_sdk.init(
    dsn=SENTRY_LINK,
    #add data like request headers and IP for users,
    #see htpssss://docs.sentry.io/platforms/python/data-management/datta-collected/ for more info
    send_default_pii=True
)

limiter = Limiter(key_func=get_remote_address)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5174",             
    ],
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

app.state.limiter = limiter
app.add_middleware(SlowAPIMiddleware)

@app.middleware("http")
@limiter.limit("60/second")  # 60 requests per second per IP
async def global_rate_limit(request: Request, call_next):
    return await call_next(request)

@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={"detail": "Too many requests. Please try again later."},
    )

Base.metadata.create_all(bind=engine)

@app.get("/sentry-debug")
async def trigger_error():
    division_by_zero = 1 / 0

app.include_router(auth_router, prefix="/api/v1")
app.include_router(user_router, prefix="/api/v1")
app.include_router(job_router, prefix="/api/v1")
app.include_router(application_router, prefix="/api/v1")

