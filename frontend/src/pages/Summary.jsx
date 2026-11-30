
import { useEffect, useState } from "react";
import axios from "axios";
import { FileText, Sparkles, Loader2, RefreshCw } from "lucide-react";

const API = "http://127.0.0.1:8000/api";

function Summary() {
  const [documentId, setDocumentId] = useState("");
  const [documents, setDocuments] = useState([]);
  const [summary, setSummary] = useState("");
  const [filename, setFilename] = useState("");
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
      setError("Failed to load documents. Please refresh and try again.");
    } finally {
      setDocumentsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const generateSummary = async () => {
    if (!documentId) {
      setError("Please select a document first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSummary("");
      setFilename("");

      const response = await axios.post(
        `${API}/summary/generate/${documentId}`
      );

      setFilename(response.data.filename);
      setSummary(response.data.summary || "");
      
      if (!response.data.summary) {
        setError("The AI did not return a summary. Please try again.");
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Failed to generate summary. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen">

      <h1 className="text-3xl font-bold text-slate-800">
        AI Document Summary
      </h1>

      <p className="text-slate-500 mt-2">
        Generate simple summaries from your academic documents.
      </p>

      {/* Selection Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 mt-8 max-w-3xl shadow-sm">

        <div className="flex items-center gap-3 mb-5">
          <div className="bg-blue-100 p-3 rounded-xl">
            <FileText className="text-blue-600" size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-800">
              Choose Your Document
            </h2>
            <p className="text-sm text-slate-500">
              Select a document to generate its summary.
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
            setSummary("");
            setFilename("");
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
          onClick={generateSummary}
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
              Generate Summary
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

      {/* Generated Summary */}
      {summary && (
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 mt-6 max-w-3xl shadow-sm">

          <div className="flex items-center gap-3">
            <div className="bg-green-100 p-3 rounded-xl">
              <Sparkles className="text-green-600" size={24} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Generated Summary
              </h2>

              <p className="text-sm text-slate-500 mt-1 break-all">
                Document: {filename}
              </p>
            </div>
          </div>

          <div className="mt-6 text-slate-700 leading-8 whitespace-pre-wrap">
            {summary}
          </div>

        </div>
      )}

    </main>
  );
}

export default Summary;
