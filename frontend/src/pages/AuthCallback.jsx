import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthCallback() {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    refreshUser()
      .then(() => {
        if (active) navigate('/chat', { replace: true });
      })
      .catch(() => {
        if (active) navigate('/login?oauth_error=session_cookie_failed', { replace: true });
      });

    return () => {
      active = false;
    };
  }, [refreshUser, navigate]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0B1120] px-4 text-white">
      <Loader2 className="h-8 w-8 animate-spin text-[#06B6D4]" aria-hidden="true" />
      <p className="mt-4 text-sm text-slate-300">Completing sign-in...</p>
    </div>
  );
}
