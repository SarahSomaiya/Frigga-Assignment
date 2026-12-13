import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight, Radar, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { validateEmail, validatePassword } from '../../utils/validators';
import { Button } from '../../components/common/Button';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login, authLoading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || '/app';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);
    if (emailErr || passErr) {
      setError(emailErr || passErr);
      return;
    }

    setError('');
    try {
      await login({ email, password });
      addToast({
        title: 'Authenticated',
        description: 'Signed into VentureRadar AI workspace.',
        type: 'success',
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F4F2EB] flex flex-col justify-between p-5 sm:p-8 bg-editorial-grid">
      <header className="max-w-[1200px] w-full mx-auto flex items-center justify-between py-2">
        <Link to="/" className="inline-flex items-center gap-2.5 text-[#F4F2EB]">
          <span className="w-7 h-7 border border-[#353535] bg-[#151515] flex items-center justify-center text-[#D7FF00]">
            <Radar className="w-4 h-4" />
          </span>
          <span className="font-display text-sm uppercase tracking-[0.18em]">
            VentureRadar<span className="text-[#D7FF00]">.AI</span>
          </span>
        </Link>
        <Link
          to="/register"
          className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A5A5A0] hover:text-[#D7FF00]"
        >
          Create Account
        </Link>
      </header>

      <main className="max-w-[460px] w-full mx-auto my-12 border border-[#353535] bg-[#151515] p-7 sm:p-10">
        <div className="mb-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00] mb-2">
            ACCESS / SIGN IN
          </p>
          <h1 className="font-display font-light text-3xl uppercase tracking-tight text-[#F4F2EB]">
            ENTER WORKSPACE
          </h1>
          <p className="text-xs text-[#A5A5A0] mt-2 leading-relaxed">
            Sign in with your VentureRadar AI account credentials.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 border border-[#ff6b6b]/50 bg-[#2a1515] flex items-start gap-2.5 text-xs text-[#ff9b9b]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              className="w-full bg-[#0B0B0B] border border-[#353535] px-3.5 py-2.5 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="login-password"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]"
              >
                Password
              </label>
              <Link
                to="/forgot-password"
                className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#D7FF00] hover:underline"
              >
                Forgot?
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full bg-[#0B0B0B] border border-[#353535] px-3.5 py-2.5 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
            />
          </div>

          <Button type="submit" disabled={authLoading} className="w-full" size="lg">
            {authLoading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#353535] flex items-center justify-between text-xs text-[#A5A5A0]">
          <span>New to VentureRadar?</span>
          <Link to="/register" className="font-mono uppercase tracking-wider text-[#F4F2EB] hover:text-[#D7FF00]">
            Register →
          </Link>
        </div>
      </main>

      <footer className="max-w-[1200px] w-full mx-auto text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]">
        JWT Protected Workspace · VentureRadar AI
      </footer>
    </div>
  );
}
