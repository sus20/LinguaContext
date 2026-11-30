import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import PdfPage from "../components/PdfPage";
import { getDocument, getDocumentFileUrl } from "../api/documents.api";
import { explainWord } from "../api/explain.api";
import "./ReaderPage.css";
import { cleanWord } from "../utils/cleanWord";
import WordPopup from "../components/WordPopup";
import { saveWord } from "../api/words.api";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

function ReaderPage() {
  const navigate = useNavigate();
  const { documentId } = useParams();

  const [pdf, setPdf] = useState(null); // the opened PDF (null = not ready yet)
  const [popup, setPopup] = useState(null);
  const [documentInfo, setDocumentInfo] = useState(null);
  const [scale, setScale] = useState(1.5);
  const [error, setError] = useState(null);

  function zoomIn() {
    setScale((prev) => Math.min(prev + 0.25, 3)); // bigger, but max 300%
  }

  function zoomOut() {
    setScale((prev) => Math.max(prev - 0.25, 0.5)); // smaller, but min 50%
  }

  // load the PDF from the backend
  useEffect(() => {
    let stopped = false;

    async function loadDocument() {
      setPdf(null);
      setDocumentInfo(null);
      setError(null);

      try {
        // get document information
        const docInfo = await getDocument(documentId);

        // get pdf url
        const url = getDocumentFileUrl(documentId);

        const loadedPdf = await pdfjsLib.getDocument(url).promise; // pdf.js download it
        if (stopped) return;

        // save document information and PDF
        setDocumentInfo(docInfo);
        setPdf(loadedPdf);
      } catch (err) {
        if (!stopped) {
          console.error("Failed to load PDF:", err);
          setError("Unable to laod the PDF");
        }
      }
    }

    loadDocument();
    return () => {
      stopped = true;
    };
  }, [documentId]);

  async function handleMouseUp() {
    const selection = window.getSelection();
    const word = cleanWord(selection.toString());

    // a normal click (nothing selected closes the popup)
    if (word === "") {
      setPopup(null);
      return;
    }

    const line = selection.anchorNode?.parentElement?.textContent || word;

    // get the page number of the selected text
    const pageElement =
      selection.anchorNode?.parentElement?.closest(".pdf-page");
    const pageNumber = Number(pageElement?.dataset?.page);

    console.log("PageNumber:", pageNumber);

    // where is the word on the screen? -> put the popup under it.
    const rect = selection.getRangeAt(0).getBoundingClientRect();
    const x = Math.min(rect.left, window.innerWidth - 340); // not outside on the right
    const y = Math.min(rect.bottom + 8, window.innerHeight - 380); // not outside at the bottom

    // open the popup at once, with "Asking u:ai.."
    setPopup({ word, sentence: line, pageNumber, x, y, loading: true });

    // ask u:ai, then put the answer into the popup
    try {
      const result = await explainWord(word, line);
      
      setPopup((prev) =>
        prev && prev.word === word ? { ...prev, loading: false, result } : prev,
      );
    } catch (error) {
      setPopup((prev) =>
        prev && prev.word === word
          ? { ...prev, loading: false, error: error.message }
          : prev,
      );
    }
  }

  async function handleSave() {
    if (!popup?.result) return; // no u:ai answer yet → nothing to save

    setPopup((prev) => ({ ...prev, saving: true, saveError: "" }));

    try {
      await saveWord({
        document_id: Number(documentId),
        word: popup.word,
        context_sentence: popup.sentence,
        page_number: popup.pageNumber,
        translation: popup.result.translation,
        word_type: popup.result.word_type,
        explanation: popup.result.explanation,
        sentence_translation: popup.result.sentence_translation,
      });
      setPopup((prev) => prev && { ...prev, saving: false, saved: true });
    } catch (error) {
      setPopup(
        (prev) => prev && { ...prev, saving: false, saveError: error.message },
      );
    }
  }

  return (
    <div className="reader">
      <header className="reader-top">
        <span className="reader-title">
          {documentInfo ? documentInfo.filename : "Loading.."}
        </span>

        <div className="reader-actions">
          <button className="zoom-btn" onClick={zoomOut}>
            −
          </button>
          <span className="zoom-value">{Math.round(scale * 100)}%</span>
          <button className="zoom-btn" onClick={zoomIn}>
            +
          </button>
        </div>
        <button className="close-btn" onClick={() => navigate("/library")}>
          ✕
        </button>
      </header>

      <div className="reader-pages" onMouseUp={handleMouseUp}>
        {pdf &&
          Array.from({ length: pdf.numPages }, (_, i) => (
            <PdfPage key={i} pdf={pdf} pageNumber={i + 1} scale={scale} />
          ))}
      </div>
      {popup && <WordPopup popup={popup} onClose={() => setPopup(null)} onSave={handleSave} />}
    </div>
  );
}

export default ReaderPage;
