import React, { useState } from "react";
import FileUpload from "./components/FileUpload";
import Chat from "./components/Chat";
import SummaryQuizPanel from "./components/SummaryQuizPanel";
import "./App.css";

const BACKEND_URL = "http://localhost:8000";

export default function App() {
  const [userId] = useState("student1");

  return (
    <div className="app">
      <header className="header">
        <h1>🎓 Smart Campus Assistant</h1>
        <p>
          Upload your notes, ask questions, get instant summaries and quizzes
          powered by AI.
        </p>
      </header>

      <div className="grid">
        <div className="card upload-card">
          <h2>📤 Upload Materials</h2>
          <FileUpload backendUrl={BACKEND_URL} userId={userId} />
        </div>

        <div className="card chat-card">
          <h2>💬 Ask Questions</h2>
          <Chat backendUrl={BACKEND_URL} userId={userId} />
        </div>
      </div>

      <div className="card summary-card">
        <h2>🧠 Summaries & Quizzes</h2>
        <SummaryQuizPanel backendUrl={BACKEND_URL} userId={userId} />
      </div>

      <footer className="footer">
        <p>© 2025 Smart Campus Assistant | Built for learning 🚀</p>
      </footer>
    </div>
  );
}
