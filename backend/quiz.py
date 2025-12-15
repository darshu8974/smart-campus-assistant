from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))


def summarize_from_docs(docs):
    if not docs:
        return "No notes uploaded."

    text = "\n".join(docs[:5])

    prompt = f"Summarize the following notes in simple student-friendly language:\n{text}"

    res = client.chat.completions.create(
        model=os.getenv("CHAT_MODEL"),
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3
    )

    return res.choices[0].message.content


def generate_quiz_from_docs(docs, num_questions=5):
    if not docs:
        return []

    text = "\n".join(docs[:5])

    prompt = f"""
Create {num_questions} quiz questions with answers from the following content:

{text}

Format:
Q1: ...
A1: ...
"""

    res = client.chat.completions.create(
        model=os.getenv("CHAT_MODEL"),
        messages=[{"role": "user", "content": prompt}],
        temperature=0.4
    )

    return res.choices[0].message.content
