from sqlalchemy.orm import Session
from models.application import Application

def get_application_by_id(db: Session, application_id: str):
    return db.query(Application).filter(Application.id == application_id).first()

def update_application_status(db: Session, application: Application, new_status: str):
    application.status = new_status
    db.commit()
    db.refresh(application)
    return application