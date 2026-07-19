import { useEffect, useRef, useState } from "react";
import axios from "axios";

const BACKEND_URL = "http://localhost:5000/chat";
const UPLOAD_URL = "http://localhost:5000/upload";

export default function App() {
  const [userId] = useState("user123");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");
  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, uploading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const currentInput = input;
    setMessages((prev) => [...prev, { role: "user", text: currentInput }]);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(BACKEND_URL, {
        userId,
        message: currentInput,
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res.data.answer
        }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "❌ Server error" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("userId", userId);
    formData.append("file", file);

    setUploading(true);
    setUploadMessage("");

    try {
      const res = await axios.post(UPLOAD_URL, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setUploadMessage(`Uploaded ${res.data.documentName} successfully (${res.data.chunkCount} chunks).`);
    } catch {
      setUploadMessage("❌ PDF upload failed. Please try again.");
    } finally {
      setUploading(false);
      event.target.value = null;
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-100 to-gray-200 flex items-center justify-center px-4">
      <div className="w-full max-w-md h-140 bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b text-center font-semibold bg-gray-50 shrink-0">
           Assist Chatbot 🤖
        </div>

        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          {uploadMessage && (
            <div className="px-4 py-3 rounded-2xl bg-green-100 text-sm text-green-900 border border-green-200">
              {uploadMessage}
            </div>
          )}

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-end gap-2 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm shrink-0">
                  B
                </div>
              )}

              <div className="max-w-[75%] space-y-1">
                <div
                  className={`px-4 py-2 rounded-2xl text-sm leading-relaxed wrap-break-word ${
                    msg.role === "user"
                      ? "bg-green-200 rounded-br-none"
                      : "bg-gray-200 rounded-bl-none"
                  }`}
                >
                  {msg.text}
                </div>
              </div>

              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center text-sm shrink-0">
                  U
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-sm text-gray-400 italic">
              <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm shrink-0">
                B
              </div>
              <div className="bg-gray-200 px-4 py-2 rounded-2xl rounded-bl-none">
                Bot is typing…
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="p-3 border-t flex flex-col gap-2 bg-gray-50 shrink-0">
          <div className="flex gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={handleUploadClick}
              className="bg-gray-200 hover:bg-gray-300 disabled:opacity-50 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium"
            >
              Upload PDF
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              onClick={sendMessage}
              disabled={loading}
              className="ml-auto bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-medium"
            >
              Send
            </button>
          </div>
          <input
            className="w-full border rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
}
