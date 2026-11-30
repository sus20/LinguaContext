import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Navbar from "./components/Navbar";
import LibraryPage from "./pages/LibraryPage";
import ReviewPage from "./pages/ReviewPage";
import WordsPage from "./pages/VocabularyPage";
import ReaderPage from "./pages/ReaderPage";
import VocabularyPage from "./pages/VocabularyPage";

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/library" />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/vocabulary" element={<VocabularyPage />} />
        <Route path="/review" element={<ReviewPage />} />
        <Route path="/read/:documentId" element={<ReaderPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
