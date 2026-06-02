"""
Feedback Router — scores interview answers and provides detailed AI feedback.
Streams the response for real-time feel.
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import anthropic
import json

router = APIRouter()
client = anthropic.Anthropic()


class FeedbackRequest(BaseModel):
    question: str
    answer: str
    role: str
    question_type: str  # behavioral, technical, situational


class SummaryRequest(BaseModel):
    role: str
    experience_level: str
    qa_pairs: list[dict]  # [{question, answer, score}]


@router.post("/analyze")
async def analyze_answer(req: FeedbackRequest):
    """
    Score and analyze a single interview answer.
    Streams response for real-time display.
    """

    prompt = f"""You are an expert interviewer evaluating a {req.role} candidate.

Question ({req.question_type}): {req.question}

Candidate's answer: {req.answer}

Provide structured feedback in this EXACT JSON format (no markdown):
{{
  "score": <integer 1-10>,
  "verdict": "<one of: Excellent | Strong | Good | Needs Work | Weak>",
  "strengths": ["<specific strength 1>", "<specific strength 2>"],
  "improvements": ["<specific improvement 1>", "<specific improvement 2>"],
  "model_answer": "<A concise 3-4 sentence model answer that would score 9-10>",
  "keywords_used": ["<relevant keyword found in answer>"],
  "keywords_missing": ["<important keyword/concept missing from answer>"],
  "tip": "<One actionable tip to immediately improve this answer>"
}}

Be specific, honest, and constructive. Reference the actual content of their answer."""

    def stream():
        try:
            with client.messages.stream(
                model="claude-sonnet-4-20250514",
                max_tokens=1000,
                messages=[{"role": "user", "content": prompt}]
            ) as stream:
                for text in stream.text_stream:
                    yield f"data: {json.dumps({'chunk': text})}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(stream(), media_type="text/event-stream")


@router.post("/summary")
async def generate_summary(req: SummaryRequest):
    """
    Generate an overall interview performance summary after all questions.
    """

    qa_text = "\n\n".join([
        f"Q{i+1}: {pair['question']}\nAnswer: {pair['answer']}\nScore: {pair.get('score', 'N/A')}/10"
        for i, pair in enumerate(req.qa_pairs)
    ])

    prompt = f"""You are a senior hiring manager reviewing a complete mock interview for a {req.experience_level} {req.role} role.

Here are all the questions and answers:

{qa_text}

Provide a final assessment in this EXACT JSON format (no markdown):
{{
  "overall_score": <integer 1-10>,
  "hire_recommendation": "<one of: Strong Hire | Hire | Maybe | No Hire>",
  "executive_summary": "<2-3 sentences overall assessment>",
  "top_strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "critical_gaps": ["<gap 1>", "<gap 2>"],
  "focus_areas": ["<what to practice 1>", "<what to practice 2>", "<what to practice 3>"],
  "readiness_percentage": <integer 0-100>,
  "next_steps": "<Specific 2-3 sentence action plan to prepare better>"
}}"""

    try:
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1000,
            messages=[{"role": "user", "content": prompt}]
        )
        raw = response.content[0].text.strip()
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"):
                raw = raw[4:]
        return json.loads(raw.strip())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
