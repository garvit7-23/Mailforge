import aiosmtplib
from email.message import EmailMessage
import os

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER")
SMTP_PASS = os.getenv("SMTP_PASS")
SMTP_FROM_NAME = os.getenv("SMTP_FROM_NAME", "MailForge")


async def send_smtp_email(to_email: str, from_email: str, subject: str, text: str | None, html: str | None):
    if not SMTP_USER or not SMTP_PASS:
        raise Exception("SMTP credentials missing (SMTP_USER / SMTP_PASS)")

    msg = EmailMessage()
    msg["From"] = f"{SMTP_FROM_NAME} <{from_email}>"
    msg["To"] = to_email
    msg["Subject"] = subject

    # fallback
    if not text and not html:
        text = ""

    if html:
        msg.set_content(text or " ")
        msg.add_alternative(html, subtype="html")
    else:
        msg.set_content(text or "")

    await aiosmtplib.send(
        msg,
        hostname=SMTP_HOST,
        port=SMTP_PORT,
        start_tls=True,
        username=SMTP_USER,
        password=SMTP_PASS,
    )
