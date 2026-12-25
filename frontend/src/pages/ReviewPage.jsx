import { useEffect, useMemo, useState } from "react";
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

function blankWord(sentence, word) {
  const index = sentence.toLowerCase().indexOf(word.toLowerCase());
  if (index === -1) return sentence;

  return (
    <>
      {sentence.slice(0, index)}
      <span className="blank">________</span>
      {sentence.slice(index + word.length)}
    </>
  );
}

const TOTAL_CHOICE_COUNT = 3;

function makeChoices(cards, currentCard) {
  const otherWords = [];

  for (const otherCard of cards) {
    if (otherCard.word !== currentCard.word) {
      if (!otherWords.includes(otherCard.word)) {
        otherWords.push(otherCard.word);
      }
    }
  }

  const choices = [currentCard.word];

  // Pick random wrong answers
  while (choices.length < TOTAL_CHOICE_COUNT && otherWords.length > 0) {
    const randomIndex = Math.floor(Math.random() * otherWords.length);

    choices.push(otherWords[randomIndex]);

    // Remove the selected word to avoid duplicates
    otherWords.splice(randomIndex, 1);
  }

  // Move the correct answer to a random position
  const randomPosition = Math.floor(Math.random() * choices.length);

  choices[0] = choices[randomPosition];
  choices[randomPosition] = currentCard.word;

  return choices;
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
  const choices = useMemo(
    () => (card ? makeChoices(cards, card) : []),
    [cards, card],
  );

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
            „{blankWord(card.context_sentence, card.word)}“
          </p>
          <p className="flashcard-question">
            Which word fits? (meaning: {card.translation})
          </p>

          {!showAnswer && (
            <div className="choices">
              {choices.map((choice) => (
                <button
                  key={choice}
                  className="choice-btn"
                  onClick={() => setShowAnswer(true)}
                >
                  {choice}
                </button>
              ))}
            </div>
          )}

          {showAnswer && (
            <div className="flashcard-answer">
              <p>
                <strong>{card.word_type}</strong> · {card.translation}
              </p>

              <p>In this context: {card.explanation}</p>

              <p className="flashcard-muted">→ {card.sentence_translation}</p>
              <button className="flashcard-btn" onClick={nextCard}>
                Next card →
              </button>
            </div>
          )}
        </div>
      )}

      {cards.length > 0 && !card && (
        <div className="flashcard">
          <p className="flashcard-sentence">All done! 🎉</p>

          <p className="flashcard-question">
            You reviewed all {cards.length} words.
          </p>

          <button className="flashcard-btn" onClick={() => setIndex(0)}>
            Start again
          </button>
        </div>
      )}
    </main>
  );
}

export default ReviewPage;
