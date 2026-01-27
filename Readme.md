# MailForge ✉️
**A Resend-like Email API with Queue-based Delivery**

MailForge is a developer-first email sending platform inspired by services like **Resend, SendGrid, and Mailgun.**

---
## It provides:

- Project-based API keys
- Sender identity management
- A REST email API
- Asynchronous background workers using Redis queues
- Retry & failure handling
- A dashboard web app (Next.js) for managing projects

---
**⚠️ Note: Email sending works fully in local development.**
**On Railway (cloud), emails are queued but not delivered due to outbound SMTP restrictions (explained below).**

## Architecture Overview
```

Frontend (Next.js)
        |
        |  API calls
        v
Backend API (FastAPI)
        |
        | enqueue job
        v
Redis Queue (ForgeQueue)
        |
        | background processing
        v
Worker Service
        |
        | SMTP (local) / Provider (future)
        v
Email Delivery
```

## Components

- Web (Next.js) – Dashboard UI
- API (FastAPI) – Auth, projects, send email endpoint
- Worker – Background email sender
- Redis – Queue + retries
- PostgreSQL – Persistent storage
- ForgeQueue – Custom Redis-based job queue

## Features

- 🔐 API key authentication

- 📦 Project isolation

- 📧 Verified sender emails

- ⚙️ Async email delivery (queue + worker)

- 🔁 Retries & dead-letter handling

- 🧠 Clean separation of API and workers

- 📊 Dashboard for developers

## Tech Stack

- Backend: FastAPI, SQLAlchemy, PostgreSQL

- Queue: Redis + ForgeQueue

- Worker: Python background process

- Frontend: Next.js (App Router)

- Auth: NextAuth (Google OAuth)

- Email: SMTP (local), provider-ready architecture

## Running Locally (Full Email Delivery Works)

### Prerequisites

- Python 3.11+

- Node.js 18+

- Docker

- Redis

- PostgreSQL

- Gmail account with App Password

### 1. Clone the repository
```
git clone https://github.com/garvit7-23/Mailforge.git
cd Mailforge
```

### 2. Start Redis (Docker)
```
docker run -d --name mailforge-redis -p 6379:6379 redis:7
```

### 3. Backend setup
```
cd api
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### Create .env in api/:
```
DATABASE_URL=postgresql://user:password@localhost:5432/mailforge
REDIS_URL=redis://localhost:6379/0

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_google_app_password

MAILFORGE_DASHBOARD_SECRET=supersecret
```


### Run migrations / init DB:
```
python -m api.init_db
```

### Start API:
```
uvicorn api.main:app --reload --port 8000
```

### 4. Start the Worker

In a separate terminal:
```
python -m forgequeue.workers.worker
```


This process:

- pulls jobs from Redis

- sends emails

- retries on failure

### 5. Frontend (Dashboard)
```
- cd web
- npm install
- npm run dev
```

### Open:
```
http://localhost:3000
```

### 6. Send a Test Email

- Create a project in the dashboard

- Add a sender email

- Generate API key

- Send email via dashboard or API:

```
curl -X POST http://localhost:8000/v1/emails \
  -H "Authorization: Bearer mf_live_xxx" \
  -H "Content-Type: application/json" \
  -d '{
    "to": "test@example.com",
    "from_email": "yourgmail@gmail.com",
    "subject": "Hello from MailForge",
    "text": "It works!"
  }'
  ```


**✅ Email will be delivered locally.**

## Deployment Notes (Railway + Vercel)
### Web (Vercel)

- Hosts Next.js dashboard

- Uses API routes to proxy requests to backend

### API + Worker (Railway)

- Service A: FastAPI API

- Service B: Worker (forgequeue.workers.worker)

- Shared Redis + PostgreSQL

## **⚠️ Important: SMTP Limitation on Railway**

**Railway blocks outbound SMTP connections (ports 587 / 465) to prevent spam.**

As a result:

- Emails are successfully queued

- Worker runs correctly

- But SMTP connections fail → email is not delivered

This is expected behavior and not a bug.

### Why this is acceptable

Real email platforms (Resend, SendGrid, Mailgun):

- Do not rely on Gmail SMTP

- Use their own infrastructure or provider APIs

- Require verified sending IPs and domains

MailForge is architected the same way and can easily swap SMTP for:

- Resend API

- AWS SES

- Mailgun

### Why this project matters 

- This project demonstrates:

- Real backend system design

- Async job processing

- Queue-based reliability

- API security & auth

- Production-grade architecture

- Clear separation of concerns

- Understanding of real-world infra constraints

- MailForge is intentionally built as a platform, not a toy app.

## Future Improvements

- Provider-based sending (SES / Resend)

- Webhooks for delivery events

- Domain verification (SPF / DKIM)

- Rate limiting

- Usage analytics

- Multi-tenant billing

## Author

Garvit Gupta
Backend / Systems Engineer
GitHub:``` https://github.com/garvit7-23 ```

Live link : ``` https://mailforgesender.vercel.app/ ```
