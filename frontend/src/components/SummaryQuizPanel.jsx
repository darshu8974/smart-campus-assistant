import React, { useState } from "react";
import axios from "axios";

export default function SummaryQuizPanel({ backendUrl, userId }) {
  const [summary, setSummary] = useState("");
  const [quiz, setQuiz] = useState(null); // IMPORTANT
  const [numQuestions, setNumQuestions] = useState(5);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  const getSummary = async () => {
    try {
      setLoadingSummary(true);
      const formData = new FormData();
      formData.append("user_id", userId);

      const res = await axios.post(`${backendUrl}/summarize`, formData);
      console.log("SUMMARY RESPONSE:", res.data);

      setSummary(res.data.summary || "No summary generated.");
    } catch (err) {
      console.error(err);
      setSummary("❌ Error while summarizing.");
    } finally {
      setLoadingSummary(false);
    }
  };

  const getQuiz = async () => {
    try {
      setLoadingQuiz(true);
      const formData = new FormData();
      formData.append("user_id", userId);
      formData.append("num_questions", numQuestions);

      const res = await axios.post(`${backendUrl}/quiz`, formData);
      console.log("QUIZ RESPONSE:", res.data);

      // 👇 HANDLE BOTH STRING & ARRAY
      setQuiz(res.data.quiz || "No quiz generated.");
    } catch (err) {
      console.error(err);
      setQuiz("❌ Error while generating quiz.");
    } finally {
      setLoadingQuiz(false);
    }
  };

  return (
    <div style={{ padding: "15px" }}>
      {/* SUMMARY */}
      <div style={{ marginBottom: "25px" }}>
        <button type="button" onClick={getSummary} disabled={loadingSummary}>
          {loadingSummary ? "Summarizing..." : "Generate Summary"}
        </button>

        {summary && (
          <div className="output-box">
            <strong>Summary:</strong>
            <p style={{ whiteSpace: "pre-wrap" }}>{summary}</p>
          </div>
        )}
      </div>

      {/* QUIZ */}
      <div>
        <label>
          No. of questions:
          <input
            type="number"
            min="1"
            max="20"
            value={numQuestions}
            onChange={(e) => setNumQuestions(e.target.value)}
            style={{ width: "60px", marginLeft: "10px" }}
          />
        </label>

        <button
          type="button"
          onClick={getQuiz}
          disabled={loadingQuiz}
          style={{ marginLeft: "10px" }}
        >
          {loadingQuiz ? "Generating..." : "Generate Quiz"}
        </button>

        {/* ✅ CASE 1: QUIZ IS STRING */}
        {typeof quiz === "string" && (
          <div className="output-box">
            <pre style={{ whiteSpace: "pre-wrap" }}>{quiz}</pre>
          </div>
        )}

        {/* ✅ CASE 2: QUIZ IS ARRAY */}
        {Array.isArray(quiz) && quiz.length > 0 && (
          <div className="output-box">
            <strong>Quiz:</strong>
            <ol>
              {quiz.map((q, idx) => (
                <li key={idx} style={{ marginBottom: "15px" }}>
                  <div><b>{q.question}</b></div>
                  <ul>
                    {q.options?.map((opt, i) => (
                      <li key={i}>{opt}</li>
                    ))}
                  </ul>
                  <div><i>Correct: {q.correct_option}</i></div>
                  {q.explanation && <div>{q.explanation}</div>}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
