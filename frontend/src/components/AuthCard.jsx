import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import LinguaMateLogo from './LinguaMateLogo';

const OAUTH_ERROR_MESSAGES = {
  google_not_configured:
    'Google Sign-In is not configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env.',
  access_denied: 'Google sign-in was canceled.',
  invalid_state: 'Security check failed (invalid OAuth state). Please try again.',
  email_not_verified: 'Your Google account email must be verified to sign in.',
  session_cookie_failed:
    'Could not confirm your session cookie. Please allow cookies and try again.',
};

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name must be under 100 characters'),
    email: z
      .string()
      .trim()
      .min(1, 'Email is required')
      .email('Please enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12S6.8 21.4 12 21.4c6.9 0 9.1-4.8 9.1-7.3 0-.5 0-.9-.1-1.3H12z"
      />
      <path
        fill="#34A853"
        d="M3.7 7.4l3.2 2.3C7.7 7.6 9.7 6.1 12 6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.5 14.6 2.6 12 2.6 8.3 2.6 5.1 4.7 3.7 7.4z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.4c2.5 0 4.7-.8 6.2-2.3l-2.9-2.4c-.8.6-1.9 1-3.3 1-2.5 0-4.7-1.7-5.5-4.1l-3.2 2.5c1.5 3.1 4.8 5.3 8.7 5.3z"
      />
      <path
        fill="#4285F4"
        d="M21.1 14.1c.1-.5.1-1.1.1-1.6 0-.5-.1-1-.2-1.5H12v3.9h5.4c-.3 1.2-1 2.2-2.1 2.8l2.9 2.4c1.7-1.6 2.9-3.9 2.9-6z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.22c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.89-.01-1.74-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.05 1.53 1.05.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0112 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0022 12.22C22 6.58 17.52 2 12 2z" />
    </svg>
  );
}

