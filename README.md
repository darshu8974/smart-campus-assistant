# 🎓 Smart Campus Assistant

A full-stack AI-powered web application that allows students to upload notes,
ask questions, generate summaries, and take quizzes.

## 🚀 Features
- Upload PDFs / text files
- Ask questions using AI
- Generate summaries
- Auto-generate quizzes
- RAG-based search using vector database

## 🛠 Tech Stack
- Frontend: React + Vite
- Backend: FastAPI
- Vector DB: ChromaDB
- Embeddings: Sentence Transformers
- LLM: Groq (LLaMA models)

## ▶️ How to Run

### Backend
```bash
cd backend
venv\Scripts\activate
uvicorn main:app --reload --port 8000
