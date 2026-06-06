# Job Portal

A full-stack job portal application built with modern web technologies. The application allows users to browse jobs, apply for positions, and manage their applications with a responsive user interface and scalable backend architecture.

## 🏗️ Project Architecture

This is a monorepo containing two main applications:

- **Backend**: FastAPI-based REST API with SQLAlchemy ORM, Celery for task processing, and Redis caching
- **Frontend**: React 19 + Vite SPA with React Router for navigation and Tailwind CSS for styling

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI 0.115.6
- **Database**: MySQL (SQLAlchemy 2.0)
- **Migrations**: Alembic
- **Task Queue**: Celery with Redis broker
- **Authentication**: JWT (python-jose)
- **API Rate Limiting**: SlowAPI
- **Error Tracking**: Sentry
- **Server**: Uvicorn
- **Password Hashing**: bcrypt

### Frontend
- **Framework**: React 19.1.0
- **Build Tool**: Vite 7.0.4
- **Routing**: React Router 7.6.3
- **HTTP Client**: Axios 1.10.0
- **Styling**: Tailwind CSS 4.1.11
- **Error Tracking**: Sentry (React)
- **Icons**: Lucide React, Heroicons

## 📁 Project Structure

```
job-portal/
├── mayank-fp-backend/          # FastAPI Backend
│   ├── alembic/               # Database migrations
│   ├── controllers/           # API route handlers
│   ├── database/              # Database configuration
│   ├── models/                # SQLAlchemy models
│   ├── repositories/          # Data access layer
│   ├── schemas/               # Pydantic validation schemas
│   ├── services/              # Business logic
│   ├── utils/                 # Utility functions (auth, email, logging, etc.)
│   ├── main.py               # FastAPI application entry point
│   ├── celery_worker.py      # Celery worker configuration
│   ├── requirements.txt       # Python dependencies
│   └── alembic.ini           # Alembic configuration
│
├── mayank-fp-frontend/         # React Frontend
│   ├── src/
│   │   ├── api/              # API client modules
│   │   ├── components/       # Reusable React components
│   │   ├── features/         # Feature-specific components
│   │   ├── pages/            # Page components
│   │   ├── routes/           # Route definitions
│   │   ├── layouts/          # Layout components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── utils/            # Utility functions
│   │   ├── App.jsx          # Root component
│   │   ├── main.jsx         # Entry point
│   │   └── config.js        # Configuration
│   ├── public/              # Static assets
│   ├── index.html          # HTML entry point
│   ├── package.json        # Dependencies
│   ├── vite.config.js      # Vite configuration
│   └── eslint.config.js    # ESLint configuration
│
└── README.md                # This file
```

## 🚀 Getting Started

### Prerequisites
- Python 3.11+
- Node.js 16+
- MySQL 8.0+
- Redis 6.0+

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd mayank-fp-backend
   ```

2. **Create and activate virtual environment**:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**:
   Create a `.env` file in the backend directory:
   ```env
   DATABASE_URL=mysql+pymysql://user:password@localhost/job_portal_db
   REDIS_URL=redis://localhost:6379/0
   SECRET_KEY=your-secret-key-here
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   SENTRY_LINK=https://your-sentry-dsn
   ```

5. **Initialize database**:
   ```bash
   alembic upgrade head
   ```

6. **Run the backend server**:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

7. **Run Celery worker** (in another terminal):
   ```bash
   celery -A celery_worker worker --loglevel=info
   ```

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs` (Swagger UI)

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd mayank-fp-frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env` file in the frontend directory:
   ```env
   VITE_API_URL=http://localhost:8000
   VITE_SENTRY_DSN=https://your-sentry-dsn
   ```

4. **Run development server**:
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5174`

## 📚 Key Features

### For Job Seekers
- Browse available job listings
- Apply for jobs
- Track application status
- Manage user profile
- View application history

### For Employers
- Post job listings
- View applicants for jobs
- Manage job postings
- Track applications

### General Features
- JWT-based authentication
- Rate limiting for API protection
- Error tracking with Sentry
- Email notifications via Celery tasks
- Responsive design
- Real-time application status updates

## 🔌 API Endpoints

### Authentication
- `POST /auth/signup` - User registration
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token

### Jobs
- `GET /jobs` - List all jobs
- `GET /jobs/{job_id}` - Get job details
- `POST /jobs` - Create job (employer only)
- `PUT /jobs/{job_id}` - Update job (employer only)
- `DELETE /jobs/{job_id}` - Delete job (employer only)

### Applications
- `GET /applications` - List user applications
- `POST /applications` - Apply for a job
- `GET /applications/{app_id}` - Get application details
- `PUT /applications/{app_id}/status` - Update application status

### Users
- `GET /users/{user_id}` - Get user profile
- `PUT /users/{user_id}` - Update user profile
- `GET /users` - List all users (admin only)

## 📦 Building for Production

### Backend
```bash
# Build with PM2 (configured in ecosystem.config.json)
npm install -g pm2
pm2 start ecosystem.config.json --name "job-portal-backend"
```

### Frontend
```bash
npm run build
# Output will be in dist/ directory
```

## 🧪 Testing

### Backend
```bash
# Run tests (configure your test setup)
pytest
```

### Frontend
```bash
# Run linter
npm run lint
```

## 🔐 Environment Variables

### Backend
- `DATABASE_URL` - MySQL connection string
- `REDIS_URL` - Redis connection URL
- `SECRET_KEY` - JWT secret key
- `ALGORITHM` - JWT algorithm (HS256)
- `ACCESS_TOKEN_EXPIRE_MINUTES` - Token expiration time
- `SENTRY_LINK` - Sentry DSN for error tracking

### Frontend
- `VITE_API_URL` - Backend API base URL
- `VITE_SENTRY_DSN` - Sentry DSN for error tracking

## 📝 Database Migrations

To create a new migration:
```bash
alembic revision --autogenerate -m "Description of changes"
alembic upgrade head
```

## 🐛 Debugging

### Backend
- Enable detailed logging by setting appropriate log levels in `utils/logging_utils.py`
- Check Sentry dashboard for error tracking
- View API documentation at `/docs`

### Frontend
- Check browser console for errors
- Use React DevTools for component inspection
- Sentry integration for production error monitoring

## 📧 Email Notifications

Email notifications are handled asynchronously via Celery tasks. Configure SMTP settings in `.env`:
```env
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Submit a pull request

## 📄 License

This project is private and proprietary.

## 📧 Contact

For questions or issues, please contact: workwithmayanksharma@gmail.com

## 🔗 Useful Links

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [Celery Documentation](https://docs.celeryproject.io/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
