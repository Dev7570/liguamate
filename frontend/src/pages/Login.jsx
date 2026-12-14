import { motion, useReducedMotion } from 'framer-motion';
import Scene3D from '../components/Scene3D';
import AuthCard from '../components/AuthCard';

export default function Login({ initialMode = 'login' }) {
  const prefersReducedMotion = useReducedMotion();

  const sceneFade = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.8, ease: 'easeOut' },
      };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#0B1120] font-sans text-white">
      {/* Interactive 3D Animated Background */}
      <motion.div {...sceneFade}>
        <Scene3D />
      </motion.div>

      {/* Responsive Auth Overlay (centered on mobile, right-aligned on desktop to frame the 3D globe on the center-left) */}
      <main className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-4 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-end lg:px-16">
        <AuthCard initialMode={initialMode} />
      </main>
    </div>
  );
}
