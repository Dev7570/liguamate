import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  ArrowRight,
  Volume2,
  Play,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  Users,
  Award,
  Layers,
  Gamepad2,
  BarChart3,
  MessageSquare,
  Mic,
} from 'lucide-react';

const CHAT_SAMPLES = [
  {
    topic: 'Introduce Yourself',
    user: 'Hi Mira! I want improve my spoken English for college.',
    mira: "I'd love to help with that! You only missed a tiny 'to' ('want to improve'). Tell me — what are you studying?",
    memory: 'Saved memory: Learning English for college',
  },
  {
    topic: 'Travel Roleplay',
    user: 'Excuse me, where is the boarding gate for London?',
    mira: 'Clear and polite! At JFK, Terminal 4 Gates B22–B28 are straight ahead past security. Have a great flight!',
    memory: 'Active roleplay: Airport Helper',
  },
  {
    topic: 'Job Interview',
    user: 'I am having 2 years experience in web development.',
    mira: 'Nice confidence! For experience, say "I have 2 years of experience in web development" — sounds much sharper to interviewers.',
    memory: 'Grammar note: have vs am having',
  },
];

const PRON_WORDS = [
  {
    word: 'entrepreneur',
    phonetic: '/ˌɒntrəprəˈnɜːr/',
    stress: 'en-tre-pre-NEUR (stress on final syllable)',
    tip: 'Soften the middle "tre-pre" quickly and hold the final "-neur" sound.',
    score: 91,
  },
  {
    word: 'comfortable',
    phonetic: '/ˈkʌmftərbəl/',
    stress: 'COMF-ter-bul (3 syllables, not 4)',
    tip: 'Native speakers compress "-for-" cleanly into "COMF-tər-bəl".',
    score: 94,
  },
  {
    word: 'ubiquitous',
    phonetic: '/juːˈbɪkwɪtəs/',
    stress: 'yoo-BIK-wi-tus',
    tip: 'Start with a clear "yoo" sound and keep the stress crisp on "-BIK-".',
    score: 88,
  },
];

const GRAMMAR_EXAMPLES = [
  {
    title: 'Past Tense',
    before: 'Yesterday I go to office and meeted my manager.',
    after: 'Yesterday I went to the office and met my manager.',
    note: 'Use irregular past verbs "went" and "met" with "Yesterday", plus "the office".',
  },
  {
    title: 'Business Prepositions',
    before: 'Let us discuss about the launch and revert back soon.',
    after: 'Let us discuss the launch and follow up soon.',
    note: '"Discuss" takes a direct object without "about"; prefer "follow up" over "revert back".',
  },
  {
    title: 'Duration & Present Perfect',
    before: 'I am living in Delhi since 3 years.',
    after: 'I have lived in Delhi for 3 years.',
    note: 'Use "for" with time lengths ("3 years") and "have lived" for ongoing duration.',
  },
];

const SRS_DECK = [
  {
    front: 'Serendipity',
    phonetic: '/ˌsɛrənˈdɪpɪti/',
    back: 'Finding something valuable or pleasant unexpectedly.',
    example: 'Meeting my language partner at that café was pure serendipity.',
  },
  {
    front: 'Concise',
    phonetic: '/kənˈsaɪs/',
    back: 'Expressing much in few words; clear and brief.',
    example: 'Her concise answer earned full marks in IELTS Part 3.',
  },
  {
    front: 'Inevitable',
    phonetic: '/ɪnˈɛvɪtəbəl/',
    back: 'Certain to happen; unavoidable.',
    example: 'With daily speaking practice, fluency becomes inevitable.',
  },
];

const MATCH_PAIRS = [
  { id: '1', word: 'Eloquent', meaning: 'Fluent & persuasive' },
  { id: '2', word: 'Concise', meaning: 'Brief and clear' },
  { id: '3', word: 'Hesitate', meaning: 'Pause before speaking' },
  { id: '4', word: 'Resilient', meaning: 'Bounces back quickly' },
];

