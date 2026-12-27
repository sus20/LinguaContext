from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import Document, Word
from app.schemas import WordCreate


def get_document(db: Session, document_id: int) -> Document:
    """Find the document or raise an error."""

    document = db.get(Document, document_id)

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    return document


def find_existing_word(db: Session, data: WordCreate) -> Word | None:
    """Find a word that is already saved for this document."""

    return db.query(Word).filter(
        Word.document_id == data.document_id,
        Word.word == data.word,
        Word.context_sentence == data.context_sentence,
    ).first()


def create_word(db: Session, data: WordCreate) -> Word:
    """Create and save a new word in the database."""

    word = Word(**data.model_dump())

    try:
        db.add(word)
        db.commit()
        db.refresh(word)
    except Exception:
        db.rollback()
        raise

    return word


def get_all_words(db: Session) -> list[Word]:
    """return all saved words, newest first"""
    return db.query(Word).order_by(Word.created_at.desc()).all()

def get_word(db: Session, word_id: int) -> Word:
    """Find one saved word or raise an error."""
    word = db.get (Word, word_id)

    if word is None:
        raise HTTPException(
            status_code=404,
            detail="Word not found"
        )
    return word

def delete_word(db: Session, word:Word) -> None:
    """Delete a saved word form the database."""

    try:
        db.delete(word)
        db.commit()
    except Exception:
        db.rollback()
        raise