import { useState, useEffect, useRef } from "react";

const API = "http://localhost:8000/api";

const ROLES = [
  "Software Engineer",
  "Product Manager",
  "Data Scientist",
  "Solution Engineer",
  "Business Analyst",
  "Machine Learning Engineer",
];

const LEVELS = ["Entry", "Mid", "Senior"];

const COLORS = {
  Excellent: "#10b981",
  Strong:    "#3b82f6",
  Good:      "#f59e0b",
  "Needs Work": "#f97316",
  Weak:      "#ef4444",
};

// ── Spinner ────────────────────────────────────────────────────────────────
function Spinner() {
  return (
    <div className="spinner">
      <div /><div /><div />
    </div>
  );
}

// ── Score Ring ─────────────────────────────────────────────────────────────
function ScoreRing({ score, size = 80 }) {
  const r = size * 0.38;
  const circ = 2 * Math.PI * r;
  const fill = (score / 10) * circ;
  const color = score >= 8 ? "#10b981" : score >= 6 ? "#3b82f6" : score >= 4 ? "#f59e0b" : "#ef4444";

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#1e293b" strokeWidth={size*0.08} />
      <circle
        cx={size/2} cy={size/2} r={r} fill="none"
        stroke={color} strokeWidth={size*0.08}
        strokeDasharray={`${fill} ${circ}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size/2} ${size/2})`}
        style={{ transition: "stroke-dasharray 0.8s ease" }}
      />
      <text x={size/2} y={size/2 + size*0.06} textAnchor="middle"
        fill={color} fontSize={size*0.22} fontWeight="700" fontFamily="'DM Mono', monospace">
        {score}/10
      </text>
    </svg>
  );
}

// ── Tag ────────────────────────────────────────────────────────────────────
function Tag({ label, color = "#3b82f6" }) {
  return (
    <span style={{
      background: color + "22", color, border: `1px solid ${color}44`,
      padding: "2px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600,
    }}>{label}</span>
  );
}

// ── Question Card ──────────────────────────────────────────────────────────
function QuestionCard({ q, index, total, answer, onChange, onSubmit, loading, feedback, submitted }) {
  const typeColor = { behavioral: "#a78bfa", technical: "#38bdf8", situational: "#fb923c" };
  const diffColor = { easy: "#10b981", medium: "#f59e0b", hard: "#ef4444" };

  return (
    <div className="card question-card">
      <div className="card-header">
        <span className="q-number">Question {index + 1} of {total}</span>
        <div style={{ display: "flex", gap: 8 }}>
          <Tag label={q.type} color={typeColor[q.type] || "#3b82f6"} />
          <Tag label={q.difficulty} color={diffColor[q.difficulty] || "#3b82f6"} />
        </div>
      </div>

      <p className="question-text">{q.question}</p>

      {q.hint && !submitted && (
        <div className="hint-box">
          <span className="hint-label">💡 Hint</span>
          <span>{q.hint}</span>
        </div>
      )}

      {!submitted ? (
        <>
          <textarea
            className="answer-input"
            placeholder="Type your answer here... Aim for 3-5 sentences with specific examples."
            value={answer}
            onChange={e => onChange(e.target.value)}
            rows={5}
          />
          <button
            className="btn-primary"
            onClick={onSubmit}
            disabled={!answer.trim() || loading}
          >
            {loading ? <><Spinner /> Analyzing...</> : "Submit Answer →"}
          </button>
        </>
      ) : (
        <div className="submitted-answer">
          <div className="submitted-label">Your Answer</div>
          <p>{answer}</p>
        </div>
      )}

      {feedback && <FeedbackPanel feedback={feedback} />}
    </div>
  );
}

// ── Feedback Panel ─────────────────────────────────────────────────────────
function FeedbackPanel({ feedback }) {
  if (!feedback || !feedback.score) return (
    <div className="feedback-streaming">
      <Spinner /> <span style={{ marginLeft: 12, color: "#94a3b8" }}>Analyzing your answer...</span>
    </div>
  );

  return (
    <div className="feedback-panel">
      <div className="feedback-top">
        <ScoreRing score={feedback.score} size={90} />
        <div>
          <div className="verdict" style={{ color: COLORS[feedback.verdict] || "#3b82f6" }}>
            {feedback.verdict}
          </div>
          <div className="tip-box">{feedback.tip}</div>
        </div>
      </div>

      <div className="feedback-grid">
        <div className="feedback-section strengths">
          <div className="section-label">✅ Strengths</div>
          {feedback.strengths?.map((s, i) => <div key={i} className="feedback-item">{s}</div>)}
        </div>
        <div className="feedback-section improvements">
          <div className="section-label">⚡ Improvements</div>
          {feedback.improvements?.map((s, i) => <div key={i} className="feedback-item">{s}</div>)}
        </div>
      </div>

      {feedback.keywords_missing?.length > 0 && (
        <div className="keywords-section">
          <div className="section-label">🔑 Keywords to include</div>
          <div className="keywords">
            {feedback.keywords_missing.map((k, i) => (
              <span key={i} className="keyword">{k}</span>
            ))}
          </div>
        </div>
      )}

      <div className="model-answer">
        <div className="section-label">⭐ Model Answer</div>
        <p>{feedback.model_answer}</p>
      </div>
    </div>
  );
}

