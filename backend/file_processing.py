import io
import os
from typing import Optional

from pypdf import PdfReader
from docx import Document
from pptx import Presentation


def extract_text_from_pdf(file_bytes: bytes) -> str:
    text = ""
    pdf_stream = io.BytesIO(file_bytes)
    reader = PdfReader(pdf_stream)
    for page in reader.pages:
        text += page.extract_text() or ""
        text += "\n"
    return text


def extract_text_from_docx(file_bytes: bytes) -> str:
    doc_stream = io.BytesIO(file_bytes)
    document = Document(doc_stream)
    text = "\n".join([para.text for para in document.paragraphs])
    return text


def extract_text_from_pptx(file_bytes: bytes) -> str:
    ppt_stream = io.BytesIO(file_bytes)
    prs = Presentation(ppt_stream)
    texts = []
    for slide in prs.slides:
        for shape in slide.shapes:
            if hasattr(shape, "text"):
                texts.append(shape.text)
    return "\n".join(texts)


def extract_text_from_file(filename: str, file_bytes: bytes) -> str:
    ext = os.path.splitext(filename)[1].lower()

    if ext == ".pdf":
        return extract_text_from_pdf(file_bytes)
    elif ext in [".docx"]:
        return extract_text_from_docx(file_bytes)
    elif ext in [".pptx"]:
        return extract_text_from_pptx(file_bytes)
    else:
        # Assume text file
        try:
            return file_bytes.decode("utf-8", errors="ignore")
        except Exception:
            return ""
