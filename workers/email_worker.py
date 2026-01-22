from dotenv import load_dotenv
load_dotenv()

from forgequeue.core.queue import dequeue, move_to_dead
from forgequeue.core.retry import schedule_retry  # if you have it, else remove
from forgequeue.redis_client import redis_client

from api.db import SessionLocal
from api.models import Email
from api.smtp_provider import send_smtp_email

from uuid import UUID

TASKS = {}

def send_email_task(payload: dict):
    email_id = UUID(payload["email_id"])

    db = SessionLocal()
    email = None  # ✅ add this line

    try:
        email = db.query(Email).filter(Email.id == email_id).first()
        if not email:
            return

        # Idempotency: don't send twice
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
        if email is not None:  # ✅ safer check
            email.status = "failed"
            email.error = str(e)
            db.commit()
        raise
    finally:
        db.close()



TASKS["SEND_EMAIL"] = send_email_task


def run_worker_forever():
    print("📩 MailForge worker started...")

    while True:
        item = dequeue()
        if not item:
            continue

        job_id, job_data = item
        task_name = job_data.get("task_name")
        payload = job_data.get("payload", {})
        retries = int(job_data.get("retries", 0))

        try:
            if task_name not in TASKS:
                print(f"❌ Unknown task: {task_name}")
                move_to_dead(job_id)
                continue

            TASKS[task_name](payload)
            redis_client.hset(f"job:{job_id}", "status", "DONE")

            print(f"✅ Job done: {job_id} ({task_name})")

        except Exception as e:
            print(f"⚠️ Job failed: {job_id} ({task_name}) error={e}")

            # simple retry (max 3)
            if retries < 3:
                redis_client.hincrby(f"job:{job_id}", "retries", 1)
                redis_client.hset(f"job:{job_id}", "status", "FAILED")

                # push back to retry queue
                redis_client.lpush("queue:retry", job_id)
                print(f"🔁 Retrying job: {job_id}")

            else:
                move_to_dead(job_id)
                print(f"💀 Moved to dead queue: {job_id}")


if __name__ == "__main__":
    run_worker_forever()
