import { useEffect, useState } from "react";
import { deleteWord, getWords } from "../api/words.api";
import "./VocabularyPage.css";

// Group vocabulary words by PDF document
function groupByDocument(words) {
  const groups = {};

  for (const word of words) {
    const documentId = word.document_id;

    // Create a group if the document has not been added yet
    if (!groups[documentId]) {
      groups[documentId] = {
        id: documentId,
        name: word.document_filename.replace(/\.pdf$/i, ""),
        words: [],
      };
    }
    groups[documentId].words.push(word);
  }
  return Object.values(groups);
}

function VocabularyPage() {
  const [words, setWords] = useState([]);

  const [openGroups, setOpenGroups] = useState({});
  function toggleGroup(documentId) {
    setOpenGroups((old) => ({ ...old, [documentId]: !old[documentId] }));
  }

  // when the page opens, load all saved words
  useEffect(() => {
    async function loadWords() {
      const list = await getWords();
      setWords(list);
    }
    loadWords();
  }, []);

  async function handleDelete(word) {
    const ok = window.confirm(`Delete "${word.word}" from your vocabulary?`);
    if (!ok) return;

    try {
      await deleteWord(word.id);
      setWords((old) => old.filter((w) => w.id !== word.id));
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <main className="page">
      <h1> My Vocabulary </h1>
      <p className="subtitle">{words.length} words saved</p>

      {groupByDocument(words).map((group) => (
        <section key={group.id} className="word-group">
          <button
            className="word-group-header"
            onClick={() => toggleGroup(group.id)}
            aria-expanded={!!openGroups[group.id]}
          >
            <span className="word-group-title">📘 {group.name}</span>
            <span className="word-group-count">
              {group.words.length} {group.words.length === 1 ? "word" : "words"}
              <span className={openGroups[group.id] ? "arrow open" : "arrow"}>
                ▾
              </span>
            </span>
          </button>

          {openGroups[group.id] && (
            <div className="word-list">
              {group.words.map((w) => (
                <div key={w.id} className="word-card">
                  <button
                    className="word-delete-btn"
                    onClick={() => handleDelete(w)}
                    title="Delete"
                  >
                    ✕
                  </button>
                  <div className="word-card-top">
                    <h3>{w.word}</h3>
                    <span className="word-type">{w.word_type}</span>
                  </div>
                  <p className="word-translation">{w.translation}</p>
                  <p className="word-sentence">{w.context_sentence}</p>
                  <p className="word-muted">{w.sentence_translation}</p>
                  <p className="word-source">page {w.page_number}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
    </main>
  );
}

export default VocabularyPage;
