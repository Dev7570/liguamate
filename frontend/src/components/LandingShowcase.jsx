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
  Mail,
  Play,
  Quote,
} from 'lucide-react';
import LinguaMateLogo from './LinguaMateLogo';
import { CREATOR_INFO } from './CompanyModals';

const STEPS = [
  {
    num: '1',
    featureId: 'conversations',
    icon: MessageSquare,
    title: 'Start Talking',
    desc: 'Pick a real-life scenario, mock exam, or open chat with Mira using text or voice.',
  },
  {
    num: '2',
    featureId: 'grammar',
    icon: CheckCircle2,
    title: 'Learn Naturally',
    desc: 'Receive gentle, inline corrections on grammar, phrasing, and pronunciation as you talk.',
  },
  {
    num: '3',
    featureId: 'flashcards',
    icon: Layers,
    title: 'Reinforce Memory',
    desc: 'Automatically turn tricky words from your chats into spaced-repetition flashcards.',
  },
  {
    num: '4',
    featureId: 'insights',
    icon: TrendingUp,
    title: 'Achieve Fluency',
    desc: 'Follow personalized daily tasks, streak milestones, and fluency analytics every day.',
  },
];

const FEATURES = [
  {
    id: 'conversations',
    icon: MessageSquare,
    title: 'AI Conversations',
    desc: 'Streamed chat sessions with Mira, your caring AI companion who remembers your goals and progress.',
  },
  {
    id: 'pronunciation',
    icon: Mic,
    title: 'Pronunciation Feedback',
    desc: 'Record spoken phrases with live audio waveforms and get AI pronunciation and clarity scoring.',
  },
  {
    id: 'grammar',
    icon: Sparkles,
    title: 'Grammar Correction',
    desc: 'Learn from real mistakes in context with clear explanations and natural native upgrades.',
  },
  {
    id: 'exam',
    icon: Award,
    title: 'IELTS & TOEFL Mock Exams',
    desc: 'Complete timed multi-part speaking simulations with instant band scorecards and review.',
  },
  {
    id: 'flashcards',
    icon: Layers,
    title: 'Smart Flashcards (SRS)',
    desc: 'Spaced-repetition decks you can build manually or import straight from chat vocabulary.',
  },
  {
    id: 'exchange',
    icon: Users,
    title: 'Live Language Exchange',
    desc: 'Real-time WebSocket practice chat with seamless AI partner matching whenever peers are busy.',
  },
  {
    id: 'exercises',
    icon: Gamepad2,
    title: 'Smart Exercises & Games',
    desc: 'Interactive Word Match, Fill-in-the-Blanks, and quick quizzes that reinforce active recall.',
  },
  {
    id: 'insights',
    icon: BarChart3,
    title: 'Fluency Insights',
    desc: 'Track grammar patterns, fluency scores, streaks, activity heatmap, and milestones.',
  },
];

