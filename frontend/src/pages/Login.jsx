import { useCallback, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, PlayCircle, Sparkles, Mic, Award, Layers } from 'lucide-react';
import Scene3D from '../components/Scene3D';
import AuthCard from '../components/AuthCard';
import LinguaMateLogo from '../components/LinguaMateLogo';
import LiveTutorPreview from '../components/LiveTutorPreview';
import LandingShowcase from '../components/LandingShowcase';
import FeaturePlaygroundModal from '../components/FeaturePlaygroundModal';
import { AboutModal, ContactModal } from '../components/CompanyModals';

const NAV_ITEMS = [
  { id: 'live-tutor', label: 'Live Tutor', type: 'scroll' },
  { id: 'features', label: 'Features', type: 'scroll' },
  { id: 'about', label: 'About', type: 'about' },
  { id: 'contact', label: 'Contact', type: 'contact' },
  { id: 'faq', label: 'FAQ', type: 'scroll' },
];

export default function Login({ initialMode = 'login' }) {
  const prefersReducedMotion = useReducedMotion();
  const [modeRequest, setModeRequest] = useState(null);
  const [activeFeature, setActiveFeature] = useState(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const scrollToSection = useCallback(
    (sectionId) => {
      const target = document.getElementById(sectionId);
      if (!target) return;
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    },
    [prefersReducedMotion]
  );

  const handleOpenAuth = useCallback(
    (targetMode = 'login') => {
      setModeRequest({ mode: targetMode, nonce: Date.now() });
      const panel = document.getElementById('auth-panel');
      if (panel) {
        panel.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'center',
        });
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    },
    [prefersReducedMotion]
  );

  const sceneFade = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.8, ease: 'easeOut' },
      };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#0B1120] font-sans text-white">
      {/* ─── Sticky Glass Top Navigation ─────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B1120]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' })}
            className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] rounded-lg"
            aria-label="LinguaMateAI top"
          >
            <LinguaMateLogo showTagline={false} />
          </button>

          <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.type === 'about') setAboutOpen(true);
                  else if (item.type === 'contact') setContactOpen(true);
                  else scrollToSection(item.id);
                }}
                className="text-sm font-medium text-slate-300 transition-colors hover:text-white focus:outline-none focus-visible:text-[#67E8F9]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleOpenAuth('login')}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleOpenAuth('signup')}
              className="rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-[#2563EB]/30 transition-all hover:-translate-y-0.5 hover:brightness-110"
            >
              Start Free
            </button>
          </div>
        </div>
      </header>

      {/* ─── 3D Hero Section: Interactive Tutor Preview + Glass Auth Card ────── */}
      <section className="relative overflow-hidden bg-[#0B1120] pb-16 pt-8 sm:pb-20 sm:pt-12 lg:pb-24 lg:pt-14">
        <motion.div {...sceneFade}>
          <Scene3D contained />
        </motion.div>

        {/* Subtle legibility gradient so both white copy and glass cards pop over 3D globe */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#0B1120]/45 via-transparent to-[#0B1120]/90"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-10">
            {/* Left Column: Hero Copy + Live Interactive AI Language Tutor */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#0F172A]/85 px-3.5 py-1.5 text-xs font-medium text-[#7DD3FC]">
                <Sparkles className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
                AI-Powered Language Learning
              </div>

              <div>
                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]">
                  Learn a new language{' '}
                  <span className="bg-gradient-to-r from-[#38BDF8] via-[#06B6D4] to-[#818CF8] bg-clip-text text-transparent">
                    by talking
                  </span>
                </h1>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                  Practice, improve, and master English with Mira — get real-time feedback on grammar,
                  pronunciation, and vocabulary as you chat.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleOpenAuth('signup')}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/35 transition-all hover:-translate-y-0.5 hover:brightness-110"
                >
                  Start Learning Now
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('how-it-works')}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                >
                  <PlayCircle className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                  How It Works
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('live-tutor')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#06B6D4]/30 bg-[#06B6D4]/10 px-4 py-3 text-xs font-semibold text-[#67E8F9] lg:hidden"
                >
                  Try Live Tutor ↓
                </button>
              </div>

              {/* Real LinguaMateAI capability pills */}
              <div className="grid max-w-xl grid-cols-3 gap-4 border-y border-white/10 py-4 text-left">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-white sm:text-base">
                    <Mic className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />
                    Voice &amp; Chat
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">Live pronunciation lab</p>
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-white sm:text-base">
                    <Award className="h-4 w-4 text-[#38BDF8]" aria-hidden="true" />
                    IELTS / TOEFL
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">Timed mock exams</p>
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-white sm:text-base">
                    <Layers className="h-4 w-4 text-[#818CF8]" aria-hidden="true" />
                    Smart SRS
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400">Auto-synced flashcards</p>
                </div>
              </div>

              {/* Embedded Interactive AI Language Tutor Widget */}
              <LiveTutorPreview onOpenAuth={handleOpenAuth} />
            </div>

            {/* Right Column: Glassmorphism Login / Sign-Up Card */}
            <div
              id="auth-panel"
              className="order-first flex w-full justify-center scroll-mt-24 lg:order-last lg:col-span-5 lg:justify-end"
            >
              <AuthCard initialMode={initialMode} modeRequest={modeRequest} />
            </div>
          </div>
        </div>
      </section>

      {/* ─── Scrollable Product Showcase Sections Below the Fold ─────────────── */}
      <LandingShowcase
        onOpenAuth={handleOpenAuth}
        onScrollTo={scrollToSection}
        onOpenFeature={(id) => setActiveFeature(id)}
        onOpenAbout={() => setAboutOpen(true)}
        onOpenContact={() => setContactOpen(true)}
      />

      {/* Interactive Feature Playground & Creator Modals */}
      <FeaturePlaygroundModal
        featureId={activeFeature}
        onClose={() => setActiveFeature(null)}
        onStartAuth={handleOpenAuth}
        onTryLiveTutor={() => {
          setActiveFeature(null);
          scrollToSection('live-tutor');
        }}
      />
      <AboutModal
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        onOpenContact={() => setContactOpen(true)}
      />
      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
