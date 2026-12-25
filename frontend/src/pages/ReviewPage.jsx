import { useEffect, useState } from "react";
import { getWords } from "../api/words.api";
import "./ReviewPage.css";

function highlightWord(sentence, word) {
  const index = sentence.toLowerCase().indexOf(word.toLowerCase());

  if (index === -1) return sentence;

  return (
    <>
      {sentence.slice(0, index)}
      <mark>{sentence.slice(index, index + word.length)}</mark>
      {sentence.slice(index + word.length)}
    </>
  );
}

function ReviewPage() {
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    async function loadCards() {
      const list = await getWords();
      setCards(list);
    }
    loadCards();
  }, []);

  const card = cards[index];

  function nextCard() {
    setIndex(index + 1);
    setShowAnswer(false);
  }

  return (
    <main className="page">
      <h1>Review</h1>

      <p className="subtitle">
        Card {Math.min(index + 1, cards.length)} of {cards.length}
      </p>

      {card && (
        <div className="flashcard">
          <p className="flashcard-sentence">
            „{highlightWord(card.context_sentence, card.word)}“
          </p>

          <p className="flashcard-question">
            What does this word mean?
          </p>

          {!showAnswer && (
            <button
              className="flashcard-btn"
              onClick={() => setShowAnswer(true)}
            >
              Show answer
            </button>
          )}

          {showAnswer && (
            <div className="flashcard-answer">
              <p>
                <strong>{card.word_type}</strong> · {card.translation}
              </p>

              <p>In this context: {card.explanation}</p>

              <p className="flashcard-muted">
                → {card.sentence_translation}
              </p>
              <button
                className="flashcard-btn"
                onClick={nextCard}
              >
                Next card →
              </button>

            </div>
          )}
        </div>
      )}

      {cards.length > 0 && !card && (
        <div className="flashcard">
          <p className="flashcard-sentence">
            All done! 🎉
          </p>

          <p className="flashcard-question">
            You reviewed all {cards.length} words.
          </p>

          <button
            className="flashcard-btn"
            onClick={() => setIndex(0)}
          >
            Start again
          </button>
        </div>
      )}

    </main>
  );
}

export default ReviewPage;