const JOURNEY_STORIES = [
  {
    focus: 'IELTS Speaking Practice',
    featureId: 'exam',
    tag: 'Mock Exam Flow',
    quote:
      '"Practicing Part 2 cue cards with the 60-second prep countdown and getting instant CEFR & lexical feedback removes test-day hesitation."',
    highlight: 'Part 1–3 timed simulations',
  },
  {
    focus: 'Daily Spoken Confidence',
    featureId: 'conversations',
    tag: 'AI Companion Mira',
    quote:
      '"Instead of memorizing isolated rules, chatting with Mira surfaces natural phrasing upgrades right inside casual daily conversations."',
    highlight: 'Memory + inline corrections',
  },
  {
    focus: 'Pronunciation & Listening',
    featureId: 'pronunciation',
    tag: 'Voice Lab',
    quote:
      '"Hearing phonetic stress patterns and re-recording tricky words until clarity clicks makes pronunciation practice stress-free."',
    highlight: 'Audio playback + Whisper check',
  },
  {
    focus: 'Active Vocabulary Recall',
    featureId: 'flashcards',
    tag: 'SM-2 SRS + Games',
    quote:
      '"Turning new words from chats directly into spaced-repetition flashcards and quick Word Match rounds builds lasting recall in minutes."',
    highlight: '1d / 6d / 21d SRS intervals',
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

export default function LandingShowcase({
  onOpenAuth,
  onScrollTo,
  onOpenFeature,
  onOpenAbout,
  onOpenContact,
}) {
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
                <button
                  key={step.num}
                  type="button"
                  onClick={() => onOpenFeature?.(step.featureId)}
                  className="group relative rounded-2xl border border-slate-200/90 bg-white p-6 text-left shadow-sm transition-shadow duration-200 hover:border-blue-300/80 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  <span className="absolute -top-3 left-6 inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-xs font-bold text-white shadow">
                    {step.num}
                  </span>
                  <div className="mt-2 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] group-hover:underline">
                    <Play className="h-3 w-3" aria-hidden="true" />
                    Preview step
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── Everything You Need to Learn (Every card interactive!) ──────────── */}
      <section id="features" className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-[#0891B2] ring-1 ring-cyan-200/80">
              Interactive Features
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything You Need to Learn
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Click any card below to launch a live interactive mini-demo before signing in.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <button
                  key={feat.id}
                  type="button"
                  onClick={() => onOpenFeature?.(feat.id)}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-[#2563EB]/60 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                >
                  <div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] transition-colors group-hover:bg-[#2563EB] group-hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-slate-900">{feat.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                    Try interactive demo
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </button>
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
                  className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${persona.gradient} p-7 text-white shadow-lg`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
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

      {/* ─── Learner Journeys / Testimonials ──────────────────────────────── */}
      <section id="testimonials" className="bg-white px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <span className="inline-flex items-center rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-[#0891B2] ring-1 ring-cyan-200/80">
              Practice Outcomes
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Built for Real Learning Journeys
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Explore how each module turns everyday practice into measurable speaking confidence.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {JOURNEY_STORIES.map((story) => (
              <div
                key={story.focus}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/60 p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">{story.focus}</span>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB]">
                      {story.tag}
                    </span>
                  </div>
                  <div className="mt-4 flex items-start gap-2.5">
                    <Quote className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]" aria-hidden="true" />
                    <p className="text-sm leading-relaxed text-slate-700">{story.quote}</p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-200/80 pt-3.5 text-xs">
                  <span className="font-medium text-slate-500">{story.highlight}</span>
                  <button
                    type="button"
                    onClick={() => onOpenFeature?.(story.featureId)}
                    className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                  >
                    Try module
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FAQ Accordion ──────────────────────────────────────────────────── */}
      <section id="faq" className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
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

      {/* ─── Dark Footer (Product, Company, Legal + Verified Socials) ──────── */}
      <footer className="bg-[#0B1120] px-4 py-12 text-slate-300 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 border-b border-white/10 pb-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <LinguaMateLogo showTagline={false} />
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-slate-400">
              {CREATOR_INFO.bio}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Created by <span className="font-medium text-slate-300">{CREATOR_INFO.name}</span> • {CREATOR_INFO.location}
            </p>

            {/* Verified Social Links */}
            <div className="mt-4 flex items-center gap-2.5">
              <a
                href={CREATOR_INFO.socials.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Dev Gupta on GitHub"
                title="GitHub"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 transition-colors hover:border-[#06B6D4]/60 hover:bg-white/10 hover:text-white"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.58 2 12.22c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.89-.01-1.74-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0112 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0022 12.22C22 6.58 17.52 2 12 2z" />
                </svg>
              </a>
              <a
                href={CREATOR_INFO.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Dev Gupta on LinkedIn"
                title="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 transition-colors hover:border-[#06B6D4]/60 hover:bg-white/10 hover:text-white"
              >
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
              </a>
              <a
                href={CREATOR_INFO.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Dev Gupta on Instagram"
                title="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 transition-colors hover:border-[#06B6D4]/60 hover:bg-white/10 hover:text-white"
              >
                <svg className="h-4 w-4 fill-none stroke-current stroke-[1.8]" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <button
                type="button"
                onClick={() => onOpenContact?.()}
                aria-label="Contact Dev Gupta by email"
                title="Contact Form & Email"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300 transition-colors hover:border-[#06B6D4]/60 hover:bg-white/10 hover:text-white"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white">Product</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenFeature?.('conversations')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  AI Chat
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenFeature?.('exercises')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Exercises
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenFeature?.('pronunciation')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Pronunciation
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenFeature?.('insights')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Progress
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollTo?.('tracks')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Pricing
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white">Company</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAbout?.()}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  About
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenContact?.()}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Contact
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onScrollTo?.('testimonials')}
                  className="text-slate-400 transition-colors hover:text-white"
                >
                  Testimonials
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
                <Link to="/terms" className="text-slate-400 transition-colors hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-slate-400 transition-colors hover:text-white">
                  Privacy Policy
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
          <p>© {new Date().getFullYear()} LinguaMateAI • Built by {CREATOR_INFO.name}.</p>
          <a href={`mailto:${CREATOR_INFO.email}`} className="text-slate-400 hover:text-white">
            {CREATOR_INFO.email}
          </a>
        </div>
      </footer>
    </div>
  );
}
