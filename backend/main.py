"""
TalentLens — AI Mock Interview Coach
FastAPI Backend
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import interview, feedback

app = FastAPI(
    title="TalentLens API",
    description="AI-powered mock interview coach",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(interview.router, prefix="/api/interview", tags=["interview"])
app.include_router(feedback.router, prefix="/api/feedback", tags=["feedback"])

@app.get("/")
def root():
    return {"status": "TalentLens API running"}

@app.get("/health")
def health():
    return {"status": "healthy"}
