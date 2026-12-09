import { FormEvent, useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, User, X } from 'lucide-react';
import {
  CERTIFICATIONS_PLACEHOLDER,
  PROFILE_PLACEHOLDER,
  PROJECTS_PLACEHOLDER,
  TECH_NODES_PLACEHOLDER,
} from '@/features/placeholderData';

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Ask me about technologies, projects, experience, or certifications in this portfolio.',
};

const QUICK_PROMPTS = ['What skills are listed?', 'Show projects', 'List certifications'];

function answerFromApprovedPortfolio(query: string): string {
  const q = query.toLowerCase();

  if (q.includes('tech') || q.includes('skill') || q.includes('stack') || q.includes('java')) {
    const names = TECH_NODES_PLACEHOLDER.map((t) => `${t.name} (${t.category})`).join(', ');
    return `Approved technologies configured in the Technology Nexus: ${names}.`;
  }

  if (q.includes('project') || q.includes('work') || q.includes('build')) {
    const titles = PROJECTS_PLACEHOLDER.map((p) => `${p.title} [${p.category}]`).join('; ');
    return `Published portfolio projects currently include: ${titles}. Select "Awaken Project" on any card for full architecture details.`;
  }

  if (q.includes('cert') || q.includes('credential') || q.includes('award')) {
    const certs = CERTIFICATIONS_PLACEHOLDER.map((c) => `${c.title} (${c.issuingOrganization})`).join('; ');
    return `Listed certifications: ${certs}.`;
  }

  return `I am the NEXUS Portfolio Assistant for ${PROFILE_PLACEHOLDER.displayName}. Ask me about configured technologies, projects, or certifications—I only answer from approved portfolio records.`;
}

export function AiAssistantDrawer() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);

  const drawerRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const endOfListRef = useRef<HTMLDivElement>(null);

  // Clicking outside closes the drawer while preserving typed draft and messages
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        drawerRef.current &&
        !drawerRef.current.contains(target) &&
        toggleBtnRef.current &&
        !toggleBtnRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

  useEffect(() => {
    endOfListRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  // Clicking the exit (X) mark closes AND resets the conversation for next open
  const handleExitAndClear = () => {
    setOpen(false);
    setMessages([WELCOME_MESSAGE]);
    setInput('');
  };

  const submitQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const aiBase = import.meta.env.VITE_AI_SERVICE_URL || 'http://localhost:8000/api/v1';
    let reply = '';
    try {
      const res = await fetch(`${aiBase}/assistant/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      });
      if (res.ok) {
        const data = (await res.json()) as { answer?: string };
        reply = data.answer || answerFromApprovedPortfolio(trimmed);
      } else {
        reply = answerFromApprovedPortfolio(trimmed);
      }
    } catch {
      reply = answerFromApprovedPortfolio(trimmed);
    }

    setMessages((prev) => [
      ...prev,
      { id: `a-${Date.now()}`, role: 'assistant', text: reply },
    ]);
    setLoading(false);
  };

  const handleFormSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitQuestion(input);
  };

  return (
    <>
      {/* Floating AI Assistant Toggle Button */}
      <button
        ref={toggleBtnRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle AI Portfolio Assistant"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-2xl border border-[#E07048]/50 bg-[#0E1018]/80 px-4 py-3 font-mono text-xs text-[#F3EFE6] shadow-[0_12px_36px_rgba(224,112,72,0.28)] backdrop-blur-2xl transition hover:border-[#F0906A] hover:bg-[#E07048]/20"
      >
        <Sparkles className="h-4 w-4 text-[#E07048]" />
        <span>AI Assistant</span>
      </button>

      {/* Redesigned Frosted-Glass AI Assistant Tab */}
      {open && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-label="NEXUS AI Portfolio Assistant"
          className="fixed bottom-20 right-5 z-40 flex h-[470px] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-[#F3EFE6]/18 bg-[#0E1018]/88 shadow-[0_20px_56px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#F3EFE6]/12 bg-[#141724]/70 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#E07048]/45 bg-[#E07048]/15 text-[#F0906A]">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <span className="block font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F3EFE6]">
                  NEXUS AI Assistant
                </span>
                <span className="block font-mono text-[9px] text-[#93C5FD]/85">
                  Grounded Portfolio Intelligence
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleExitAndClear}
              title="Exit & Clear Conversation"
              aria-label="Exit and clear AI Assistant"
              className="rounded-lg border border-white/10 p-1.5 text-[#D6CFC4] transition hover:border-[#E07048]/50 hover:text-[#F0906A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${
                  msg.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                    msg.role === 'user'
                      ? 'border-[#E07048]/50 bg-[#E07048]/20 text-[#F0906A]'
                      : 'border-[#93C5FD]/40 bg-[#93C5FD]/15 text-[#93C5FD]'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <User className="h-3.5 w-3.5" />
                  ) : (
                    <Bot className="h-3.5 w-3.5" />
                  )}
                </span>
                <div
                  className={`max-w-[82%] rounded-xl px-3.5 py-2.5 leading-relaxed ${
                    msg.role === 'user'
                      ? 'border border-[#E07048]/35 bg-[#E07048]/16 text-[#F3EFE6]'
                      : 'border border-[#F3EFE6]/12 bg-[#161926]/75 text-[#D6CFC4]'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <p className="font-mono text-xs text-[#93C5FD]">
                Querying approved portfolio data...
              </p>
            )}
            <div ref={endOfListRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex flex-wrap gap-1.5 border-t border-[#F3EFE6]/10 px-3 pt-2.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void submitQuestion(prompt)}
                className="rounded-lg border border-[#93C5FD]/25 bg-[#93C5FD]/10 px-2.5 py-1 font-mono text-[10px] text-[#D0E8FF] transition hover:border-[#E07048]/45 hover:text-[#F0906A]"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form onSubmit={handleFormSubmit} className="flex gap-2 p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about skills, projects..."
              className="flex-1 rounded-xl border border-[#F3EFE6]/15 bg-[#07080D]/80 px-3 py-2 text-xs text-[#F3EFE6] placeholder-[#A19B92] focus:border-[#E07048] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send question"
              className="rounded-xl border border-[#E07048]/50 bg-[#E07048]/20 px-3 py-2 text-[#F3EFE6] transition hover:bg-[#E07048]/35 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
