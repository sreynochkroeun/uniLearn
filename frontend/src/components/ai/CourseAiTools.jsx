import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Bot,
  BookOpen,
  Loader2,
  MessageSquare,
  Minimize2
} from 'lucide-react';
import { aiService } from '../../api/aiService';

/**
 * Lightweight renderer for headings, bullet lists, and **bold** text from AI responses.
 */
const SimpleMarkdown = ({ text }) => {
  if (!text) return null;

  const formatInline = (line) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={i} className="px-1 py-0.5 bg-slate-100 text-blue-800 rounded text-[11px] font-mono">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-slate-700">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith('### ')) {
          return (
            <h4 key={idx} className="text-xs font-extrabold text-slate-900 pt-2 first:pt-0">
              {formatInline(line.slice(4))}
            </h4>
          );
        }
        if (line.startsWith('## ')) {
          return (
            <h3 key={idx} className="text-sm font-extrabold text-slate-900 pt-2 first:pt-0">
              {formatInline(line.slice(3))}
            </h3>
          );
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-indigo-600 font-bold mt-0.5">•</span>
              <span>{formatInline(line.slice(2))}</span>
            </div>
          );
        }
        return <p key={idx}>{formatInline(line)}</p>;
      })}
    </div>
  );
};

export const AiTutorWidget = ({ course }) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hi! I'm your **${course.code} AI Tutor**. Ask me anything about the syllabus or uploaded lecture slides!`,
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const starterPrompts = [
    'Summarize the key concepts in this course',
    'What terms should I remember for the exam?',
    'Explain the hardest topic simply',
  ];

  const handleSend = async (promptText) => {
    const question = (promptText ?? input).trim();
    if (!question || sending) return;

    const history = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
    const nextMessages = [...messages, { role: 'user', text: question }];
    setMessages(nextMessages);
    if (!promptText) setInput('');
    setSending(true);

    try {
      const res = await aiService.askTutor(course.id, {
        question,
        history,
      });
      setMessages([
        ...nextMessages,
        { role: 'assistant', text: res.data?.answer || 'No response received.' },
      ]);
    } catch (err) {
      setMessages([
        ...nextMessages,
        {
          role: 'assistant',
          isError: true,
          text: err?.message || 'Unable to reach AI Tutor right now.',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-blue-700 hover:from-indigo-700 hover:to-blue-800 text-white text-xs font-bold rounded-full shadow-lg transition transform hover:scale-105"
      >
        <Sparkles className="w-4 h-4" />
        Ask AI Tutor
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-40 w-[360px] sm:w-[400px] h-[520px] max-h-[82vh] bg-white border border-slate-200 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-indigo-600 to-blue-700 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 bg-white/15 rounded-lg shrink-0">
            <Bot className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold truncate">{course.code} AI Course Tutor</div>
            <div className="text-[10px] text-indigo-100 flex items-center gap-1">
              <BookOpen className="w-2.5 h-2.5" /> Grounded in course slides
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="p-1.5 hover:bg-white/15 rounded-lg transition"
          title="Minimize"
        >
          <Minimize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50/50">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 shadow-2xs ${
                msg.role === 'user'
                  ? 'bg-blue-700 text-white text-xs leading-relaxed rounded-br-xs'
                  : msg.isError
                  ? 'bg-red-50 border border-red-200 text-red-700 text-xs rounded-bl-xs'
                  : 'bg-white border border-slate-200 rounded-bl-xs'
              }`}
            >
              {msg.role === 'user' ? msg.text : <SimpleMarkdown text={msg.text} />}
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex justify-start">
            <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-xs px-3.5 py-2.5 flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              Thinking...
            </div>
          </div>
        )}

        {messages.length === 1 && !sending && (
          <div className="pt-2 space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <MessageSquare className="w-3 h-3" /> Try asking
            </div>
            <div className="flex flex-wrap gap-1.5">
              {starterPrompts.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleSend(p)}
                  className="text-left text-[11px] font-medium px-2.5 py-1.5 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-xl transition"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about lecture slides..."
          className="flex-1 text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          disabled={sending}
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl transition"
          title="Send"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
