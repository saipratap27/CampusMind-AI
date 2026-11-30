
import { useEffect, useState } from "react";
import axios from "axios";
import { UploadCloud, FileText, Trash2, RefreshCw } from "lucide-react";

const API = "http://127.0.0.1:8000/api/documents";
const MAX_FILE_SIZE = 20 * 1024 * 1024;

function Documents() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [listLoading, setListLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState([]);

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
        err.response?.data?.detail || "Document upload failed. Please try again."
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

    } catch (err) {
      setError(
        err.response?.data?.detail || "Document deletion failed. Please try again."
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
        Upload and manage your academic documents.
      </p>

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