export default function AuthCard({ initialMode = 'login', modeRequest = null }) {
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mode, setMode] = useState(initialMode === 'signup' ? 'signup' : 'login');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(null);
  const [serverError, setServerError] = useState('');
  const [toast, setToast] = useState(null);
  const prefersReducedMotion = useReducedMotion();

  const isSignup = mode === 'signup';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(isSignup ? signupSchema : loginSchema),
    mode: 'onBlur',
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      rememberMe: false,
    },
  });

  useEffect(() => {
    setMode(initialMode === 'signup' ? 'signup' : 'login');
    setServerError('');
  }, [initialMode]);

  useEffect(() => {
    if (!modeRequest) return;
    setMode(modeRequest.mode === 'signup' ? 'signup' : 'login');
    setServerError('');
  }, [modeRequest]);

  useEffect(() => {
    const oauthErr = searchParams.get('oauth_error');
    if (oauthErr) {
      setServerError(
        OAUTH_ERROR_MESSAGES[oauthErr] || 'Google sign-in failed. Please try again.'
      );
      const next = new URLSearchParams(searchParams);
      next.delete('oauth_error');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const toggleMode = () => {
    const nextMode = isSignup ? 'login' : 'signup';
    setMode(nextMode);
    setServerError('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    reset({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      rememberMe: false,
    });
  };

  const onSubmit = async (data) => {
    setServerError('');
    try {
      if (isSignup) {
        await signup({
          name: data.fullName,
          email: data.email,
          password: data.password,
        });
      } else {
        await login(data.email, data.password, Boolean(data.rememberMe));
      }

      setToast({
        title: isSignup ? 'Account created!' : 'Signed in successfully!',
        description: isSignup
          ? `Welcome to LinguaMateAI, ${data.fullName}!`
          : `Welcome back (${data.email}).`,
      });
      navigate('/chat', { replace: true });
    } catch (err) {
      setServerError(err?.message || 'Authentication failed. Please try again.');
    }
  };

  const handleOAuthClick = (provider) => {
    if (isSubmitting || oauthLoading) return;
    setServerError('');

    if (provider === 'Google') {
      setOauthLoading('Google');
      window.location.href = api.getGoogleAuthUrl();
      return;
    }

    // TODO: Add GitHub OAuth Authorization Code flow (/auth/github)
    setToast({
      title: 'GitHub sign-in coming next',
      description: 'Google OAuth and Email sign-in are ready first — GitHub OAuth will follow soon.',
    });
  };

  const handleForgotPassword = () => {
    // TODO: Wire forgot password modal or /auth/forgot-password endpoint
    setToast({
      title: 'Password reset',
      description: 'Enter your email above — reset email integration is coming soon.',
    });
  };

  const cardMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
      };

  const formMotion = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, x: isSignup ? 24 : -24, rotateY: isSignup ? 6 : -6 },
        animate: { opacity: 1, x: 0, rotateY: 0 },
        exit: { opacity: 0, x: isSignup ? -24 : 24, rotateY: isSignup ? -6 : 6 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
      };

  return (
    <>
      {/* Success Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.96 }}
            className="fixed top-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-cyan-400/35 bg-[#0B1120]/90 p-4 text-white shadow-[0_12px_40px_rgba(6,182,212,0.28)] backdrop-blur-xl"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#06B6D4]" aria-hidden="true" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">{toast.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{toast.description}</p>
            </div>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glassmorphism Auth Card */}
      <motion.section
        aria-label={isSignup ? 'Create LinguaMateAI account' : 'Sign in to LinguaMateAI'}
        {...cardMotion}
        className="w-full max-w-[440px] rounded-2xl border border-white/20 bg-[#0F172A]/80 p-6 sm:p-8 text-white shadow-[0_0_50px_-15px_rgba(37,99,235,0.4),0_25px_50px_-12px_rgba(0,0,0,0.6)] backdrop-blur-md"
      >
        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4">
            <LinguaMateLogo size={48} />
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-white">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            {isSignup
              ? 'Start speaking with confidence today'
              : 'Continue your language journey'}
          </p>
        </div>

        {/* Server / OAuth Error Alert */}
        {serverError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 py-2.5 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
            <span className="leading-relaxed">{serverError}</span>
          </div>
        )}

        {/* Animated Flip / Slide Form Container */}
        <div style={{ perspective: 1200 }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.form
              key={mode}
              {...formMotion}
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              {/* Full Name (Sign Up only) */}
              {isSignup && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="mb-1.5 block text-xs font-medium tracking-wide text-slate-200"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-fullname"
                      type="text"
                      autoComplete="name"
                      placeholder="Alex Rivera"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? 'auth-fullname-error' : undefined}
                      {...register('fullName')}
                      className="w-full rounded-xl border border-white/15 bg-[#0B1120]/55 py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-slate-400 transition-all focus:border-[#06B6D4] focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/40"
                    />
                  </div>
                  {errors.fullName && (
                    <p
                      id="auth-fullname-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.fullName.message}
                    </p>
                  )}
                </div>
              )}

              {/* Email */}
              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-xs font-medium tracking-wide text-slate-200"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'auth-email-error' : undefined}
                    {...register('email')}
                    className="w-full rounded-xl border border-white/15 bg-[#0B1120]/55 py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-slate-400 transition-all focus:border-[#06B6D4] focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/40"
                  />
                </div>
                {errors.email && (
                  <p
                    id="auth-email-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1.5 block text-xs font-medium tracking-wide text-slate-200"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isSignup ? 'new-password' : 'current-password'}
                    placeholder="At least 8 characters"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={errors.password ? 'auth-password-error' : undefined}
                    {...register('password')}
                    className="w-full rounded-xl border border-white/15 bg-[#0B1120]/55 py-2.5 pr-11 pl-10 text-sm text-white placeholder:text-slate-400 transition-all focus:border-[#06B6D4] focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p
                    id="auth-password-error"
                    role="alert"
                    className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300"
                  >
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password (Sign Up only) */}
              {isSignup && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="mb-1.5 block text-xs font-medium tracking-wide text-slate-200"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      aria-invalid={Boolean(errors.confirmPassword)}
                      aria-describedby={
                        errors.confirmPassword ? 'auth-confirm-password-error' : undefined
                      }
                      {...register('confirmPassword')}
                      className="w-full rounded-xl border border-white/15 bg-[#0B1120]/55 py-2.5 pr-11 pl-10 text-sm text-white placeholder:text-slate-400 transition-all focus:border-[#06B6D4] focus:outline-none focus:ring-2 focus:ring-[#06B6D4]/40"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                      }
                      aria-pressed={showConfirmPassword}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p
                      id="auth-confirm-password-error"
                      role="alert"
                      className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-300"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              )}

              {/* Remember me & Forgot password (Login only) */}
              {!isSignup && (
                <div className="flex items-center justify-between pt-0.5 text-xs">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-slate-300 select-none">
                    <input
                      type="checkbox"
                      {...register('rememberMe')}
                      className="h-4 w-4 rounded border-white/25 bg-[#0B1120]/70 text-[#06B6D4] accent-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/50 focus:outline-none"
                    />
                    Remember me
                  </label>

                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="font-medium text-[#38BDF8] transition-colors hover:text-[#67E8F9] focus:outline-none focus-visible:underline"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {/* Primary Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || Boolean(oauthLoading)}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#06B6D4] px-4 py-3 text-sm font-semibold text-white shadow-[0_6px_24px_rgba(37,99,235,0.4)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(6,182,212,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{isSignup ? 'Creating account...' : 'Signing in...'}</span>
                  </>
                ) : (
                  <span>{isSignup ? 'Create account' : 'Sign in'}</span>
                )}
              </button>
            </motion.form>
          </AnimatePresence>
        </div>

        {/* Social Divider */}
        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/15" />
          <span className="text-xs font-medium text-slate-400">or continue with</span>
          <div className="h-px flex-1 bg-white/15" />
        </div>

        {/* OAuth Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleOAuthClick('Google')}
            disabled={isSubmitting || Boolean(oauthLoading)}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-medium text-white transition-all hover:border-white/30 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] disabled:opacity-60"
          >
            {oauthLoading === 'Google' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <GoogleIcon />
            )}
            <span>Google</span>
          </button>

          <button
            type="button"
            onClick={() => handleOAuthClick('GitHub')}
            disabled={isSubmitting || Boolean(oauthLoading)}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-medium text-white transition-all hover:border-white/30 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] disabled:opacity-60"
          >
            {oauthLoading === 'GitHub' ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <GitHubIcon />
            )}
            <span>GitHub</span>
          </button>
        </div>

        {/* Footer Mode Switch */}
        <p className="mt-6 text-center text-sm text-slate-300">
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <button
            type="button"
            onClick={toggleMode}
            className="font-semibold text-[#38BDF8] transition-colors hover:text-[#67E8F9] focus:outline-none focus-visible:underline"
          >
            {isSignup ? 'Sign in' : 'Sign up'}
          </button>
        </p>

        {/* Trust Line */}
        <div className="mt-4 border-t border-white/10 pt-4 text-center text-xs text-slate-400">
          <p>No credit card required • Cancel anytime</p>
          <div className="mt-2 flex items-center justify-center gap-3 text-[11px] text-slate-400/90">
            <Link to="/privacy" className="transition-colors hover:text-[#67E8F9]">
              Privacy Policy
            </Link>
            <span aria-hidden="true">•</span>
            <Link to="/terms" className="transition-colors hover:text-[#67E8F9]">
              Terms of Service
            </Link>
          </div>
        </div>
      </motion.section>
    </>
  );
}
