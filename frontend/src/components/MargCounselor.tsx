import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageSquare, Send, X } from 'lucide-react';
import { askMargCounselor } from '../lib/api';
import { ChatMessage } from '../types/api';

const QUICK_REPLIES = [
  'Which stream after 10th?',
  'Top govt engineering colleges?',
  'Scholarships for Class 12',
];

interface MargCounselorProps {
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function MargCounselor({ isOpen: controlledOpen, onOpenChange }: MargCounselorProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onOpenChange?.(next);
  };

  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'counselor',
      text: 'Namaste! I am Marg, your StreamSmart counselor. Ask me about choosing Science, Commerce, or Arts after Class 10th, government colleges, entrance exams, or scholarships.',
      timestamp: 'Now',
      suggestedLinks: [
        { label: 'Take Career Quiz', to: '/quiz' },
        { label: 'Explore Govt Colleges', to: '/colleges' },
      ],
    },
  ]);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const reply = await askMargCounselor(trimmed);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'counselor',
        text: reply.text,
        timestamp: new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        suggestedLinks: reply.suggestedLinks,
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  return (
    <>
      {/* Floating trigger */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Marg AI Counselor"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-md cursor-pointer whitespace-nowrap shrink-0 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: 'var(--inverted-bg)',
            color: 'var(--inverted-text)',
            border: '1px solid var(--border-hairline)',
            outlineColor: 'var(--primary)',
          }}
        >
          <span
            className="inline-flex items-center justify-center w-6 h-6 rounded-lg"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold">Marg AI Counselor</span>
        </button>
      )}

      {/* Counselor drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Marg AI Counselor"
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[520px] max-h-[74vh] flex flex-col rounded-3xl shadow-xl overflow-hidden"
          style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          {/* Drawer header */}
          <div
            className="flex items-center justify-between px-5 py-4"
            style={{
              backgroundColor: 'var(--inverted-bg)',
              color: 'var(--inverted-text)',
              borderBottom: '1px solid var(--border-hairline)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="inline-flex items-center justify-center w-8 h-8 rounded-xl shrink-0"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold truncate">Marg AI Counselor</p>
                <p className="text-xs opacity-75 truncate">Class 10th &amp; 12th Guidance</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Marg AI Counselor"
              className="p-2 rounded-xl cursor-pointer transition-opacity hover:opacity-80"
              style={{ color: 'var(--inverted-text)' }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Conversation messages */}
          <div
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
            style={{ backgroundColor: 'var(--background)' }}
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className="max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
                    style={
                      isUser
                        ? {
                            backgroundColor: 'var(--primary)',
                            color: 'var(--on-primary)',
                          }
                        : {
                            backgroundColor: 'var(--surface-elevated)',
                            color: 'var(--text)',
                            border: '1px solid var(--border-hairline)',
                          }
                    }
                  >
                    <p>{msg.text}</p>
                    {msg.suggestedLinks && msg.suggestedLinks.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {msg.suggestedLinks.map((link) => (
                          <Link
                            key={link.to + link.label}
                            to={link.to}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-opacity hover:opacity-85"
                            style={{
                              backgroundColor: 'var(--surface-tint-primary)',
                              color: 'var(--text)',
                            }}
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                  <span
                    className="mt-1 px-1 text-[11px] tabular-nums"
                    style={{ color: 'var(--text-subtle)' }}
                  >
                    {msg.timestamp}
                  </span>
                </div>
              );
            })}
            {isSending && (
              <div className="text-xs px-2 py-1" style={{ color: 'var(--text-muted)' }}>
                Marg is preparing guidance...
              </div>
            )}
            <div ref={listEndRef} />
          </div>

          {/* Quick-reply chips */}
          <div
            className="px-4 pt-3 pb-2 flex flex-wrap gap-1.5"
            style={{
              backgroundColor: 'var(--surface-elevated)',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="px-2.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer transition-colors"
                style={{
                  backgroundColor: 'var(--surface-tint-accent)',
                  color: 'var(--text)',
                }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Message input */}
          <form
            onSubmit={handleFormSubmit}
            className="p-3 flex items-center gap-2"
            style={{ backgroundColor: 'var(--surface-elevated)' }}
          >
            <label htmlFor="marg-chat-input" className="sr-only">
              Ask Marg a career or stream question
            </label>
            <input
              id="marg-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about streams, colleges, exams..."
              className="ss-input flex-1 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              aria-label="Send message"
              className="ss-btn-primary p-2.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
