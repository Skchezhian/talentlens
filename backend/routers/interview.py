"""
Interview Router — generates tailored interview questions using Claude API.
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import anthropic
import json

router = APIRouter()
client = anthropic.Anthropic()

ROLE_CONTEXTS = {
    "Software Engineer":   "Focus on system design, coding problems, debugging, technical architecture, and engineering best practices.",
    "Product Manager":     "Focus on product strategy, prioritization frameworks, stakeholder management, metrics, and go-to-market thinking.",
    "Data Scientist":      "Focus on ML concepts, statistical reasoning, experiment design, data pipelines, and business impact of models.",
    "Solution Engineer":   "Focus on customer discovery, technical solutioning, demos, cross-functional collaboration, and translating business needs into technical specs.",
    "Business Analyst":    "Focus on requirements gathering, process improvement, data analysis, stakeholder communication, and translating business problems.",
    "Machine Learning Engineer": "Focus on ML system design, model deployment, MLOps, scalability, and production ML challenges.",
}


class QuestionRequest(BaseModel):
    role: str
    experience_level: str  # "Entry", "Mid", "Senior"
    focus_area: str = ""   # optional: "behavioral", "technical", "situational"


class QuestionResponse(BaseModel):
    questions: list[dict]  # [{id, question, type, difficulty}]
    role: str
    experience_level: str


@router.post("/generate-questions", response_model=QuestionResponse)
async def generate_questions(req: QuestionRequest):
    """Generate 5 tailored interview questions for a given role and experience level."""

    role_context = ROLE_CONTEXTS.get(req.role, f"Focus on skills relevant to {req.role}.")
    focus = f"Include a mix of {req.focus_area} questions." if req.focus_area else \
            "Include a mix of behavioral, technical, and situational questions."

    prompt = f"""You are an expert technical interviewer at a top tech company.

Generate exactly 5 interview questions for a {req.experience_level}-level {req.role} candidate.

Role context: {role_context}
{focus}

For each question provide:
- A realistic, specific question (not generic)
- The type: "behavioral", "technical", or "situational"  
- Difficulty: "easy", "medium", or "hard"
- A brief hint (1 sentence) about what a strong answer covers

Respond ONLY with a JSON array, no markdown, no explanation:
[
  {{
    "id": 1,
    "question": "...",
    "type": "behavioral|technical|situational",
    "difficulty": "easy|medium|hard",
    "hint": "..."
  }},
  ...
]"""

    try:
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1500,
            messages=[{"role": "user", "content": prompt}]
        )

        raw = response.content[0].text.strip()
        # Strip markdown fences if present
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        questions = json.loads(raw.strip())

        return QuestionResponse(
            questions=questions,
            role=req.role,
            experience_level=req.experience_level
        )

    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse AI response: {e}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/roles")
def get_roles():
    """Return available roles."""
    return {"roles": list(ROLE_CONTEXTS.keys())}
