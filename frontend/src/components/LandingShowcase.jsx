import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  MessageSquare,
  Mic,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  Layers,
  Award,
  Users,
  Gamepad2,
  BarChart3,
  GraduationCap,
  Plane,
  Briefcase,
  Globe2,
  Check,
  X,
  ChevronDown,
  ArrowRight,
  Clock,
} from 'lucide-react';
import LinguaMateLogo from './LinguaMateLogo';

const STEPS = [
  {
    num: '1',
    icon: MessageSquare,
    title: 'Start Talking',
    desc: 'Pick a real-life scenario, mock exam, or open chat with Mira using text or voice.',
  },
  {
    num: '2',
    icon: CheckCircle2,
    title: 'Learn Naturally',
    desc: 'Receive gentle, inline corrections on grammar, phrasing, and pronunciation as you talk.',
  },
  {
    num: '3',
    icon: Layers,
    title: 'Reinforce Memory',
    desc: 'Automatically turn tricky words from your chats into spaced-repetition flashcards.',
  },
  {
    num: '4',
    icon: TrendingUp,
    title: 'Achieve Fluency',
    desc: 'Follow personalized daily tasks, streak milestones, and fluency analytics every day.',
  },
];

const FEATURES = [
  {
    icon: MessageSquare,
    title: 'AI Conversations',
    desc: 'Streamed chat sessions with Mira, your caring AI companion who remembers your goals and progress.',
  },
  {
    icon: Mic,
    title: 'Pronunciation Feedback',
    desc: 'Record spoken phrases with live audio waveforms and get AI pronunciation and clarity scoring.',
  },
  {
    icon: Sparkles,
    title: 'Grammar Correction',
    desc: 'Learn from real mistakes in context with clear explanations and natural native upgrades.',
  },
  {
    icon: Award,
    title: 'IELTS & TOEFL Mock Exams',
    desc: 'Complete timed multi-part speaking simulations with instant band scorecards and review.',
  },
  {
    icon: Layers,
    title: 'Smart Flashcards (SRS)',
    desc: 'Spaced-repetition decks you can build manually or import straight from chat vocabulary.',
  },
  {
    icon: Users,
    title: 'Live Language Exchange',
    desc: 'Real-time WebSocket practice chat with seamless AI partner matching whenever peers are busy.',
  },
  {
    icon: Gamepad2,
    title: 'Smart Exercises & Games',
    desc: 'Interactive Word Match, Fill-in-the-Blanks, and quick quizzes that reinforce active recall.',
  },
  {
    icon: BarChart3,
    title: 'Fluency Insights',
    desc: 'Track grammar patterns, fluency scores, streaks, activity heatmap, and milestones.',
  },
];

const LAB_SCENARIOS = [
  {
    id: 'daily',
    label: 'Daily Conversation',
    before: '"Yesterday I go to the store and buyed some fruits, then I meeted my friend."',
    after: '"Yesterday I went to the store and bought some fruit, then I met my friend."',
    level: 'A2 → B2 Natural',
    notes: [
      'Irregular past verbs corrected: go → went, buyed → bought, meeted → met.',
      'Uncountable noun tip: "fruit" is usually singular when referring to fruit in general.',
    ],
  },
  {
    id: 'work',
    label: 'Work & Meetings',
    before: '"I am agree with your plan. Let us discuss about the deadline and revert back soon."',
    after: '"I agree with your plan. Let us discuss the deadline and follow up soon."',
    level: 'Professional Clarity',
    notes: [
      '"Agree" is a verb directly — use "I agree" rather than "I am agree".',
      'Drop "about" after "discuss", and replace "revert back" with modern "follow up".',
    ],
  },
  {
    id: 'ielts',
    label: 'IELTS Speaking',
    before: '"I live in a big city since 5 years. It have many peoples and very noisy."',
    after: '"I have lived in a bustling city for five years — it has a diverse population, though it can be quite noisy."',
    level: 'Band 5.5 → Band 7.5',
    notes: [
      'Use present perfect ("have lived") + "for five years" for ongoing duration.',
      'Lexical upgrade: "bustling" and "diverse population" boost Vocabulary Resource scores.',
    ],
  },
];

