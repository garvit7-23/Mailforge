import secrets
from fastapi import FastAPI, Depends, HTTPException
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session

from .db import SessionLocal, Base, engine
from .models import Project, ApiKey, Email
from .auth import hash_key, require_project_id

from forgequeue.core.queue import enqueue
from forgequeue.core.job import Job

from fastapi import Header
from .models import User, SenderIdentity
from .dashboard_auth import require_dashboard_secret

from uuid import UUID

from fastapi.middleware.cors import CORSMiddleware

from .smtp import send_smtp_email
app = FastAPI(title="MailForge API")

Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "https://mailforgesender.vercel.app"
    ],

    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


class CreateProjectReq(BaseModel):
    name: str


@app.post("/v1/projects")
def create_project(req: CreateProjectReq, db: Session = Depends(get_db)):
    project = Project(name=req.name)
    db.add(project)
    db.commit()
    db.refresh(project)
    return {"id": str(project.id), "name": project.name}


@app.post("/v1/api-keys")
def create_api_key(project_id: str, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    raw = "mf_live_" + secrets.token_urlsafe(24)
    key = ApiKey(
        project_id=project.id,
        prefix=raw[:8],
        key_hash=hash_key(raw),
    )
    db.add(key)
    db.commit()
    return {"api_key": raw}


class SendEmailReq(BaseModel):
    to: EmailStr
    from_email: EmailStr
    subject: str
    html: str | None = None
    text: str | None = None


@app.post("/v1/emails")
def send_email(
    req: SendEmailReq,
    project_id=Depends(require_project_id),
    db: Session = Depends(get_db),
):
    sender_ok = (
        db.query(SenderIdentity)
        .filter(
            SenderIdentity.project_id == project_id,
            SenderIdentity.email == req.from_email,
        )
        .first()
    )
    if not sender_ok:
        raise HTTPException(status_code=400, detail="from_email not linked to this project")

    email = Email(
        project_id=project_id,
        to_email=req.to,
        from_email=req.from_email,
        subject=req.subject,
        html=req.html,
        text=req.text,
        status="queued",
    )
    db.add(email)
    db.commit()
    db.refresh(email)

    job = Job.create(
        task_name="SEND_EMAIL",
        payload={"email_id": str(email.id)},
    )
    enqueue(job)

    return {"id": str(email.id), "status": email.status}


    
class CreateProjectDashboardReq(BaseModel):
    name: str


@app.post("/dashboard/projects")
def dashboard_create_project(
    req: CreateProjectDashboardReq,
    x_user_email: str = Header(None),
    _=Depends(require_dashboard_secret),
    db: Session = Depends(get_db),
):
    if not x_user_email:
        raise HTTPException(status_code=400, detail="Missing X-USER-EMAIL")

    user = db.query(User).filter(User.email == x_user_email).first()
    if not user:
        user = User(email=x_user_email)
        db.add(user)
        db.commit()
        db.refresh(user)

    project = Project(name=req.name, owner_user_id=user.id)
    db.add(project)
    db.commit()
    db.refresh(project)

    return {"id": str(project.id), "name": project.name}


@app.get("/dashboard/projects")
def dashboard_list_projects(
    x_user_email: str = Header(None),
    _=Depends(require_dashboard_secret),
    db: Session = Depends(get_db),
):
    if not x_user_email:
        raise HTTPException(status_code=400, detail="Missing X-USER-EMAIL")

    user = db.query(User).filter(User.email == x_user_email).first()
    if not user:
        return []

    projects = db.query(Project).filter(Project.owner_user_id == user.id).all()
    return [{"id": str(p.id), "name": p.name} for p in projects]


class AddSenderReq(BaseModel):
    email: EmailStr


@app.post("/dashboard/projects/{project_id}/senders")
def dashboard_add_sender(
    project_id: UUID , 
    req: AddSenderReq,
    x_user_email: str = Header(None),
    _=Depends(require_dashboard_secret),
    db: Session = Depends(get_db),
):
    if not x_user_email:
        raise HTTPException(status_code=400, detail="Missing X-USER-EMAIL")

    user = db.query(User).filter(User.email == x_user_email).first()
    if not user:
        raise HTTPException(status_code=401, detail="Unknown user")

    project = db.query(Project).filter(Project.id == project_id, Project.owner_user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    sender = SenderIdentity(project_id=project.id, email=req.email, is_verified=True)
    db.add(sender)
    db.commit()
    db.refresh(sender)

    return {"id": str(sender.id), "email": sender.email, "is_verified": sender.is_verified}


@app.post("/dashboard/projects/{project_id}/api-keys")
def dashboard_create_api_key(
    project_id: UUID,
    x_user_email: str = Header(None),
    _=Depends(require_dashboard_secret),
    db: Session = Depends(get_db),
):
    if not x_user_email:
        raise HTTPException(status_code=400, detail="Missing X-USER-EMAIL")

    user = db.query(User).filter(User.email == x_user_email).first()
    if not user:
        raise HTTPException(status_code=401, detail="Unknown user")

    project = db.query(Project).filter(Project.id == project_id, Project.owner_user_id == user.id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    raw = "mf_live_" + secrets.token_urlsafe(24)
    key = ApiKey(
        project_id=project.id,
        prefix=raw[:8],
        key_hash=hash_key(raw),
    )
    db.add(key)
    db.commit()

    return {"api_key": raw}
