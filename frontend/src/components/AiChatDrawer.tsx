"use client";

import { useState } from "react";
import { X, Send, Sparkles } from "lucide-react";
import { askAiCopilot } from "@/lib/api";

const STARTER_PROMPTS = [
  "Which department generated the highest revenue?",
  "Compare Cardiology vs Orthopedic average billing.",
  "Which district has the highest Hypertension cases?",
];

export default function AiChatDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    { role: "ai", text: "Hi! Ask me anything about the active hospital dataset." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  async function sendQuestion(q: string) {
    if (!q.trim() || loading) return;
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);
    try {
      const res = await askAiCopilot(q);
      setMessages((prev) => [...prev, { role: "ai", text: res.answer }]);
    } catch {
      setMessages((prev) => [...prev, { role: "ai", text: "Error contacting AI backend." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30 print:hidden">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-indigo-600 text-white">
          <div className="flex items-center gap-2 font-bold">
            <Sparkles className="w-5 h-5" /> Ask MedSight AI
          </div>
          <button onClick={onClose} className="p-1 hover:bg-indigo-500 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-xl text-sm whitespace-pre-wrap ${
                m.role === "user"
                  ? "bg-indigo-600 text-white ml-10"
                  : "bg-slate-100 text-slate-800 mr-6"
              }`}
            >
              {m.text}
            </div>
          ))}
          {loading && <div className="text-xs text-slate-400">Analyzing dataset...</div>}
        </div>

        <div className="px-4 py-2 flex flex-wrap gap-1.5 border-t border-slate-100">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => sendQuestion(p)}
              className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
            >
              {p}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); sendQuestion(input); }}
          className="p-3 border-t border-slate-200 flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about revenue, diseases, districts..."
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-3 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
