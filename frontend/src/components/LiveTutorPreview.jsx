import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Bot,
  Send,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  ChevronDown,
  Mic,
  ArrowRight,
} from 'lucide-react';

const MODES = [
  {
    id: 'grammar',
    label: 'English Tutor',
    greeting:
      "Hello! I'm Mira, your AI language tutor. Type any English sentence below — I'll fix grammar, suggest natural phrasing, and explain why! ✨",
    placeholder: 'Try: "Yesterday I go to office and meeted my manager..."',
    prompts: [
      'Yesterday I go to market and buyed coffee',
      "She don't like waking up early",
      'Can we discuss about the project?',
    ],
  },
  {
    id: 'cafe',
    label: 'Café Roleplay',
    greeting:
      'Welcome to Mira Café! ☕ Pretend I am your barista. Order a drink or ask for recommendations and I will coach your English as we chat.',
    placeholder: 'Try ordering a coffee or asking for recommendations...',
    prompts: [
      'Give me one iced coffee with less sugar',
      'What drink is more better for morning?',
      'Do you have oat milk?',
    ],
  },
  {
    id: 'interview',
    label: 'Job Interview',
    greeting:
      "Hi! Let's warm up for an English job interview. Answer: \"Tell me a little about yourself\" or \"What is your biggest strength?\"",
    placeholder: 'Type your interview answer for natural coaching...',
    prompts: [
      'I am having 3 years experience in software',
      'I am good in solving team problems',
      'Please revert back me about the schedule',
    ],
  },
  {
    id: 'ielts',
    label: 'IELTS Prep',
    greeting:
      'Ready for IELTS Speaking Part 1! 🎯 Try answering: "Do you prefer living in a big city or a quiet town, and why?"',
    placeholder: 'Share a 1-2 sentence IELTS answer to see a Band 7.5+ upgrade...',
    prompts: [
      'I like city because it have many peoples and jobs',
      'In my opinion, I am agree with remote work',
      'City life is very busy since 5 years',
    ],
  },
];

