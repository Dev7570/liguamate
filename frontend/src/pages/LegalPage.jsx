import { Link } from 'react-router-dom';
import LinguaMateLogo from '../components/LinguaMateLogo';

const LEGAL_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    updated: 'December 14, 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'When you sign in to LinguaMateAI via email or Google OAuth, we collect your name, verified email address, and learning profile preferences (such as target language and proficiency level). Voice recordings submitted in practice sessions are processed only to transcribe and score your speech.',
      },
      {
        heading: '2. How We Use Your Data',
        body: 'Your data is used exclusively to personalize AI language conversations, track your vocabulary and speaking progress, and maintain your authenticated session via secure httpOnly cookies. We never sell your personal information.',
      },
      {
        heading: '3. Google OAuth Scope',
        body: 'LinguaMateAI only requests basic Google profile scopes (openid, email, profile) to identify your account and sign you in securely.',
      },
      {
        heading: '4. Contact & Deletion',
        body: 'LinguaMateAI is operated by Dev Gupta (Delhi, India). You can delete conversations directly inside the app or email devggre@gmail.com to request full account and data removal.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    updated: 'December 14, 2026',
    sections: [
      {
        heading: '1. Use of Service',
        body: 'LinguaMateAI provides AI-assisted language practice, vocabulary tracking, pronunciation coaching, and speaking test simulations for educational purposes.',
      },
      {
        heading: '2. Accounts',
        body: 'You are responsible for keeping your account credentials secure and providing accurate account information when signing up.',
      },
      {
        heading: '3. AI Feedback Disclaimer & Contact',
        body: 'Automated speaking scores and CEFR estimates are educational practice aids and do not represent official IELTS or TOEFL exam scores. For questions or feedback, contact Dev Gupta at devggre@gmail.com (Delhi, India).',
      },
    ],
  },
};

export default function LegalPage({ type = 'privacy' }) {
  const doc = LEGAL_CONTENT[type] || LEGAL_CONTENT.privacy;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B1120] via-[#0E162D] to-[#111B3A] px-4 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link to="/" aria-label="LinguaMateAI home">
            <LinguaMateLogo size={42} />
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <Link
              to="/privacy"
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                type === 'privacy' ? 'bg-white/15 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Privacy
            </Link>
            <Link
              to="/terms"
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                type === 'terms' ? 'bg-white/15 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Terms
            </Link>
            <Link
              to="/login"
              className="rounded-lg bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-4 py-1.5 font-semibold text-white"
            >
              Sign in
            </Link>
          </div>
        </header>

        <main className="rounded-2xl border border-white/15 bg-white/10 p-6 sm:p-10 backdrop-blur-xl">
          <h1 className="text-3xl font-bold tracking-tight text-white">{doc.title}</h1>
          <p className="mt-1 text-xs text-slate-400">Last updated: {doc.updated}</p>

          <div className="mt-8 space-y-6">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-base font-semibold text-[#38BDF8]">{section.heading}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">{section.body}</p>
              </section>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
