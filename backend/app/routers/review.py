from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import ReviewRequest, WordOut
from app.services.review_operations import apply_review, get_due_words
from app.services.word_operations import get_word

router = APIRouter(prefix="/review", tags=["review"])


@router.get("/due", response_model=list[WordOut])
def get_due_cards(db: Session = Depends(get_db)):
    """Return the flashcards that should be reviewed now."""

    return get_due_words(db)


@router.post("/{word_id}", response_model=WordOut)
def review_word(word_id: int, data: ReviewRequest, db: Session = Depends(get_db)):
    """Save how well the user knew the word (again / good / easy)."""

    word = get_word(db, word_id)
    return apply_review(db, word, data.rating)
