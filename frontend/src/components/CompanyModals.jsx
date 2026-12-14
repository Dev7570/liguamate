import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  X,
  MapPin,
  Mail,
  Send,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ExternalLink,
  Code2,
} from 'lucide-react';
import api from '../services/api';
import LinguaMateLogo from './LinguaMateLogo';

export const CREATOR_INFO = {
  name: 'Dev Gupta',
  email: 'devggre@gmail.com',
  location: 'Delhi, India',
  bio: 'LinguaMateAI is an AI-powered language learning assistant I built to make conversational practice accessible anytime, combining real-time chat, personalized feedback, and a full-stack web experience.',
  socials: {
    github: 'https://github.com/Dev7570',
    linkedin: 'https://www.linkedin.com/in/dev-gupta-221579339/',
    instagram: 'https://www.instagram.com/_dev_gupta___/',
  },
};

export function AboutModal({ open, onClose, onOpenContact }) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label="About LinguaMateAI and Dev Gupta"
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
            <LinguaMateLogo size={38} showTagline={false} />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close About dialog"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <p className="text-sm leading-relaxed text-slate-200">{CREATOR_INFO.bio}</p>

            <div className="rounded-xl border border-white/10 bg-[#0B1120]/75 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
                    Created By
                  </p>
                  <p className="mt-0.5 text-base font-bold text-white">{CREATOR_INFO.name}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-slate-300">
                  <MapPin className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
                  {CREATOR_INFO.location}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={CREATOR_INFO.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#06B6D4]/50 hover:text-white"
                >
                  <Code2 className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                  GitHub
                  <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                </a>
                <a
                  href={CREATOR_INFO.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#06B6D4]/50 hover:text-white"
                >
                  LinkedIn
                  <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                </a>
                <a
                  href={CREATOR_INFO.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#06B6D4]/50 hover:text-white"
                >
                  Instagram
                  <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-xs font-semibold text-slate-200">Full-Stack Architecture</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                React + Vite + Three.js + Tailwind CSS frontend backed by FastAPI, Async SQLAlchemy,
                Google OAuth 2.0 with httpOnly cookie sessions, WebSockets, and Whisper/LLM voice &amp; exam coaching.
              </p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
            <a
              href={`mailto:${CREATOR_INFO.email}`}
              className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white"
            >
              <Mail className="h-3.5 w-3.5 text-[#06B6D4]" aria-hidden="true" />
              {CREATOR_INFO.email}
            </a>
            <button
              type="button"
              onClick={() => {
                onClose?.();
                onOpenContact?.();
              }}
              className="rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-4 py-2 text-xs font-semibold text-white hover:brightness-110"
            >
              Send a Message
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export function ContactModal({ open, onClose }) {
  const prefersReducedMotion = useReducedMotion();
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'General Inquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CREATOR_INFO.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    if (form.name.trim().length < 2) {
      setStatus({ type: 'error', text: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (form.message.trim().length < 10) {
      setStatus({ type: 'error', text: 'Please write at least 10 characters in your message.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitContact({
        name: form.name.trim(),
        email: form.email.trim(),
        topic: form.topic,
        message: form.message.trim(),
      });
      setStatus({
        type: 'success',
        text: res?.message || 'Thanks for reaching out! Dev Gupta has received your message.',
      });
      setForm({ name: '', email: '', topic: 'General Inquiry', message: '' });
    } catch (err) {
      setStatus({
        type: 'error',
        text: err?.message || `Could not submit right now — email ${CREATOR_INFO.email} directly.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label="Contact Dev Gupta"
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
            <div>
              <h3 className="text-lg font-bold text-white">Contact Dev Gupta</h3>
              <p className="mt-0.5 text-xs text-slate-300">
                {CREATOR_INFO.location} • Direct feedback, questions, or collaborations
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Contact dialog"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B1120]/75 px-3.5 py-2.5 text-xs">
            <a
              href={`mailto:${CREATOR_INFO.email}`}
              className="inline-flex items-center gap-2 font-medium text-[#67E8F9] hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {CREATOR_INFO.email}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-slate-200 hover:bg-white/10"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  Copy email
                </>
              )}
            </button>
          </div>

          {status && (
            <div
              role="alert"
              className={`mt-4 flex items-start gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                status.type === 'success'
                  ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                  : 'border-rose-400/35 bg-rose-500/15 text-rose-200'
              }`}
            >
              {status.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{status.text}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1 block text-xs text-slate-300">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Alex Rivera"
                  className="h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-slate-500 focus:border-[#06B6D4] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1 block text-xs text-slate-300">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="h-10 w-full rounded-xl border border-white/15 bg-white/5 px-3 text-sm text-white placeholder:text-slate-500 focus:border-[#06B6D4] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-topic" className="mb-1 block text-xs text-slate-300">
                Topic
              </label>
              <select
                id="contact-topic"
                value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })}
                className="h-10 w-full rounded-xl border border-white/15 bg-[#0B1120] px-3 text-sm text-white focus:border-[#06B6D4] focus:outline-none"
              >
                <option value="General Inquiry">General Inquiry</option>
                <option value="Feature Request">Feature Request</option>
                <option value="Bug Report">Bug Report</option>
                <option value="Collaboration">Collaboration</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="mb-1 block text-xs text-slate-300">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={3}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Write your feedback or question..."
                className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-sm text-white placeholder:text-slate-500 focus:border-[#06B6D4] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] text-sm font-semibold text-white shadow-md hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send Message
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
