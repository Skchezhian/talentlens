# TalentLens — AI Mock Interview Coach

An AI-powered mock interview web app. Select a role, answer 5 tailored questions, get instant scored feedback on each answer, and receive a full readiness report — all powered by the Claude API.

**Live demo:** [talentlens.vercel.app](https://talentlens.vercel.app) *(deploy your own below)*

---

## Features

- 🎯 **6 target roles** — Software Engineer, PM, Data Scientist, Solution Engineer, Business Analyst, ML Engineer
- ❓ **5 AI-generated questions** tailored to role + experience level (Entry / Mid / Senior)
- ⚡ **Real-time streaming feedback** — score 1–10, strengths, improvements, model answer, missing keywords
- 📊 **Full readiness report** — overall score, hire recommendation, readiness %, action plan
- 🌙 Dark UI with clean, professional design

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Backend | FastAPI (Python) |
| AI | Anthropic Claude API (claude-sonnet) |
| Streaming | Server-Sent Events (SSE) |
| Deploy | Vercel (frontend) + Railway (backend) |

---

## Quickstart

### 1. Clone and set up backend

```bash
cd backend
pip install -r requirements.txt

# Set your Anthropic API key
export ANTHROPIC_API_KEY=your_key_here

# Run the API
uvicorn main:app --reload --port 8000
```

### 2. Set up frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

---

## Project Structure

```
talentlens/
├── backend/
│   ├── main.py                  # FastAPI app
│   ├── routers/
│   │   ├── interview.py         # Question generation endpoint
│   │   └── feedback.py          # Answer scoring + summary endpoints
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Full React app (setup → interview → summary)
│   │   ├── index.css            # Dark theme styles
│   │   └── main.jsx             # Entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/interview/roles` | List available roles |
| POST | `/api/interview/generate-questions` | Generate 5 interview questions |
| POST | `/api/feedback/analyze` | Score + analyze an answer (SSE stream) |
| POST | `/api/feedback/summary` | Generate full interview report |

---

## Deploy to Production

**Backend → Railway:**
```bash
# Set environment variable ANTHROPIC_API_KEY in Railway dashboard
# Railway auto-detects FastAPI and deploys
```

**Frontend → Vercel:**
```bash
cd frontend
npm run build
# Push to GitHub, connect repo to Vercel
# Set VITE_API_URL env var to your Railway backend URL
```

---

## How it works

1. User selects role + experience level
2. `/generate-questions` calls Claude API with a structured prompt → returns 5 JSON questions
3. User types each answer → `/analyze` streams Claude's evaluation back in real time
4. After all 5 answers, `/summary` generates an overall readiness report
5. User gets a hire recommendation, score, and specific action plan

---

## Getting an API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Create an account → API Keys → Create Key
3. Set as `ANTHROPIC_API_KEY` environment variable
