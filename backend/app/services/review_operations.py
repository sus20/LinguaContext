from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.models import Word

# Number of days until the next review for each box
REVIEW_INTERVAL_DAYS = {
    1: 1,
    2: 3,
    3: 7,
    4: 14,
    5: 30,
}

MAX_BOX = 5
AGAIN_DELAY = timedelta(minutes=10)


def get_due_words(db: Session) -> list[Word]:
    """Return all words whose review time has come, oldest first."""

    now = datetime.now(timezone.utc)

    return (
        db.query(Word)
        .filter(Word.next_review_at <= now)
        .order_by(Word.next_review_at)
        .all()
    )

def apply_review(db:Session, word: Word, rating:str) -> Word:
    """Move the word to its new Leiter box and set the next review time."""

    now = datetime.now(timezone.utc)

    if rating == "again":
        word.leitner_box = 1
        word.next_review_at = now + AGAIN_DELAY
    else:
        step = 1 if rating == "good" else 2 # good: +1, easy: +2
        word.leitner_box = min (word.leitner_box + step, MAX_BOX)
        days = REVIEW_INTERVAL_DAYS[word.leitner_box]
        word.next_review_at = now + timedelta(days=days)

    try:
        db.commit()
        db.refresh(word)
    except Exception:
        db.rollback()
        raise

    return word