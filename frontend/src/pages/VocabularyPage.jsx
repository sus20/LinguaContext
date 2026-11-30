import { useEffect, useState } from "react";
import { getWords } from "../api/words.api";
import "./VocabularyPage.css";

function VocabularyPage() {
  const [words, setWords] = useState([]);

  // when the page opens, load all saved words
  useEffect(() => {
    async function loadWords() {
      const list = await getWords();
      setWords(list);
    }
    loadWords();
  }, []);

  return (
    <main className="page">
      <h1> My Vocabulary </h1>
      <p className="subtitle">{words.length} words saved</p>

      <div className="word-list">
        {words.map((w) => (
          <div key={w.id} className="word-card">
            <div className="word-card-top">
              <h3>{w.word}</h3>
              <span className="word-type">{w.word_type}</span>
            </div>
            <p className="word-translation">{w.translation}</p>
            <p className="word-sentence">{w.context_sentence}</p>
            <p className="word-muted">{w.sentence_translation}</p>
            <p className="word-source">
              📄 {w.document_filename} · page {w.page_number}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}

export default VocabularyPage;