// ── Summary Screen ─────────────────────────────────────────────────────────
function SummaryScreen({ summary, role, level, onRestart }) {
  const hireColors = {
    "Strong Hire": "#10b981", "Hire": "#3b82f6",
    "Maybe": "#f59e0b", "No Hire": "#ef4444"
  };

  return (
    <div className="summary-screen">
      <div className="summary-hero">
        <div className="summary-title">Interview Complete</div>
        <div className="summary-role">{level} {role}</div>
        <div className="summary-scores">
          <ScoreRing score={summary.overall_score} size={120} />
          <div className="readiness-bar-wrap">
            <div className="readiness-label">Readiness</div>
            <div className="readiness-bar">
              <div className="readiness-fill" style={{ width: `${summary.readiness_percentage}%` }} />
            </div>
            <div className="readiness-pct">{summary.readiness_percentage}%</div>
          </div>
        </div>
        <div className="hire-badge" style={{
          background: (hireColors[summary.hire_recommendation] || "#3b82f6") + "22",
          color: hireColors[summary.hire_recommendation] || "#3b82f6",
          border: `2px solid ${hireColors[summary.hire_recommendation] || "#3b82f6"}`,
        }}>
          {summary.hire_recommendation}
        </div>
      </div>

      <div className="summary-body">
        <div className="summary-card">
          <div className="section-label">📋 Executive Summary</div>
          <p>{summary.executive_summary}</p>
        </div>

        <div className="summary-two-col">
          <div className="summary-card">
            <div className="section-label">💪 Top Strengths</div>
            {summary.top_strengths?.map((s, i) => (
              <div key={i} className="summary-item strength-item">✓ {s}</div>
            ))}
          </div>
          <div className="summary-card">
            <div className="section-label">🎯 Critical Gaps</div>
            {summary.critical_gaps?.map((g, i) => (
              <div key={i} className="summary-item gap-item">✗ {g}</div>
            ))}
          </div>
        </div>

        <div className="summary-card">
          <div className="section-label">📚 Focus Areas for Practice</div>
          <div className="focus-tags">
            {summary.focus_areas?.map((f, i) => (
              <span key={i} className="focus-tag">{f}</span>
            ))}
          </div>
        </div>

        <div className="summary-card next-steps">
          <div className="section-label">🚀 Your Action Plan</div>
          <p>{summary.next_steps}</p>
        </div>

        <button className="btn-primary btn-restart" onClick={onRestart}>
          Start New Interview →
        </button>
      </div>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen]       = useState("setup");   // setup | interview | summary
  const [role, setRole]           = useState("");
  const [level, setLevel]         = useState("Mid");
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent]     = useState(0);
  const [answers, setAnswers]     = useState({});
  const [feedbacks, setFeedbacks] = useState({});
  const [summary, setSummary]     = useState(null);
  const [loading, setLoading]     = useState(false);
  const [genLoading, setGenLoading] = useState(false);
  const [error, setError]         = useState("");

  const startInterview = async () => {
    if (!role) return;
    setGenLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/interview/generate-questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, experience_level: level }),
      });
      if (!res.ok) throw new Error("Failed to generate questions");
      const data = await res.json();
      setQuestions(data.questions);
      setAnswers({});
      setFeedbacks({});
      setCurrent(0);
      setSummary(null);
      setScreen("interview");
    } catch (e) {
      setError("Could not connect to API. Make sure the backend is running.");
    } finally {
      setGenLoading(false);
    }
  };

  const submitAnswer = async (idx) => {
    const q = questions[idx];
    const answer = answers[idx] || "";
    if (!answer.trim()) return;

    setLoading(true);
    setFeedbacks(f => ({ ...f, [idx]: null })); // show spinner

    try {
      const res = await fetch(`${API}/feedback/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q.question,
          answer,
          role,
          question_type: q.type,
        }),
      });

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value);
        const lines = buffer.split("\n");
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const payload = line.slice(6);
          if (payload === "[DONE]") break;
          try {
            const { chunk } = JSON.parse(payload);
            setFeedbacks(f => {
              const prev = typeof f[idx] === "string" ? f[idx] : "";
              const next = prev + chunk;
              // Try to parse complete JSON
              try {
                const parsed = JSON.parse(next);
                return { ...f, [idx]: parsed };
              } catch {
                return { ...f, [idx]: next };
              }
            });
          } catch {}
        }
      }
    } catch (e) {
      setError("Failed to get feedback. Check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const finishInterview = async () => {
    setLoading(true);
    try {
      const qa_pairs = questions.map((q, i) => ({
        question: q.question,
        answer: answers[i] || "",
        score: typeof feedbacks[i] === "object" ? feedbacks[i]?.score : null,
      }));
      const res = await fetch(`${API}/feedback/summary`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, experience_level: level, qa_pairs }),
      });
      const data = await res.json();
      setSummary(data);
      setScreen("summary");
    } catch (e) {
      setError("Failed to generate summary.");
    } finally {
      setLoading(false);
    }
  };

  const allAnswered = questions.length > 0 &&
    questions.every((_, i) => answers[i]?.trim() && typeof feedbacks[i] === "object" && feedbacks[i]?.score);

  // ── Setup Screen ───────────────────────────────────────────────────────
  if (screen === "setup") return (
    <div className="app">
      <div className="setup-screen">
        <div className="logo">
          <span className="logo-icon">◈</span>
          <span className="logo-text">TalentLens</span>
        </div>
        <div className="tagline">AI-Powered Mock Interview Coach</div>
        <p className="setup-desc">
          Select your target role and experience level. Get 5 realistic interview questions,
          instant AI feedback on every answer, and a full readiness report.
        </p>

        {error && <div className="error-box">{error}</div>}

        <div className="setup-form">
          <div className="form-group">
            <label>Target Role</label>
            <div className="role-grid">
              {ROLES.map(r => (
                <button key={r}
                  className={`role-btn ${role === r ? "selected" : ""}`}
                  onClick={() => setRole(r)}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Experience Level</label>
            <div className="level-group">
              {LEVELS.map(l => (
                <button key={l}
                  className={`level-btn ${level === l ? "selected" : ""}`}
                  onClick={() => setLevel(l)}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          <button className="btn-primary btn-start"
            onClick={startInterview}
            disabled={!role || genLoading}>
            {genLoading ? <><Spinner /> Generating Questions...</> : "Start Interview →"}
          </button>
        </div>

        <div className="features">
          {["5 tailored questions", "Real-time AI feedback", "Score 1–10 per answer", "Full readiness report"].map(f => (
            <div key={f} className="feature-item">✦ {f}</div>
          ))}
        </div>
      </div>
    </div>
  );

  // ── Summary Screen ─────────────────────────────────────────────────────
  if (screen === "summary" && summary) return (
    <div className="app">
      <SummaryScreen summary={summary} role={role} level={level}
        onRestart={() => { setScreen("setup"); setRole(""); }} />
    </div>
  );

  // ── Interview Screen ───────────────────────────────────────────────────
  return (
    <div className="app">
      <div className="interview-screen">
        <div className="interview-header">
          <div className="logo small">
            <span className="logo-icon">◈</span>
            <span className="logo-text">TalentLens</span>
          </div>
          <div className="interview-meta">
            <Tag label={role} color="#3b82f6" />
            <Tag label={level} color="#a78bfa" />
          </div>
          <div className="progress-dots">
            {questions.map((_, i) => (
              <div key={i} className={`dot ${i === current ? "active" : ""} ${typeof feedbacks[i] === "object" && feedbacks[i]?.score ? "done" : ""}`} />
            ))}
          </div>
        </div>

        {error && <div className="error-box">{error}</div>}

        {questions[current] && (
          <QuestionCard
            q={questions[current]}
            index={current}
            total={questions.length}
            answer={answers[current] || ""}
            onChange={v => setAnswers(a => ({ ...a, [current]: v }))}
            onSubmit={() => submitAnswer(current)}
            loading={loading}
            feedback={feedbacks[current]}
            submitted={feedbacks[current] !== undefined}
          />
        )}

        <div className="nav-buttons">
          {current > 0 && (
            <button className="btn-secondary" onClick={() => setCurrent(c => c - 1)}>
              ← Previous
            </button>
          )}
          {current < questions.length - 1 && (
            <button className="btn-secondary"
              onClick={() => setCurrent(c => c + 1)}
              disabled={!answers[current]?.trim()}>
              Next Question →
            </button>
          )}
          {current === questions.length - 1 && allAnswered && (
            <button className="btn-primary" onClick={finishInterview} disabled={loading}>
              {loading ? <><Spinner /> Generating Report...</> : "Get Final Report →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
