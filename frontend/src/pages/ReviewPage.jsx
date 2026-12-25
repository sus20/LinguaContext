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

  useEffect(() => {
    async function loadCards() {
      const list = await getWords();
      setCards(list);
    }
    loadCards();
  }, []);

  const card = cards[0];

  return (
    <main className="page">
      <h1>Review</h1>
      <p className="subtitle">{cards.length} cards to review </p>
      {card && (
        <div className="flashcard">
          <p className="flashcard-sentence">
            „{highlightWord(card.context_sentence, card.word)}“
          </p>
          <p className="flashcard-question">What does this word mean?</p>
        </div>
      )}
    </main>
  );
}

export default ReviewPage;
