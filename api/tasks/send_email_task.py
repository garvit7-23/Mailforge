from api.db import SessionLocal
from api.models import Email
from api.smtp_provider import send_smtp_email
from uuid import UUID

def send_email_task(payload: dict):
    email_id = UUID(payload["email_id"])

    db = SessionLocal()
    email = None
    try:
        email = db.query(Email).filter(Email.id == email_id).first()
        if not email:
            return

        if email.status == "sent":
            return

        provider_id = send_smtp_email(
            to_email=email.to_email,
            from_email=email.from_email,
            subject=email.subject,
            html=email.html,
            text=email.text,
        )

        email.status = "sent"
        email.provider_message_id = provider_id
        db.commit()

    except Exception as e:
        if email:
            email.status = "failed"
            email.error = str(e)
            db.commit()
        raise
    finally:
        db.close()
