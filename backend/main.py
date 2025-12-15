import os
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_PATH = os.path.join(BASE_DIR, ".env")

print("MAIN.PY Loading .env from:", ENV_PATH)
if not load_dotenv(ENV_PATH):
    print("MAIN.PY FAILED to load .env!!!")
else:
    print("MAIN.PY Loaded .env successfully.")


load_dotenv(ENV_PATH)

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from typing import List

from rag import init_vector_store, add_document_to_store, answer_question
from file_processing import extract_text_from_file
from quiz import summarize_from_docs, generate_quiz_from_docs


app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


collection = init_vector_store()


@app.get("/")
def root():
    return {"message": "Smart Campus Assistant Backend is running"}



@app.post("/upload")
async def upload_files(
    files: List[UploadFile] = File(...),
    user_id: str = Form("default_user")
):
    uploaded = []

    try:
        if not files:
            return {"status": "error", "message": "No files received"}

        
        collection.delete(where={"user_id": user_id})
        print(f"🧹 Cleared old documents for user: {user_id}")

        for f in files:
            print("📄 Received file:", f.filename)

            content = await f.read()
            if not content:
                print("⚠️ Empty file")
                continue

            text = extract_text_from_file(f.filename, content)
            print("📝 Extracted text length:", len(text))

            if not text.strip():
                print("⚠️ No readable text in file")
                continue

            doc_id = add_document_to_store(collection, text, user_id, f.filename)
            uploaded.append({
                "doc_id": doc_id,
                "filename": f.filename
            })

        return {
            "status": "success",
            "uploaded": uploaded
        }

    except Exception as e:
        print("❌ UPLOAD ERROR:", str(e))
        return {
            "status": "error",
            "message": str(e)
        }



@app.post("/ask")
async def ask(
    question: str = Form(...),
    user_id: str = Form("default_user")
):
    try:
        answer, sources = answer_question(collection, question, user_id)
        return {"answer": answer, "sources": sources}

    except Exception as e:
        print("❌ ASK ERROR:", repr(e))
        return {
            "answer": "Backend error occurred. Check server logs.",
            "error": str(e)
        }


@app.post("/summarize")
async def summarize(user_id: str = Form("default_user")):
    results = collection.get(where={"user_id": user_id})

    docs = results.get("documents", [])
    flat_docs = []

    for item in docs:
        if isinstance(item, list):
            flat_docs.extend(item)
        else:
            flat_docs.append(item)

    if not flat_docs:
        return {"summary": "No notes found. Please upload a file first."}

    summary = summarize_from_docs(flat_docs)
    return {"summary": summary}



@app.post("/quiz")
async def quiz(
    user_id: str = Form("default_user"),
    num_questions: int = Form(5)
):
    results = collection.get(where={"user_id": user_id})

    docs = results.get("documents", [])
    flat_docs = []

    for item in docs:
        if isinstance(item, list):
            flat_docs.extend(item)
        else:
            flat_docs.append(item)

    if not flat_docs:
        return {
            "quiz": [],
            "message": "No notes available. Upload a file first."
        }

    quiz_data = generate_quiz_from_docs(flat_docs, num_questions)
    return {"quiz": quiz_data}