const FEATURE_META = {
  conversations: {
    title: 'AI Conversations with Mira',
    subtitle: 'Natural streamed chats with long-term memory and warm coaching.',
    icon: MessageSquare,
    accent: 'from-[#2563EB] to-[#06B6D4]',
  },
  pronunciation: {
    title: 'Pronunciation Lab',
    subtitle: 'Listen, speak with your mic, and get phonetic & syllable stress feedback.',
    icon: Mic,
    accent: 'from-[#06B6D4] to-[#38BDF8]',
  },
  grammar: {
    title: 'Grammar Correction',
    subtitle: 'Side-by-side inline fixes that explain the rule without slowing down your chat.',
    icon: Sparkles,
    accent: 'from-[#7C3AED] to-[#2563EB]',
  },
  exam: {
    title: 'IELTS & TOEFL Mock Exams',
    subtitle: 'Timed preparation & speaking simulations with CEFR band scorecards.',
    icon: Award,
    accent: 'from-[#2563EB] to-[#7C3AED]',
  },
  flashcards: {
    title: 'Smart Flashcards (SRS)',
    subtitle: 'SM-2 spaced repetition decks synced with your chat vocabulary.',
    icon: Layers,
    accent: 'from-[#06B6D4] to-[#10B981]',
  },
  exchange: {
    title: 'Live Language Exchange',
    subtitle: 'Real-time WebSocket practice chat with instant AI partner matching fallback.',
    icon: Users,
    accent: 'from-[#2563EB] to-[#06B6D4]',
  },
  exercises: {
    title: 'Smart Exercises & Games',
    subtitle: 'Playable Word Match, Fill-in-the-Blanks, and XP-rewarded vocabulary quizzes.',
    icon: Gamepad2,
    accent: 'from-[#7C3AED] to-[#06B6D4]',
  },
  insights: {
    title: 'Fluency & Progress Insights',
    subtitle: 'Track fluency trends, grammar accuracy, top weak spots, and daily streaks.',
    icon: BarChart3,
    accent: 'from-[#0284C7] to-[#2563EB]',
  },
};

