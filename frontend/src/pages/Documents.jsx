
import { useEffect, useState } from "react";
import axios from "axios";
import {
  UploadCloud,
  FileText,
  Trash2,
  RefreshCw,
  Search
} from "lucide-react";
import API_BASE from "../config/api";

const API = `${API_BASE}/documents`;
const MAX_FILE_SIZE = 20 * 1024 * 1024;

function Documents() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [listLoading, setListLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);

  // Semantic Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const fetchDocuments = async () => {
    try {
      setListLoading(true);

      const response = await axios.get(`${API}/list`);
      setUploadedFiles(response.data);
      setError("");
    } catch (err) {
      setError("Failed to load documents. Please refresh and try again.");
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Semantic Search function
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchError("Please enter a search question.");
      return;
    }

    try {
      setSearchLoading(true);
      setSearchError("");
      setHasSearched(true);
      setSearchResults([]);

      const response = await axios.post(`${API_BASE}/search/query`, {
        question: searchQuery.trim(),
        top_k: 5
      });

      setSearchResults(response.data.results || []);
    } catch (err) {
      setSearchResults([]);
      setSearchError(
        err.response?.data?.detail ||
        "Semantic search failed. Please try again."
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    setMessage("");
    setError("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!["pdf", "docx"].includes(extension)) {
      setError("Only PDF and DOCX files are allowed.");
      setFile(null);
      e.target.value = "";
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError("File size must not exceed 20 MB.");
      setFile(null);
      e.target.value = "";
      return;
    }

    if (selectedFile.size === 0) {
      setError("The selected file is empty.");
      setFile(null);
      e.target.value = "";
      return;
    }

    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a valid document first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await axios.post(
        `${API}/upload`,
        formData
      );

      setMessage(response.data.message || "Document uploaded successfully!");
      setFile(null);

      const fileInput = document.getElementById("document-upload");
      if (fileInput) fileInput.value = "";

      await fetchDocuments();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Document upload failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (documentId) => {
    if (!window.confirm("Are you sure you want to delete this document?")) {
      return;
    }

    try {
      setDeletingId(documentId);
      setError("");
      setMessage("");

      const response = await axios.delete(
        `${API}/delete/${documentId}`
      );

      setMessage(response.data.message || "Document deleted successfully!");

      setUploadedFiles((prev) =>
        prev.filter((doc) => doc.id !== documentId)
      );

      setSearchResults((prev) =>
        prev.filter((result) => result.document_id !== documentId)
      );

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Document deletion failed. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen">

      <h1 className="text-3xl font-bold text-slate-800">
        My Documents
      </h1>

      <p className="text-slate-500 mt-2">
        Upload, search and manage your academic documents.
      </p>

      {/* Semantic Search */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 mt-8 shadow-sm">

        <div className="flex items-center gap-3 mb-4">
          <Search size={26} className="text-blue-600" />
          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              Semantic Document Search
            </h2>
            <p className="text-sm text-slate-500">
              Find relevant information across your uploaded documents.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !searchLoading) {
                handleSearch();
              }
            }}
            placeholder="Ask something from your documents..."
            className="flex-1 border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            onClick={handleSearch}
            disabled={searchLoading}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition"
          >
            <Search size={18} />
            {searchLoading ? "Searching..." : "Search"}
          </button>
        </div>

        {searchError && (
          <p className="text-red-600 mt-3">
            {searchError}
          </p>
        )}

        {searchLoading && (
          <p className="text-blue-600 mt-4">
            Searching your documents...
          </p>
        )}

        {hasSearched && !searchLoading && !searchError && (
          <div className="mt-6">
            <h3 className="font-semibold text-slate-800 mb-3">
              Search Results ({searchResults.length})
            </h3>

            {searchResults.length === 0 ? (
              <p className="text-slate-500 bg-slate-50 rounded-lg p-4">
                No relevant results found in your documents.
              </p>
            ) : (
              searchResults.map((result, index) => (
                <div
                  key={result.chunk_id}
                  className="border border-slate-200 rounded-xl p-4 mb-3"
                >
                  <div className="flex flex-wrap justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText
                        size={19}
                        className="text-blue-600 shrink-0"
                      />
                      <span className="font-semibold text-slate-800 break-all">
                        {result.filename}
                      </span>
                    </div>

                    <span className="text-sm text-green-700 font-medium">
                      Similarity: {(result.similarity_score * 100).toFixed(2)}%
                    </span>
                  </div>

                  <p className="text-sm text-slate-500 mb-2">
                    Result {index + 1} | Chunk {result.chunk_index}
                  </p>

                  <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                    {result.content}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Document Upload */}
      <div className="bg-white border-2 border-dashed border-blue-300 rounded-2xl p-6 sm:p-12 mt-8 text-center shadow-sm">

        <UploadCloud size={50} className="mx-auto text-blue-500" />

        <h2 className="text-xl font-semibold mt-4">
          Upload your academic documents
        </h2>

        <p className="text-slate-500 mt-2">
          Supported formats: PDF and DOCX (Maximum 20 MB)
        </p>

        <input
          id="document-upload"
          type="file"
          accept=".pdf,.docx"
          onChange={handleFileChange}
          disabled={loading}
          className="mt-6 block mx-auto max-w-full text-sm"
        />

        {file && (
          <p className="mt-4 text-blue-600 font-medium break-all">
            Selected: {file.name}
          </p>
        )}

        <button
          onClick={handleUpload}
          disabled={loading || !file}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg mt-6 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {loading ? "Uploading..." : "Upload Document"}
        </button>

        {message && (
          <p className="text-green-600 mt-4 font-medium">
            {message}
          </p>
        )}

        {error && (
          <p className="text-red-600 mt-4 font-medium">
            {error}
          </p>
        )}

      </div>

      {/* Uploaded Documents */}
      <div className="mt-10">

        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-xl font-bold text-slate-800">
            Uploaded Documents ({uploadedFiles.length})
          </h2>

          <button
            onClick={fetchDocuments}
            disabled={listLoading}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 disabled:opacity-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {listLoading ? (
          <p className="text-slate-500">Loading documents...</p>
        ) : uploadedFiles.length === 0 ? (
          <div className="bg-white rounded-xl border p-8 text-center">
            <FileText size={35} className="mx-auto text-slate-400" />
            <p className="text-slate-500 mt-3">
              No documents uploaded yet.
            </p>
          </div>
        ) : (
          uploadedFiles.map((doc) => (
            <div
              key={doc.id}
              className="bg-white border border-slate-200 rounded-xl p-4 mb-3 flex flex-wrap items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FileText className="text-blue-500 shrink-0" size={24} />

                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 break-all">
                    {doc.filename}
                  </p>
                  <p className="text-sm text-slate-500">
                    Document ID: {doc.id}
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleDelete(doc.id)}
                disabled={deletingId !== null}
                className="flex items-center gap-2 text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 size={18} />
                {deletingId === doc.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          ))
        )}

      </div>

    </div>
  );
}

export default Documents;
