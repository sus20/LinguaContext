import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getWords } from "../api/words.api";
import "./ReviewPage.css";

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
  const [selectedChoice, setSelectedChoice] = useState(null);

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

  const answered = selectedChoice !== null;

  const uniqueWords = new Set(cards.map((card) => card.word));
  const uniqueWordCount = uniqueWords.size;

  function choiceClass(choice) {
    if (!answered) return "choice-btn";
    if (choice === card.word) return "choice-btn correct";
    if (choice === selectedChoice) return "choice-btn wrong";
    return "choice-btn";
  }

  function nextCard() {
    setIndex(index + 1);
    setSelectedChoice(null);
  }

  // Fewer than 3 words → we can't make 3 answer buttons yet
  if (uniqueWordCount < TOTAL_CHOICE_COUNT) {
    return (
      <main className="page">
        <h1>Review</h1>

        <div className="flashcard">
          <p className="flashcard-sentence">📚 Almost there!</p>

          <p className="flashcard-question">
            You have {uniqueWordCount}{" "}
            {uniqueWordCount === 1 ? "word" : "words"}. Save at least{" "}
            {TOTAL_CHOICE_COUNT} words to start the review.
          </p>

          <Link to="/library" className="flashcard-btn">
            Go to my Library
          </Link>
        </div>
      </main>
    );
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

          <div className="choices">
            {choices.map((choice) => (
              <button
                key={choice}
                className={choiceClass(choice)}
                onClick={() => setSelectedChoice(choice)}
                disabled={answered}
              >
                {choice}
              </button>
            ))}
          </div>

          {answered && (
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