function ChatDemo({ onTryLiveTutor }) {
  const [idx, setIdx] = useState(0);
  const sample = CHAT_SAMPLES[idx];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CHAT_SAMPLES.map((s, i) => (
          <button
            key={s.topic}
            type="button"
            onClick={() => setIdx(i)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
              idx === i
                ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white'
                : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {s.topic}
          </button>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-white/10 bg-[#0B1120]/70 p-4">
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-3.5 py-2.5 text-sm text-white">
          {sample.user}
        </div>
        <div className="max-w-[88%] rounded-2xl rounded-bl-sm border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-slate-100">
          {sample.mira}
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] text-cyan-200">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          {sample.memory}
        </div>
      </div>

      <button
        type="button"
        onClick={onTryLiveTutor}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8] hover:text-white"
      >
        Type your own sentence in the Live AI Tutor
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function PronunciationDemo() {
  const [selected, setSelected] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [scoreShown, setScoreShown] = useState(false);
  const item = PRON_WORDS[selected];

  const handleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setScoreShown(true);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(item.word);
    utter.lang = 'en-US';
    utter.rate = 0.88;
    utter.onstart = () => setSpeaking(true);
    utter.onend = () => {
      setSpeaking(false);
      setScoreShown(true);
    };
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {PRON_WORDS.map((w, i) => (
          <button
            key={w.word}
            type="button"
            onClick={() => {
              setSelected(i);
              setScoreShown(false);
            }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
              selected === i
                ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white'
                : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {w.word}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-white/15 bg-[#0B1120]/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xl font-bold text-white">{item.word}</p>
            <p className="text-xs text-cyan-300">{item.phonetic}</p>
          </div>
          <button
            type="button"
            onClick={handleSpeak}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-500/25"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            {speaking ? 'Playing...' : 'Hear Pronunciation'}
          </button>
        </div>

        <p className="mt-3 text-xs text-slate-300">
          <strong className="text-white">Stress:</strong> {item.stress}
        </p>
        <p className="mt-1 text-xs text-slate-400">{item.tip}</p>

        {scoreShown && (
          <div className="mt-3 rounded-lg border border-emerald-400/25 bg-emerald-500/10 p-2.5 text-xs text-emerald-200">
            Sample Whisper + AI Evaluation Score: <strong>{item.score}/100</strong> (Excellent intelligibility)
          </div>
        )}
      </div>
    </div>
  );
}

function GrammarDemo({ onTryLiveTutor }) {
  const [idx, setIdx] = useState(0);
  const g = GRAMMAR_EXAMPLES[idx];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {GRAMMAR_EXAMPLES.map((item, i) => (
          <button
            key={item.title}
            type="button"
            onClick={() => setIdx(i)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${
              idx === i
                ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white'
                : 'border border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border border-white/15 bg-[#0B1120]/70 p-4 text-sm">
        <div className="rounded-lg border border-rose-400/25 bg-rose-500/10 p-3">
          <p className="text-[11px] font-semibold uppercase text-rose-300">Before</p>
          <p className="mt-1 text-slate-200 line-through">{g.before}</p>
        </div>
        <div className="rounded-lg border border-emerald-400/25 bg-emerald-500/10 p-3">
          <p className="text-[11px] font-semibold uppercase text-emerald-300">Natural Upgrade</p>
          <p className="mt-1 font-medium text-white">{g.after}</p>
        </div>
        <p className="text-xs text-slate-300">{g.note}</p>
      </div>

      <button
        type="button"
        onClick={onTryLiveTutor}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#38BDF8] hover:text-white"
      >
        Test your own sentence in the Live AI Tutor
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function ExamDemo() {
  const [examType, setExamType] = useState('ielts');
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const switchExam = (type) => {
    setExamType(type);
    setRunning(false);
    setSecondsLeft(15);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => switchExam('ielts')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            examType === 'ielts'
              ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white'
              : 'border border-white/15 bg-white/5 text-slate-300'
          }`}
        >
          IELTS Part 2 Cue Card
        </button>
        <button
          type="button"
          onClick={() => switchExam('toefl')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            examType === 'toefl'
              ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white'
              : 'border border-white/15 bg-white/5 text-slate-300'
          }`}
        >
          TOEFL Independent Task
        </button>
      </div>

      <div className="rounded-xl border border-white/15 bg-[#0B1120]/70 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-cyan-300">
            {examType === 'ielts' ? 'Prep Countdown Preview' : 'TOEFL 15s Prep Countdown'}
          </span>
          <span className="rounded-lg border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-1 font-mono text-sm font-bold text-cyan-200">
            00:{String(secondsLeft).padStart(2, '0')}
          </span>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-100">
          {examType === 'ielts'
            ? '"Describe a memorable trip you took. You should say: where you went, who you went with, what you did, and why it was memorable."'
            : '"Do you agree or disagree: It is better to work in a team than to work independently? Support your answer with specific reasons."'}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(15);
              setRunning((r) => !r);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            {running ? 'Pause Prep Timer' : secondsLeft === 0 ? 'Restart 15s Prep' : 'Start 15s Prep'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(15);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

function FlashcardDemo() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [status, setStatus] = useState('');
  const card = SRS_DECK[index];

  const review = (label) => {
    setStatus(`Scheduled with SM-2: ${label}`);
    setFlipped(false);
    setIndex((i) => (i + 1) % SRS_DECK.length);
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="w-full rounded-xl border border-cyan-400/25 bg-[#0B1120]/75 p-6 text-center transition-colors hover:border-cyan-400/50"
      >
        <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
          {flipped ? 'Meaning & Example (Click to flip back)' : `Card ${index + 1}/${SRS_DECK.length} • Click to flip`}
        </p>
        {!flipped ? (
          <>
            <p className="mt-3 text-2xl font-bold text-white">{card.front}</p>
            <p className="mt-1 text-xs text-slate-400">{card.phonetic}</p>
          </>
        ) : (
          <>
            <p className="mt-3 text-base font-semibold text-white">{card.back}</p>
            <p className="mt-2 text-xs italic text-slate-300">“{card.example}”</p>
          </>
        )}
      </button>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => review('Review tomorrow (1d)')}
          className="rounded-lg border border-rose-400/30 bg-rose-500/10 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20"
        >
          Again • 1d
        </button>
        <button
          type="button"
          onClick={() => review('Next interval 6 days')}
          className="rounded-lg border border-blue-400/30 bg-blue-500/10 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-500/20"
        >
          Good • 6d
        </button>
        <button
          type="button"
          onClick={() => review('Mastered interval 21 days')}
          className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
        >
          Easy • 21d
        </button>
      </div>
      {status && <p className="text-center text-xs text-cyan-300">{status}</p>}
    </div>
  );
}

function ExchangeDemo() {
  const [stage, setStage] = useState('idle');
  const [replies, setReplies] = useState([]);

  const startMatch = () => {
    setStage('matching');
    setReplies([]);
    setTimeout(() => setStage('matched'), 500);
  };

  const sendIcebreaker = (text, reply) => {
    setReplies((prev) => [...prev, { from: 'you', text }, { from: 'partner', text: reply }]);
  };

  return (
    <div className="space-y-4">
      {stage === 'idle' && (
        <div className="rounded-xl border border-white/15 bg-[#0B1120]/70 p-5 text-center">
          <p className="text-sm text-slate-200">
            Practice casual texting with peers online or auto-match with an AI conversation partner after 10 seconds.
          </p>
          <button
            type="button"
            onClick={startMatch}
            className="mt-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-4 py-2 text-xs font-semibold text-white"
          >
            Simulate Partner Match
          </button>
        </div>
      )}

      {stage === 'matching' && (
        <div className="rounded-xl border border-white/15 bg-[#0B1120]/70 p-5 text-center text-sm text-cyan-300">
          Looking for an English exchange partner... matching with Alex 🤖
        </div>
      )}

      {stage === 'matched' && (
        <div className="space-y-3 rounded-xl border border-white/15 bg-[#0B1120]/70 p-4 text-sm">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 text-xs">
            <span className="font-semibold text-white">Alex 🤖 • London</span>
            <span className="rounded bg-cyan-500/20 px-2 py-0.5 text-cyan-200">Connected</span>
          </div>
          <div className="max-w-[85%] rounded-xl bg-white/10 px-3 py-2 text-xs text-slate-100">
            Hey! I&apos;m practicing casual conversation today. What did you do over the weekend?
          </div>
          {replies.map((r, i) => (
            <div
              key={i}
              className={`max-w-[85%] rounded-xl px-3 py-2 text-xs ${
                r.from === 'you'
                  ? 'ml-auto bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white'
                  : 'bg-white/10 text-slate-100'
              }`}
            >
              {r.text}
            </div>
          ))}
          {replies.length === 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  sendIcebreaker(
                    'I watched a sci-fi movie and cooked dinner!',
                    'Ooh nice! What was the sci-fi movie called? Did you enjoy it?'
                  )
                }
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-slate-200 hover:bg-white/10"
              >
                Say: &quot;Watched a movie &amp; cooked&quot;
              </button>
              <button
                type="button"
                onClick={() =>
                  sendIcebreaker(
                    'Mostly studied English and drank coffee!',
                    'Love the dedication! Studying over coffee is honestly the best routine ☕'
                  )
                }
                className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-slate-200 hover:bg-white/10"
              >
                Say: &quot;Studied English &amp; drank coffee&quot;
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ExercisesDemo() {
  const [selectedWord, setSelectedWord] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);
  const [wrongId, setWrongId] = useState(null);

  const meanings = [
    MATCH_PAIRS[1],
    MATCH_PAIRS[3],
    MATCH_PAIRS[0],
    MATCH_PAIRS[2],
  ];

  const handleMeaningClick = (item) => {
    if (!selectedWord || matchedIds.includes(item.id)) return;
    if (selectedWord.id === item.id) {
      setMatchedIds((prev) => [...prev, item.id]);
      setSelectedWord(null);
      setWrongId(null);
    } else {
      setWrongId(item.id);
      setTimeout(() => setWrongId(null), 450);
    }
  };

  const allDone = matchedIds.length === MATCH_PAIRS.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span>Mini Word Match: click a word, then match its meaning</span>
        <span className="font-semibold text-cyan-300">
          {matchedIds.length}/{MATCH_PAIRS.length} matched
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {MATCH_PAIRS.map((p) => {
            const done = matchedIds.includes(p.id);
            const active = selectedWord?.id === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                onClick={() => setSelectedWord(p)}
                className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all ${
                  done
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                    : active
                    ? 'border-[#06B6D4] bg-[#06B6D4]/20 text-white'
                    : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
                }`}
              >
                {p.word}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          {meanings.map((p) => {
            const done = matchedIds.includes(p.id);
            const isWrong = wrongId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={done}
                onClick={() => handleMeaningClick(p)}
                className={`w-full rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                  done
                    ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                    : isWrong
                    ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                    : 'border-white/15 bg-white/5 text-slate-300 hover:border-cyan-400/40 hover:text-white'
                }`}
              >
                {p.meaning}
              </button>
            );
          })}
        </div>
      </div>

      {allDone && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-xs text-emerald-200">
          <span>🎉 4/4 Matched! +20 XP sample earned</span>
          <button
            type="button"
            onClick={() => {
              setMatchedIds([]);
              setSelectedWord(null);
            }}
            className="font-semibold text-white underline"
          >
            Play again
          </button>
        </div>
      )}
    </div>
  );
}

function InsightsDemo() {
  const [range, setRange] = useState('week');
  const metrics =
    range === 'week'
      ? [
          { label: 'Fluency Score', value: 84, color: 'from-[#2563EB] to-[#06B6D4]' },
          { label: 'Grammar Accuracy', value: 89, color: 'from-[#10B981] to-[#06B6D4]' },
          { label: 'Vocabulary Variety', value: 78, color: 'from-[#7C3AED] to-[#38BDF8]' },
        ]
      : [
          { label: 'Fluency Score', value: 91, color: 'from-[#2563EB] to-[#06B6D4]' },
          { label: 'Grammar Accuracy', value: 93, color: 'from-[#10B981] to-[#06B6D4]' },
          { label: 'Vocabulary Variety', value: 86, color: 'from-[#7C3AED] to-[#38BDF8]' },
        ];

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setRange('week')}
          className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
            range === 'week'
              ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white'
              : 'border border-white/15 bg-white/5 text-slate-300'
          }`}
        >
          Sample: Week 1
        </button>
        <button
          type="button"
          onClick={() => setRange('month')}
          className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
            range === 'month'
              ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white'
              : 'border border-white/15 bg-white/5 text-slate-300'
          }`}
        >
          Sample: Week 4 Progress
        </button>
      </div>

      <div className="space-y-3 rounded-xl border border-white/15 bg-[#0B1120]/70 p-4">
        {metrics.map((m) => (
          <div key={m.label}>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-300">{m.label}</span>
              <span className="font-semibold text-white">{m.value}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${m.color} transition-all duration-300`}
                style={{ width: `${m.value}%` }}
              />
            </div>
          </div>
        ))}
        <p className="pt-1 text-[11px] text-slate-400">
          Tracks correction categories (Tense, Articles, Prepositions, Word Order) across your real chats.
        </p>
      </div>
    </div>
  );
}

export default function FeaturePlaygroundModal({ featureId, onClose, onStartAuth, onTryLiveTutor }) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!featureId) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [featureId, onClose]);

  if (!featureId) return null;
  const meta = FEATURE_META[featureId] || FEATURE_META.conversations;
  const Icon = meta.icon;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={meta.title}
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-2xl border border-white/20 bg-[#0F172A] p-6 text-white shadow-2xl"
        >
          <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${meta.accent}`}
              >
                <Icon className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{meta.title}</h3>
                <p className="text-xs text-slate-300">{meta.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close feature preview"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5">
            {featureId === 'conversations' && <ChatDemo onTryLiveTutor={onTryLiveTutor} />}
            {featureId === 'pronunciation' && <PronunciationDemo />}
            {featureId === 'grammar' && <GrammarDemo onTryLiveTutor={onTryLiveTutor} />}
            {featureId === 'exam' && <ExamDemo />}
            {featureId === 'flashcards' && <FlashcardDemo />}
            {featureId === 'exchange' && <ExchangeDemo />}
            {featureId === 'exercises' && <ExercisesDemo />}
            {featureId === 'insights' && <InsightsDemo />}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <span className="text-xs text-slate-400">
              Sign in free to unlock your saved progress
            </span>
            <button
              type="button"
              onClick={() => {
                onClose?.();
                onStartAuth?.('signup');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-4 py-2 text-xs font-semibold text-white shadow-md hover:brightness-110"
            >
              Start Free
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