const PERSONAS = [
  {
    title: 'Students',
    desc: 'Supplement your coursework with unlimited speaking practice, IELTS & TOEFL mock exams, and spaced-repetition flashcards.',
    badge: 'Exam Ready',
    icon: GraduationCap,
    gradient: 'from-[#1E293B] via-[#1E3A8A] to-[#0F172A]',
    stat: 'IELTS & TOEFL + SRS Decks',
  },
  {
    title: 'Travelers',
    desc: 'Practice café ordering, airport check-ins, and asking for directions in safe interactive roleplay before your trip.',
    badge: 'Real Scenarios',
    icon: Plane,
    gradient: 'from-[#0F172A] via-[#0E7490] to-[#164E63]',
    stat: '4 Guided Roleplay Scenarios',
  },
  {
    title: 'Professionals',
    desc: 'Advance your career with interview coaching, crisp meeting phrasing, and confident everyday business fluency.',
    badge: 'Career Growth',
    icon: Briefcase,
    gradient: 'from-[#0F172A] via-[#4338CA] to-[#1E1B4B]',
    stat: 'Interview & Email Clarity',
  },
  {
    title: 'Language Lovers',
    desc: 'Build a daily habit with Mira, earn achievement badges, climb the XP leaderboard, and explore real conversations.',
    badge: 'Daily Habit',
    icon: Globe2,
    gradient: 'from-[#0B1120] via-[#1D4ED8] to-[#0284C7]',
    stat: '4 Daily Adaptive Tasks',
  },
];

const COMPARISON_ROWS = [
  { label: 'Free-Form AI Conversations with Memory', others: false, linguamate: true },
  { label: 'Real-Time Grammar Explanations & Rewrites', others: false, linguamate: true },
  { label: 'Live Audio Pronunciation Scoring', others: false, linguamate: true },
  { label: 'Timed IELTS & TOEFL Mock Speaking Exams', others: false, linguamate: true },
  { label: 'Spaced-Repetition Flashcard Decks (SRS)', others: true, linguamate: true },
  { label: 'Interactive Games, XP Streaks & Daily Tasks', others: true, linguamate: true },
  { label: 'Live Language Exchange with AI Fallback', others: false, linguamate: true },
];

const TRACKS = [
  {
    name: 'Daily Starter',
    tagline: 'Build confidence 10 minutes a day',
    price: '₹0',
    unit: '/month',
    highlighted: false,
    cta: 'Start Free',
    features: [
      'AI chat companion Mira with memory',
      'Inline grammar & phrasing feedback',
      '4 personalized daily tasks & XP streaks',
      'Word Match & Fill-in-the-Blanks games',
    ],
  },
  {
    name: 'Full Immersion',
    tagline: 'Most popular for serious learners',
    price: '₹0',
    unit: ' Early Access',
    highlighted: true,
    badge: 'Recommended',
    cta: 'Create Free Account',
    features: [
      'Everything in Daily Starter',
      'Voice pronunciation lab & mic transcription',
      'Smart SRS flashcards imported from chats',
      'Real-time WebSocket language exchange',
      'Grammar trends, fluency & vocab insights',
    ],
  },
  {
    name: 'Exam Mastery',
    tagline: 'Targeted IELTS & TOEFL speaking prep',
    price: '₹0',
    unit: ' Included Free',
    highlighted: false,
    cta: 'Try Mock Exam',
    features: [
      'Everything in Full Immersion',
      'IELTS Part 1–3 & TOEFL speaking simulations',
      'Timed prep & recording countdowns',
      'Instant band scorecard, CEFR level & study plan',
    ],
  },
];

const FAQS = [
  {
    q: 'How does Mira adapt to my English level?',
    a: 'You choose your current level (Beginner, Intermediate, or Advanced) and target goal. Mira tracks recurring grammar patterns and vocabulary across sessions to tailor corrections and daily tasks to what you actually struggle with.',
  },
  {
    q: 'Are IELTS & TOEFL speaking mock exams really included?',
    a: 'Yes! Once signed in, you can practice individual speaking parts or launch a full timed mock exam under Tests & Mock Exam, receive transcription, feedback, and review your historical scorecards.',
  },
  {
    q: 'How do Flashcards connect with my conversations?',
    a: 'Words you encounter and practice with Mira flow into your vocabulary tracker, and you can import vocabulary directly into spaced-repetition flashcard decks with automated review scheduling.',
  },
  {
    q: 'Can I sign in quickly with Google or Email?',
    a: 'Yes — LinguaMateAI supports secure Google OAuth 2.0 Sign-In as well as standard Email & Password registration, using httpOnly session cookies.',
  },
  {
    q: 'Can I test pronunciation using my microphone?',
    a: 'Yes. Inside Chat, Pronunciation Practice, Speaking Tests, and Mock Exams, you can record audio directly in your browser and get AI transcription plus feedback.',
  },
];

