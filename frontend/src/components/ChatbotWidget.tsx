import { MessageSquare, Send, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { api } from '../lib/api';

interface Message {
  role: 'user' | 'bot';
  text: string;
  quickReplies?: string[];
}

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot',
      text: 'Namaste! I am Marg, your StreamSmart AI counselor. Ask me about streams after 10th, degrees, JEE/NEET/CUET, or government colleges.',
      quickReplies: [
        'Which stream after 10th?',
        'Top govt engineering colleges?',
        'Scholarships for Class 12',
      ],
    },
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setSending(true);

    try {
      const res = await api.sendChatMessage(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: res.message,
          quickReplies: res.quickReplies,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Backend chat is currently unreachable. Try the 12-question Career Quiz or explore Degrees & Colleges directly!',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="bg-card flex h-[470px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl shadow-2xl">
          <div className="bg-mood-2 flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF5A36] text-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold leading-tight">Marg AI Counselor</p>
                <p className="text-[11px] text-slate-300">Career &amp; Stream Advisor</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#131D47] text-white'
                      : 'bg-muted-surface text-mood-2'
                  }`}
                >
                  {m.text}
                </div>
                {m.role === 'bot' && m.quickReplies && m.quickReplies.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.quickReplies.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="rounded-full border border-[var(--border-subtle)] bg-card px-2.5 py-1 text-xs font-medium text-mood-2 hover:border-[#FF5A36] hover:text-[#FF5A36]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {sending && (
              <div className="text-xs text-secondary">Marg is thinking...</div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-[var(--border-subtle)] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about streams, exams, colleges..."
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-mood-1 px-3 py-2 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="btn-accent flex h-9 w-9 items-center justify-center rounded-xl disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="btn-accent flex items-center gap-2 rounded-full px-4 py-3 text-sm font-bold shadow-lg"
        >
          <MessageSquare className="h-4 w-4" />
          <span>Ask Marg AI</span>
        </button>
      )}
    </div>
  );
}
