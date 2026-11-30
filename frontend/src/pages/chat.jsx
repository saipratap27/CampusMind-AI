
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import {
  Send,
  Bot,
  User,
  FileText,
  Loader2,
  AlertCircle
} from "lucide-react";

const API = "http://127.0.0.1:8000/api";

function Chat() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const [documents, setDocuments] = useState([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState("");
  const [documentLoading, setDocumentLoading] = useState(true);
  const [documentError, setDocumentError] = useState("");

  const bottomRef = useRef(null);

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const response = await axios.get(`${API}/documents/list`);
        setDocuments(response.data);
      } catch (error) {
        setDocumentError("Unable to load documents.");
      } finally {
        setDocumentLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  const handleSend = async () => {
    const userQuestion = question.trim();

    if (!userQuestion || loading) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: userQuestion
      }
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await axios.post(
        `${API}/chat/ask`,
        {
          question: userQuestion,
          top_k: 5,
          document_id: selectedDocumentId
            ? Number(selectedDocumentId)
            : null
        }
      );

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.answer,
          sources: response.data.sources || []
        }
      ]);

    } catch (error) {
      let errorMessage = "Unable to get an answer. Please try again.";

      if (error.response) {
        errorMessage =
          error.response.data?.detail ||
          `Server error: ${error.response.status}`;
      } else if (error.request) {
        errorMessage =
          "Cannot connect to the backend. Please check whether the server is running.";
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: errorMessage,
          sources: [],
          isError: true
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 min-w-0 flex flex-col h-screen bg-slate-50">

      {/* Header */}
      <div className="bg-white border-b p-4 sm:p-6 shadow-sm">

        <h1 className="text-2xl font-bold text-slate-800">
          CampusMind AI Chat
        </h1>

        <p className="text-slate-500 mt-1 text-sm">
          Ask questions about your uploaded academic documents.
        </p>

        {/* Document Selection */}
        <div className="mt-4 max-w-md">

          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Select Document
          </label>

          <select
            value={selectedDocumentId}
            onChange={(e) => setSelectedDocumentId(e.target.value)}
            disabled={documentLoading}
            className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:opacity-60"
          >
            <option value="">
              All Documents
            </option>

            {documents.map((document) => (
              <option key={document.id} value={document.id}>
                {document.filename}
              </option>
            ))}
          </select>

          {documentLoading && (
            <p className="text-xs text-slate-500 mt-2">
              Loading documents...
            </p>
          )}

          {documentError && (
            <p className="text-xs text-red-500 mt-2">
              {documentError}
            </p>
          )}

          {!documentLoading && documents.length === 0 && !documentError && (
            <p className="text-xs text-slate-500 mt-2">
              Upload a document to start document-based learning.
            </p>
          )}

        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

        {messages.length === 0 && (
          <div className="text-center mt-16 sm:mt-24">

            <div className="bg-blue-100 rounded-full p-5 w-fit mx-auto">
              <Bot size={45} className="text-blue-600" />
            </div>

            <h2 className="text-2xl font-bold mt-5 text-slate-800">
              Welcome to CampusMind AI!
            </h2>

            <p className="text-slate-500 mt-2">
              Ask anything from your uploaded documents.
            </p>

          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${
              message.role === "user"
                ? "justify-end"
                : "justify-start"
            }`}
          >

            {message.role === "assistant" && (
              <div className="bg-blue-100 p-3 rounded-full h-fit shrink-0">
                <Bot className="text-blue-600" size={21} />
              </div>
            )}

            <div className="max-w-3xl min-w-0 w-fit">

              <div
                className={`p-4 rounded-2xl whitespace-pre-wrap break-words shadow-sm ${
                  message.role === "user"
                    ? "bg-blue-600 text-white rounded-br-sm"
                    : message.isError
                    ? "bg-red-50 border border-red-200 text-red-700 rounded-bl-sm"
                    : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm"
                }`}
              >
                {message.content}
              </div>

              {message.sources?.length > 0 && (
                <div className="mt-3 bg-white border border-slate-200 rounded-xl p-4">

                  <h3 className="font-semibold text-sm mb-3 text-slate-800">
                    <FileText
                      size={16}
                      className="inline mr-2 text-blue-500"
                    />
                    Sources ({message.sources.length})
                  </h3>

                  {message.sources.map((source) => (
                    <div
                      key={source.chunk_id}
                      className="border-t border-slate-100 py-3"
                    >
                      <p className="font-medium text-sm text-slate-800">
                        [{source.source_number}] {source.filename}
                      </p>

                      <p className="text-xs text-slate-500 mt-1">
                        Chunk {source.chunk_index} · Similarity:{" "}
                        {source.similarity_score}
                      </p>

                      <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap break-words">
                        {source.content}
                      </p>
                    </div>
                  ))}

                </div>
              )}

            </div>

            {message.role === "user" && (
              <div className="bg-blue-600 p-3 rounded-full h-fit shrink-0">
                <User className="text-white" size={21} />
              </div>
            )}

          </div>
        ))}

        {loading && (
          <div className="flex gap-3 items-center text-blue-600">
            <Loader2 className="animate-spin" size={22} />
            <p>CampusMind AI is thinking...</p>
          </div>
        )}

        <div ref={bottomRef} />

      </div>

      {/* Message Input */}
      <div className="bg-white border-t p-4 sm:p-5">

        <div className="max-w-4xl mx-auto flex gap-3">

          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            disabled={loading}
            placeholder="Ask a question about your documents..."
            className="flex-1 min-w-0 border border-slate-300 rounded-xl px-4 sm:px-5 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
          />

          <button
            onClick={handleSend}
            disabled={loading || !question.trim()}
            className="bg-blue-600 text-white px-4 sm:px-6 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <Send size={20} />
            )}
          </button>

        </div>

        <p className="text-xs text-slate-400 text-center mt-2">
          Press Enter to send your question.
        </p>

      </div>

    </div>
  );
}

export default Chat;
