import React, { useState } from "react";
import axios from "axios";

export default function SummaryQuizPanel({ backendUrl, userId }) {
  const [summary, setSummary] = useState("");
  const [quiz, setQuiz] = useState([]);
  const [numQuestions, setNumQuestions] = useState(5);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);

  const getSummary = async () => {
    const formData = new FormData();
    formData.append("user_id", userId);

    try {
      setLoadingSummary(true);
      const res = await axios.post(`${backendUrl}/summarize`, formData);
      setSummary(res.data.summary);
    } catch (err) {
      console.error(err);
      setSummary("Error while summarizing.");
    } finally {
      setLoadingSummary(false);
    }
  };

  const getQuiz = async () => {
    const formData = new FormData();
    formData.append("user_id", userId);
    formData.append("num_questions", numQuestions);

    try {
      setLoadingQuiz(true);
      const res = await axios.post(`${backendUrl}/quiz`, formData);
      setQuiz(res.data.quiz || []);
    } catch (err) {
      console.error(err);
      setQuiz([]);
    } finally {
      setLoadingQuiz(false);
    }
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: "10px" }}>
      <div style={{ marginBottom: "15px" }}>
        <button onClick={getSummary} disabled={loadingSummary}>
          {loadingSummary ? "Summarizing..." : "Generate Summary"}
        </button>
      </div>

      {summary && (
        <div style={{ marginBottom: "20px" }}>
          <strong>Summary:</strong>
          <p style={{ whiteSpace: "pre-wrap" }}>{summary}</p>
        </div>
      )}

      <div style={{ marginBottom: "10px" }}>
        <label>
          No. of questions:&nbsp;
          <input
            type="number"
            min="1"
            max="20"
            value={numQuestions}
            onChange={(e) => setNumQuestions(e.target.value)}
            style={{ width: "60px" }}
          />
        </label>
        <button
          onClick={getQuiz}
          style={{ marginLeft: "10px" }}
          disabled={loadingQuiz}
        >
          {loadingQuiz ? "Generating..." : "Generate Quiz"}
        </button>
      </div>

      {quiz && quiz.length > 0 && (
        <div>
          <strong>Quiz:</strong>
          <ol>
            {quiz.map((q, idx) => (
              <li key={idx} style={{ marginBottom: "10px" }}>
                <div>{q.question}</div>
                <ul style={{ listStyleType: "none", paddingLeft: 0 }}>
                  {q.options &&
                    q.options.map((opt, i) => (
                      <li key={i}>{opt}</li>
                    ))}
                </ul>
                <div>
                  <em>Correct: {q.correct_option}</em>
                </div>
                {q.explanation && (
                  <div style={{ fontSize: "0.9rem" }}>
                    Explanation: {q.explanation}
                  </div>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