export default function LandingShowcase({ onOpenAuth, onScrollTo }) {
  const [activeLab, setActiveLab] = useState('daily');
  const [openFaq, setOpenFaq] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const lab = LAB_SCENARIOS.find((s) => s.id === activeLab) || LAB_SCENARIOS[0];

  return (
    <div className="relative z-10 bg-white text-slate-900">
      {/* ─── How LinguaMateAI Works ─────────────────────────────────────────── */}
      <section id="how-it-works" className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB] ring-1 ring-blue-200/80">
              Simple Process
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              How LinguaMateAI Works
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Four simple steps from your first sentence to natural English fluency.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="relative rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span className="absolute -top-3 left-6 inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-xs font-bold text-white shadow">
                    {step.num}
                  </span>
                  <div className="mt-2 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Everything You Need to Learn ───────────────────────────────────── */}
      <section id="features" className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-[#0891B2] ring-1 ring-cyan-200/80">
              Powerful Features
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything You Need to Learn
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Comprehensive AI speaking, grammar, flashcard, and exam tools in one unified workspace.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-300/80 hover:shadow-md"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Enhancement: Interactive Before/After Correction Showcase ──────── */}
      <section className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-[#7C3AED] ring-1 ring-violet-200/80">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Real-Time Coaching Preview
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              See How Mira Upgrades Your English
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Switch scenarios below to inspect exact grammar fixes, phrasing upgrades, and fluency explanations.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {LAB_SCENARIOS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveLab(item.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                  activeLab === item.id
                    ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-md shadow-blue-500/20'
                    : 'border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <span className="text-sm font-semibold text-slate-900">{lab.label} Example</span>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                {lab.level}
              </span>
            </div>

            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">
                  Original Spoken Sentence
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-800">{lab.before}</p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Mira&apos;s Natural Upgrade
                </p>
                <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
                  {lab.after}
                </p>
              </div>
            </div>

            <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
              {lab.notes.map((note) => (
                <li key={note} className="flex items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
                    aria-hidden="true"
                  />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ─── Learn Your Way ─────────────────────────────────────────────────── */}
      <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB] ring-1 ring-blue-200/80">
              For Everyone
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Learn Your Way
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Whether you&apos;re a student, traveler, professional, or lifelong learner — we&apos;ve got you covered.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {PERSONAS.map((persona) => {
              const Icon = persona.icon;
              return (
                <div
                  key={persona.title}
                  className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${persona.gradient} p-7 text-white shadow-lg transition-transform duration-200 hover:-translate-y-0.5`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
                      <Icon className="h-5 w-5 text-cyan-300" aria-hidden="true" />
                    </div>
                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-cyan-100">
                      {persona.badge}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-bold text-white">{persona.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-200">{persona.desc}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4 text-xs text-cyan-200">
                    <span>{persona.stat}</span>
                    <button
                      type="button"
                      onClick={() => onOpenAuth?.('signup')}
                      className="inline-flex items-center gap-1 font-semibold text-white hover:text-cyan-200"
                    >
                      Try it free
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Compare & Choose Your Track ────────────────────────────────────── */}
      <section id="tracks" className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB] ring-1 ring-blue-200/80">
              Compare Experience
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Why Learners Switch to LinguaMateAI
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Every core feature — AI conversations, voice evaluation, SRS flashcards, and mock exams — is open when you sign in.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="grid grid-cols-12 border-b border-slate-200 bg-slate-50/80 px-6 py-4 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <div className="col-span-6 sm:col-span-8">Capabilities</div>
              <div className="col-span-3 text-center sm:col-span-2">Standard Apps</div>
              <div className="col-span-3 text-center text-[#2563EB] sm:col-span-2">LinguaMateAI</div>
            </div>
            <div className="divide-y divide-slate-100">
              {COMPARISON_ROWS.map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-12 items-center px-6 py-3.5 text-sm"
                >
                  <div className="col-span-6 pr-3 font-medium text-slate-800 sm:col-span-8">
                    {row.label}
                  </div>
                  <div className="col-span-3 flex justify-center sm:col-span-2">
                    {row.others ? (
                      <Check className="h-4 w-4 text-slate-500" aria-label="Included" />
                    ) : (
                      <X className="h-4 w-4 text-slate-300" aria-label="Not included" />
                    )}
                  </div>
                  <div className="col-span-3 flex justify-center sm:col-span-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-[#2563EB]">
                      <Check className="h-4 w-4" aria-label="Included in LinguaMateAI" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3 Track Cards */}
          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {TRACKS.map((track) => (
              <div
                key={track.name}
                className={`relative flex flex-col justify-between rounded-2xl bg-white p-7 ${
                  track.highlighted
                    ? 'border-2 border-[#2563EB] shadow-xl shadow-blue-500/10'
                    : 'border border-slate-200 shadow-sm'
                }`}
              >
                {track.badge && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-3.5 py-1 text-xs font-semibold text-white shadow">
                    {track.badge}
                  </span>
                )}

                <div>
                  <h3 className="text-lg font-bold text-slate-900">{track.name}</h3>
                  <p className="mt-1 text-sm text-slate-500">{track.tagline}</p>

                  <div className="mt-5 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                      {track.price}
                    </span>
                    <span className="text-sm font-medium text-slate-500">{track.unit}</span>
                  </div>

                  <ul className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
                    {track.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]"
                          aria-hidden="true"
                        />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenAuth?.('signup')}
                  className={`mt-8 w-full rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                    track.highlighted
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-white shadow-md shadow-blue-500/25 hover:brightness-110'
                      : 'border border-slate-200 bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {track.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ Accordion ──────────────────────────────────────────────────── */}
      <section id="faq" className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB] ring-1 ring-blue-200/80">
              FAQ
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Questions? Answers.
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Everything you need to know about practicing with LinguaMateAI.
            </p>
          </div>

          <div className="mt-10 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors hover:border-slate-300"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#2563EB]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={prefersReducedMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="border-t border-slate-100 px-5 pb-4 pt-3 text-sm leading-relaxed text-slate-600">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Royal Blue CTA Banner ──────────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#0891B2] px-4 py-20 text-center text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
            <Globe2 className="h-6 w-6 text-white" aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to Speak With Confidence?
          </h2>
          <p className="mt-3 text-base text-blue-100">
            Jump right in with Google or Email — your AI companion Mira is ready whenever you are.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onOpenAuth?.('signup')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#1D4ED8] shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-slate-50"
            >
              Start Learning Free
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth?.('login')}
              className="rounded-xl border border-white/35 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
            >
              Sign In
            </button>
          </div>

          <p className="mt-5 inline-flex items-center gap-2 text-xs text-blue-100">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            No credit card required • Google &amp; Email sign-in supported
          </p>
        </div>
      </section>

      {/* ─── Dark Footer ────────────────────────────────────────────────────── */}
      <footer className="bg-[#0B1120] px-4 py-12 text-slate-300 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <LinguaMateLogo showTagline={false} />
            <p className="mt-3 max-w-xs text-xs leading-relaxed text-slate-400">
              Speak English with confidence. Practice conversations, pronunciation, SRS flashcards, and mock exams with Mira.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white">Product</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onScrollTo?.('live-tutor')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Live AI Tutor
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollTo?.('features')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Pronunciation &amp; Chat
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollTo?.('features')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  IELTS &amp; TOEFL Mock Exams
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white">Explore</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onScrollTo?.('how-it-works')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  How It Works
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollTo?.('tracks')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Compare Plans
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollTo?.('faq')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  FAQ
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white">Legal</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link to="/privacy" className="text-slate-400 transition-colors hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-slate-400 transition-colors hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('login')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Sign In
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-6 flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} LinguaMateAI. All rights reserved.</p>
          <p>Built with AI conversations, pronunciation coaching &amp; spaced repetition.</p>
        </div>
      </footer>
    </div>
  );
}
