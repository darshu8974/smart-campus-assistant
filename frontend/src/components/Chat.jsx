import React, { useState } from "react";
import axios from "axios";

export default function Chat({ backendUrl, userId }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState([]);

  const askQuestion = async () => {
    if (!question.trim()) return;

    const formData = new FormData();
    formData.append("question", question);
    formData.append("user_id", userId);

    try {
      setAnswer("Thinking...");
      setSources([]);
      const res = await axios.post(`${backendUrl}/ask`, formData);
      setAnswer(res.data.answer);
      setSources(res.data.sources || []);
    } catch (err) {
      console.error(err);
      setAnswer("Error while getting answer.");
    }
  };

  return (
    <div style={{ border: "1px solid #ccc", padding: "10px" }}>
      <textarea
        rows={3}
        style={{ width: "100%", marginBottom: "10px" }}
        placeholder="Ask something from your notes..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />
      <button onClick={askQuestion}>Ask</button>

      <div style={{ marginTop: "10px" }}>
        <strong>Answer:</strong>
        <p style={{ whiteSpace: "pre-wrap" }}>{answer}</p>
      </div>

      {sources && sources.length > 0 && (
        <div>
          <strong>Sources:</strong>
          <ul>
            {sources.map((s, idx) => (
              <li key={idx}>
                {s.filename} (chunk {s.chunk_index})
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
