import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Send } from 'lucide-react';
import { PORTFOLIO } from '../../data/portfolio';
import { soundManager } from '../../lib/sound';

interface ChatMessage {
  id: number;
  sender: 'tanzeel' | 'visitor';
  text: string;
  time: string;
  mailtoHref?: string;
}

function nowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

const PixelAvatar: React.FC = () => (
  <svg
    viewBox="0 0 16 16"
    className="w-10 h-10 rounded-xl border-2 border-[var(--ink)] bg-[#1E2A44] shrink-0"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Hair */}
    <rect x="4" y="2" width="8" height="2" fill="#0B0F1A" />
    <rect x="3" y="3" width="10" height="2" fill="#0B0F1A" />
    {/* Face */}
    <rect x="4" y="5" width="8" height="5" fill="#D9A077" />
    {/* Glasses */}
    <rect x="4" y="6" width="3" height="2" fill="#141A2A" />
    <rect x="9" y="6" width="3" height="2" fill="#141A2A" />
    <rect x="7" y="6" width="2" height="1" fill="#141A2A" />
    <rect x="5" y="6" width="1" height="1" fill="#61DAFB" />
    <rect x="10" y="6" width="1" height="1" fill="#61DAFB" />
    {/* Smile */}
    <rect x="6" y="9" width="4" height="1" fill="#F6F4EF" />
    {/* Navy overshirt + white tee */}
    <rect x="2" y="11" width="12" height="5" fill="#2F5DFF" />
    <rect x="6" y="11" width="4" height="5" fill="#F6F4EF" />
  </svg>
);

export const MessagesApp: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const idRef = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);

  // Initial typing indicator -> welcome greeting
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsTyping(false);
      setMessages([
        {
          id: idRef.current++,
          sender: 'tanzeel',
          text: 'Hey! 👋 Got a project, an opportunity or just want to say hi? Drop me a message!',
          time: nowTime(),
        },
      ]);
    }, 850);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanText = text.trim();

    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!cleanText) {
      setError('Please write a short message first.');
      return;
    }

    setSending(true);
    soundManager.playSuccess();

    const visitorMsg: ChatMessage = {
      id: idRef.current++,
      sender: 'visitor',
      text: `${cleanText}\n— ${cleanName} (${cleanEmail})`,
      time: nowTime(),
    };

    const mailtoHref = `mailto:${PORTFOLIO.email}?subject=${encodeURIComponent(
      `Portfolio message from ${cleanName}`
    )}&body=${encodeURIComponent(
      `${cleanText}\n\nFrom: ${cleanName} <${cleanEmail}>`
    )}`;

    // ------------------------------------------------------------------
    // EMAIL INTEGRATION HOOK:
    // Replace the mailto fallback below with EmailJS when ready:
    //   await emailjs.send(SERVICE_ID, TEMPLATE_ID, {
    //     from_name: cleanName,
    //     reply_to: cleanEmail,
    //     message: cleanText,
    //   }, PUBLIC_KEY);
    // ------------------------------------------------------------------

    setMessages((prev) => [...prev, visitorMsg]);
    setText('');
    setIsTyping(true);

    window.setTimeout(() => {
      setIsTyping(false);
      setSending(false);
      setMessages((prev) => [
        ...prev,
        {
          id: idRef.current++,
          sender: 'tanzeel',
          text: "Thanks! I'll get back to you soon 🚀",
          time: nowTime(),
          mailtoHref,
        },
      ]);
    }, 900);
  };

  return (
    <div className="h-full flex flex-col bg-[var(--paper)]">
      {/* Chat Contact Header */}
      <div className="px-4 py-3 border-b-2 border-[var(--ink)] bg-[var(--paper-elevated)] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="relative">
            <PixelAvatar />
            <span
              title="Online"
              className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#17A589] border-2 border-[var(--paper-elevated)]"
            />
          </div>
          <div>
            <div
              className="font-extrabold text-sm text-[var(--ink)] leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {PORTFOLIO.name}
            </div>
            <div className="text-[11px] font-mono text-[var(--teal)] font-bold">
              online · replies fast
            </div>
          </div>
        </div>

        <a
          href={`mailto:${PORTFOLIO.email}`}
          className="text-[11px] font-mono text-[var(--slate)] hover:text-[var(--accent)] hover:underline hidden sm:inline"
        >
          {PORTFOLIO.email}
        </a>
      </div>

      {/* Chat Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => {
          const isMe = msg.sender === 'tanzeel';
          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className={`flex flex-col ${isMe ? 'items-start' : 'items-end'}`}
            >
              <div
                className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl border-2 border-[var(--ink)] text-xs sm:text-[13px] font-mono leading-relaxed whitespace-pre-wrap shadow-[3px_3px_0_var(--shadow-ink)] ${
                  isMe
                    ? 'bg-[var(--paper-elevated)] text-[var(--ink)] rounded-tl-sm'
                    : 'bg-[var(--cobalt)] text-white rounded-tr-sm'
                }`}
              >
                {msg.text}
                {msg.mailtoHref && (
                  <div className="mt-2.5 pt-2 border-t border-[var(--ink)]/15">
                    <a
                      href={msg.mailtoHref}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--accent)] hover:underline"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      Send directly via your email client →
                    </a>
                  </div>
                )}
              </div>
              <span className="text-[10px] font-mono text-[var(--slate)] mt-1 px-1 tabular-nums">
                {msg.time}
              </span>
            </motion.div>
          );
        })}

        {isTyping && (
          <div className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-[var(--paper-elevated)] border-2 border-[var(--ink)] shadow-[2px_2px_0_var(--shadow-ink)]">
            <span className="w-2 h-2 rounded-full bg-[var(--slate)] animate-bounce" />
            <span className="w-2 h-2 rounded-full bg-[var(--slate)] animate-bounce [animation-delay:120ms]" />
            <span className="w-2 h-2 rounded-full bg-[var(--slate)] animate-bounce [animation-delay:240ms]" />
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Composer Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="p-3.5 border-t-2 border-[var(--ink)] bg-[var(--paper-elevated)] space-y-2.5 shrink-0"
      >
        {error && (
          <div
            role="alert"
            className="text-xs font-mono font-bold text-[var(--danger)] px-1"
          >
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Your name"
            aria-label="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--paper)] border-2 border-[var(--ink)] text-xs font-mono text-[var(--ink)] placeholder:text-[var(--slate)] focus:outline-none focus:border-[var(--cobalt)]"
          />
          <input
            type="email"
            placeholder="you@company.com"
            aria-label="Your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[var(--paper)] border-2 border-[var(--ink)] text-xs font-mono text-[var(--ink)] placeholder:text-[var(--slate)] focus:outline-none focus:border-[var(--cobalt)]"
          />
        </div>

        <div className="flex items-end gap-2">
          <textarea
            rows={2}
            placeholder="Say hello or tell me about your project..."
            aria-label="Message"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 px-3 py-2 rounded-xl bg-[var(--paper)] border-2 border-[var(--ink)] text-xs font-mono text-[var(--ink)] placeholder:text-[var(--slate)] resize-none focus:outline-none focus:border-[var(--cobalt)]"
          />
          <button
            type="submit"
            disabled={sending}
            aria-label="Send message"
            className="h-[58px] px-4 rounded-xl bg-[#2F5DFF] text-white border-2 border-[var(--ink)] shadow-[3px_3px_0_var(--shadow-ink)] hover:-translate-y-0.5 active:translate-y-0.5 transition-transform flex items-center justify-center gap-1.5 font-mono text-xs font-bold shrink-0 disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default MessagesApp;
