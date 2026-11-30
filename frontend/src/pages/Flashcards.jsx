
import { useEffect, useState } from "react";
import axios from "axios";
import {
  Layers,
  Sparkles,
  Loader2,
  RefreshCw,
  BookOpen,
  Lightbulb
} from "lucide-react";

const API = "http://127.0.0.1:8000/api";

function Flashcards() {
  const [documentId, setDocumentId] = useState("");
  const [documents, setDocuments] = useState([]);
  const [flashcards, setFlashcards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [documentsLoading, setDocumentsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDocuments = async () => {
    try {
      setDocumentsLoading(true);
      setError("");

      const response = await axios.get(`${API}/documents/list`);
      setDocuments(response.data);
    } catch (err) {
      setError("Failed to load documents. Please try again.");
    } finally {
      setDocumentsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const generateFlashcards = async () => {
    if (!documentId) {
      setError("Please select a document first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setFlashcards([]);

      const response = await axios.post(
        `${API}/flashcards/generate/${documentId}`
      );

      const cards = response.data.flashcards;

      if (!Array.isArray(cards) || cards.length === 0) {
        setError("No flashcards were generated. Please try again.");
        return;
      }

      setFlashcards(cards);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Flashcard generation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen">

      <h1 className="text-3xl font-bold text-slate-800">
        AI Flashcard Generator
      </h1>

      <p className="text-slate-500 mt-2">
        Turn your uploaded documents into question-and-answer flashcards.
      </p>

      {/* Document Selection */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-3xl mt-8 shadow-sm">

        <div className="flex items-center gap-3 mb-5">
          <div className="bg-blue-100 p-3 rounded-xl">
            <BookOpen className="text-blue-600" size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-800">
              Choose Your Document
            </h2>
            <p className="text-sm text-slate-500">
              Select a document to create flashcards.
            </p>
          </div>
        </div>

        <label className="block font-medium text-slate-700 mb-2">
          Select Document
        </label>

        <select
          value={documentId}
          onChange={(e) => {
            setDocumentId(e.target.value);
            setFlashcards([]);
            setError("");
          }}
          disabled={documentsLoading || loading}
          className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
        >
          <option value="">Choose a document</option>

          {documents.map((doc) => (
            <option key={doc.id} value={doc.id}>
              {doc.filename} (ID: {doc.id})
            </option>
          ))}
        </select>

        {documentsLoading && (
          <p className="text-sm text-slate-500 mt-3">
            Loading documents...
          </p>
        )}

        {!documentsLoading && documents.length === 0 && (
          <p className="text-gray-500 mt-3">
            No documents available. Please upload a document first.
          </p>
        )}

        <button
          onClick={generateFlashcards}
          disabled={loading || documentsLoading || documents.length === 0}
          className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl mt-5 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? (
            <>
              <Loader2 size={19} className="animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles size={19} />
              Generate Flashcards
            </>
          )}
        </button>

        <button
          onClick={fetchDocuments}
          disabled={documentsLoading || loading}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mt-4 text-sm disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh Documents
        </button>

        {error && (
          <p className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 mt-4 text-sm">
            {error}
          </p>
        )}
      </div>

      {/* Flashcard Results */}
      {flashcards.length > 0 && (
        <section className="mt-8">

          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Generated Flashcards
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Review the questions and answers below.
              </p>
            </div>

            <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold">
              {flashcards.length} Cards
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

            {flashcards.map((card, index) => (
              <div
                key={index}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Layers className="text-blue-600" size={19} />
                  </div>

                  <h3 className="font-bold text-blue-700">
                    Question {index + 1}
                  </h3>
                </div>

                <p className="text-slate-800 font-medium leading-7 mb-5">
                  {card.question}
                </p>

                <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Lightbulb className="text-blue-600" size={17} />
                    <p className="font-semibold text-sm text-blue-700">
                      Answer
                    </p>
                  </div>

                  <p className="text-slate-700 leading-6">
                    {card.answer}
                  </p>
                </div>
              </div>
            ))}

          </div>
        </section>
      )}

    </main>
  );
}

export default Flashcards;
