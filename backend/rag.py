import os
import uuid
from typing import List, Tuple

import chromadb
from chromadb.config import Settings
from sentence_transformers import SentenceTransformer
from groq import Groq
from dotenv import load_dotenv


load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))


embedder = SentenceTransformer("all-MiniLM-L6-v2")


def init_vector_store():
    chroma_client = chromadb.PersistentClient(
        path="chroma_db",
        settings=Settings(anonymized_telemetry=False)
    )
    return chroma_client.get_or_create_collection(name="student_notes")


def chunk_text(text: str, chunk_size=500, overlap=100):
    words = text.split()
    chunks = []
    start = 0

    while start < len(words):
        end = start + chunk_size
        chunks.append(" ".join(words[start:end]))
        start = end - overlap
        if start < 0:
            start = 0

    return chunks


def embed_texts(texts: List[str]) -> List[List[float]]:
    return embedder.encode(texts).tolist()


def add_document_to_store(collection, text, user_id, filename):
    doc_id = str(uuid.uuid4())
    chunks = chunk_text(text)
    embeddings = embed_texts(chunks)

    ids, metadatas, documents = [], [], []

    for i, chunk in enumerate(chunks):
        ids.append(f"{doc_id}_{i}")
        documents.append(chunk)
        metadatas.append({
            "doc_id": doc_id,
            "user_id": user_id,
            "filename": filename
        })

    collection.add(
        ids=ids,
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas
    )

    return doc_id



def answer_question(collection, question, user_id, top_k=5):
    q_emb = embed_texts([question])[0]

    results = collection.query(
        query_embeddings=[q_emb],
        n_results=top_k,
        where={"user_id": user_id}
    )

    docs = results.get("documents", [[]])[0]

    if not docs:
        return "No relevant information found in your uploaded notes.", []

    context = "\n\n".join(docs)

    prompt = f"""
You are a Smart Campus Assistant.

Answer ONLY using the context below.
If the answer is not present, say:
"Not available in uploaded notes."

Context:
{context}

Question:
{question}
"""

    # ✅ HARD-CODE SAFE GROQ MODEL
    response = client.chat.completions.create(
    model=os.getenv("CHAT_MODEL"),
    messages=[{"role": "user", "content": prompt}],
    temperature=0.2
)


    answer = response.choices[0].message.content.strip()

    return answer, []