const GRAMMAR_RULES = [
  {
    pattern: /\byesterday\b.*\bgo\b/i,
    issue: 'Past time marker ("yesterday") needs the past tense "went", not "go".',
    apply: (text) => text.replace(/\bgo\b/i, 'went'),
  },
  {
    pattern: /\bbuyed\b/i,
    issue: '"Buy" is irregular — its past tense is "bought", not "buyed".',
    apply: (text) => text.replace(/\bbuyed\b/gi, 'bought'),
  },
  {
    pattern: /\bmeeted\b/i,
    issue: '"Meet" is irregular — its past tense is "met", not "meeted".',
    apply: (text) => text.replace(/\bmeeted\b/gi, 'met'),
  },
  {
    pattern: /\beated\b/i,
    issue: '"Eat" is irregular — use "ate" for simple past.',
    apply: (text) => text.replace(/\beated\b/gi, 'ate'),
  },
  {
    pattern: /\bmaked\b/i,
    issue: '"Make" is irregular — its past tense is "made".',
    apply: (text) => text.replace(/\bmaked\b/gi, 'made'),
  },
  {
    pattern: /\b(he|she|it)\s+don['’]?t\b/i,
    issue: 'With "he / she / it", use "doesn\'t" instead of "don\'t".',
    apply: (text) => text.replace(/\b(he|she|it)\s+don['’]?t\b/gi, '$1 doesn\'t'),
  },
  {
    pattern: /\bdiscuss\s+about\b/i,
    issue: '"Discuss" does not take "about" — say "discuss the project" directly.',
    apply: (text) => text.replace(/\bdiscuss\s+about\b/gi, 'discuss'),
  },
  {
    pattern: /\bexplain\s+me\b/i,
    issue: 'Say "explain [something] to me" or "explain to me".',
    apply: (text) => text.replace(/\bexplain\s+me\b/gi, 'explain to me'),
  },
  {
    pattern: /\bmore\s+better\b/i,
    issue: '"Better" is already comparative — drop "more" or use "much better".',
    apply: (text) => text.replace(/\bmore\s+better\b/gi, 'much better'),
  },
  {
    pattern: /\bi\s+am\s+agree\b/i,
    issue: '"Agree" is a verb, not an adjective — say "I agree" (without "am").',
    apply: (text) => text.replace(/\bi\s+am\s+agree\b/gi, 'I agree'),
  },
  {
    pattern: /\bpeoples\b/i,
    issue: '"People" is already plural — no "-s" needed unless referring to nations.',
    apply: (text) => text.replace(/\bpeoples\b/gi, 'people'),
  },
  {
    pattern: /\binformations\b/i,
    issue: '"Information" is uncountable in English — avoid adding "-s".',
    apply: (text) => text.replace(/\binformations\b/gi, 'information'),
  },
  {
    pattern: /\bit\s+have\b/i,
    issue: 'Use singular verb "has" with "it" ("it has").',
    apply: (text) => text.replace(/\bit\s+have\b/gi, 'it has'),
  },
  {
    pattern: /\b(am|is|are)\s+having\s+(\d+|many|a lot|experience|time)\b/i,
    issue: 'For possession or experience, use simple "have" instead of "am having".',
    apply: (text) => text.replace(/\bi\s+am\s+having\b/gi, 'I have'),
  },
  {
    pattern: /\bgood\s+in\b/i,
    issue: 'Use "good at [skill/doing something]" instead of "good in".',
    apply: (text) => text.replace(/\bgood\s+in\b/gi, 'good at'),
  },
  {
    pattern: /\brevert\s+back\b/i,
    issue: '"Revert" already means "back" — in modern business English, prefer "get back to me".',
    apply: (text) =>
      text
        .replace(/\brevert\s+back\s+me\b/gi, 'get back to me')
        .replace(/\brevert\s+back\b/gi, 'get back to me'),
  },
  {
    pattern: /\bsince\s+(\d+\s+(?:year|years|month|months|day|days|week|weeks))\b/i,
    issue: 'Use "for" with a duration (e.g., "for 5 years"); "since" is for a starting point (e.g., "since 2021").',
    apply: (text) =>
      text.replace(
        /\bsince\s+(\d+\s+(?:year|years|month|months|day|days|week|weeks))\b/gi,
        'for $1'
      ),
  },
  {
    pattern: /\breturn\s+back\b/i,
    issue: '"Return" already means go/come back — avoid doubling "back".',
    apply: (text) => text.replace(/\breturn\s+back\b/gi, 'return'),
  },
  {
    pattern: /\bdidn['’]?t\s+went\b/i,
    issue: 'After "didn\'t", always use the base verb "go", not "went".',
    apply: (text) => text.replace(/\bdidn['’]?t\s+went\b/gi, "didn't go"),
  },
];

function analyzeSentence(input, modeId) {
  const cleaned = input.trim();
  let corrected = cleaned;
  const reasons = [];

  for (const rule of GRAMMAR_RULES) {
    if (rule.pattern.test(corrected)) {
      corrected = rule.apply(corrected);
      reasons.push(rule.issue);
    }
  }

  // Capitalize first letter & fix standalone lowercase "i"
  corrected = corrected.replace(/\bi\b/g, 'I');
  if (corrected.length > 0) {
    corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
  }

  // Mode-specific natural upgrade suggestions
  if (/give me one/i.test(cleaned) && modeId === 'cafe') {
    corrected = corrected.replace(/^give me one\b/i, 'Could I please have an');
    reasons.push('Polite café phrasing: "Could I please have..." sounds warm and natural.');
  }

  const changed = corrected.toLowerCase() !== cleaned.toLowerCase() || reasons.length > 0;

  if (changed) {
    return {
      reply:
        modeId === 'cafe'
          ? 'Got it! One iced coffee coming right up! ☕ Here is how to make that sound even smoother:'
          : modeId === 'ielts'
          ? 'Strong idea! Polishing a couple of grammar points like this can push your fluency closer to Band 7.5+:'
          : modeId === 'interview'
          ? 'Great point to highlight in an interview! Here is a cleaner executive phrasing:'
          : "Nice effort! You got your meaning across clearly — let's sharpen the grammar:",
      correction: {
        original: cleaned,
        improved: corrected,
        tip:
          reasons[0] ||
          'Natural capitalization and phrasing make your English sound much more fluent.',
        xp: '+15 XP',
      },
    };
  }

  if (/\b(hello|hi|hey)\b/i.test(cleaned)) {
    return {
      reply:
        'Hey there! 👋 Your greeting is spot-on. Want to try describing your day or practicing a topic for instant feedback?',
      correction: null,
    };
  }

  if (/\b(oat milk|coffee|latte|tea)\b/i.test(cleaned)) {
    return {
      reply:
        'Yes, we do! Would you like it hot or iced, and what size? (Your sentence is clear and polite — nice job!)',
      correction: {
        original: cleaned,
        improved: cleaned.endsWith('?') ? cleaned : `${corrected}?`,
        tip: 'Tip: Rising intonation at the end makes café questions sound natural and friendly.',
        xp: '+10 XP',
      },
    };
  }

  return {
    reply:
      modeId === 'ielts'
        ? 'Nice clear structure! To aim even higher in IELTS Speaking, try adding a reason using "especially because..." or "on top of that...".'
        : 'Well said — your grammar looks clean! Sign in free to continue this full conversation with Mira using voice and memory.',
    correction: {
      original: cleaned,
      improved: corrected,
      tip: 'Clear sentence structure! Continue in the full chat to get pronunciation scoring and saved vocabulary.',
      xp: '+12 XP',
    },
  };
}

export default function LiveTutorPreview({ onOpenAuth }) {
  const [modeId, setModeId] = useState('grammar');
  const currentMode = MODES.find((m) => m.id === modeId) || MODES[0];
  const [messages, setMessages] = useState([
    { id: 'welcome', role: 'assistant', text: currentMode.greeting, correction: null },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [interactionCount, setInteractionCount] = useState(0);
  const scrollRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleModeChange = (nextId) => {
    const nextMode = MODES.find((m) => m.id === nextId) || MODES[0];
    setModeId(nextId);
    setMessages([{ id: `welcome-${nextId}`, role: 'assistant', text: nextMode.greeting, correction: null }]);
    setInput('');
    setIsTyping(false);
  };

  const handleSend = (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || isTyping) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    if (rawText === undefined) setInput('');
    setIsTyping(true);
    setInteractionCount((c) => c + 1);

    const delay = prefersReducedMotion ? 50 : 420;
    setTimeout(() => {
      const result = analyzeSentence(text, modeId);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: result.reply,
          correction: result.correction,
        },
      ]);
      setIsTyping(false);
    }, delay);
  };

  return (
    <div
      id="live-tutor"
      className="relative overflow-hidden rounded-2xl border border-white/20 bg-[#0F172A]/85 shadow-[0_20px_50px_-15px_rgba(37,99,235,0.35)] backdrop-blur-md"
    >
      {/* Top Bar (matches video widget header + interactive mode selector) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.04] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#06B6D4] shadow-md shadow-[#2563EB]/30">
            <Bot className="h-4 w-4 text-white" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight text-white">AI Language Tutor</p>
            <p className="flex items-center gap-1.5 text-[11px] text-emerald-300">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Always online • Interactive demo
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <select
              aria-label="Choose AI tutor practice mode"
              value={modeId}
              onChange={(e) => handleModeChange(e.target.value)}
              className="appearance-none rounded-lg border border-white/15 bg-white/10 py-1.5 pl-3 pr-7 text-xs font-medium text-white transition-colors hover:border-[#06B6D4]/60 focus:border-[#06B6D4] focus:outline-none"
            >
              {MODES.map((m) => (
                <option key={m.id} value={m.id} className="bg-[#0F172A] text-white">
                  {m.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={() => handleModeChange(modeId)}
            aria-label="Reset demo conversation"
            title="Reset demo"
            className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Chat Messages Area */}
      <div
        ref={scrollRef}
        className="max-h-[260px] min-h-[195px] space-y-3 overflow-y-auto px-4 py-3.5 text-sm"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                  msg.role === 'user'
                    ? 'rounded-br-sm bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-md shadow-[#2563EB]/20'
                    : 'rounded-bl-sm border border-white/10 bg-white/[0.08] text-slate-100'
                }`}
              >
                {msg.text}
              </div>

              {msg.correction && (
                <div className="mt-2 w-full max-w-[95%] rounded-xl border border-emerald-400/25 bg-emerald-500/10 p-3 text-xs">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Natural Upgrade
                    </span>
                    <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                      {msg.correction.xp}
                    </span>
                  </div>
                  <p className="text-slate-300 line-through opacity-75">
                    {msg.correction.original}
                  </p>
                  <p className="mt-0.5 font-medium text-white">{msg.correction.improved}</p>
                  <p className="mt-1.5 text-[11px] text-slate-300">{msg.correction.tip}</p>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isTyping && (
          <div className="inline-flex items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.08] px-3.5 py-2.5">
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:120ms]" />
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-400 [animation-delay:240ms]" />
          </div>
        )}
      </div>

      {/* Quick Prompts + Input */}
      <div className="border-t border-white/10 bg-white/[0.03] px-4 py-3">
        <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
          <span className="mr-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
            <Sparkles className="h-3 w-3 text-[#06B6D4]" aria-hidden="true" />
            Try:
          </span>
          {currentMode.prompts.map((promptText) => (
            <button
              key={promptText}
              type="button"
              onClick={() => handleSend(promptText)}
              disabled={isTyping}
              className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200 transition-all hover:border-[#06B6D4]/60 hover:bg-[#06B6D4]/15 hover:text-white disabled:opacity-50"
            >
              “{promptText}”
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={currentMode.placeholder}
            aria-label="Type an English sentence to test the AI tutor"
            className="h-10 flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-[#06B6D4] focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/30"
          />
          <button
            type="button"
            onClick={() => onOpenAuth?.('signup')}
            title="Sign in to unlock voice microphone"
            aria-label="Sign in to unlock voice microphone"
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 transition-colors hover:border-[#06B6D4]/60 hover:text-white sm:inline-flex"
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            aria-label="Send message to AI tutor"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-md shadow-[#2563EB]/30 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        {interactionCount > 0 && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-3 py-2 text-xs">
            <span className="text-slate-200">
              Sign in free to unlock voice coaching, flashcards & memory.
            </span>
            <button
              type="button"
              onClick={() => onOpenAuth?.('signup')}
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#67E8F9] hover:text-white"
            >
              Start free
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
