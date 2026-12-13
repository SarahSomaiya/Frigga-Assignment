import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Radar, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { validateEmail, validatePassword, validateRequired } from '../../utils/validators';
import { Button } from '../../components/common/Button';

export function RegisterPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const { register, authLoading } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nameErr = validateRequired(fullName, 'Full name');
    const emailErr = validateEmail(email);
    const passErr = validatePassword(password);

    if (nameErr || emailErr || passErr) {
      setError(nameErr || emailErr || passErr);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    try {
      await register({ fullName, email, password });
      addToast({
        title: 'Account created',
        description: 'Your VentureRadar AI workspace is ready.',
        type: 'success',
      });
      navigate('/app', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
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
          to="/login"
          className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A5A5A0] hover:text-[#D7FF00]"
        >
          Sign In
        </Link>
      </header>

      <main className="max-w-[480px] w-full mx-auto my-10 border border-[#353535] bg-[#151515] p-7 sm:p-10">
        <div className="mb-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00] mb-2">
            ONBOARDING / REGISTER
          </p>
          <h1 className="font-display font-light text-3xl uppercase tracking-tight text-[#F4F2EB]">
            CREATE PROFILE
          </h1>
          <p className="text-xs text-[#A5A5A0] mt-2 leading-relaxed">
            Register an account to persist your developer profile, startup shortlist, and outreach
            drafts in MongoDB.
          </p>
        </div>

        {error && (
          <div className="mb-5 p-3 border border-[#ff6b6b]/50 bg-[#2a1515] flex items-start gap-2.5 text-xs text-[#ff9b9b]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="reg-name"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Elena Vance"
              className="w-full bg-[#0B0B0B] border border-[#353535] px-3.5 py-2.5 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2"
            >
              Email Address
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="elena@university.edu"
              className="w-full bg-[#0B0B0B] border border-[#353535] px-3.5 py-2.5 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="reg-password"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2"
              >
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 chars"
                className="w-full bg-[#0B0B0B] border border-[#353535] px-3.5 py-2.5 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
              />
            </div>

            <div>
              <label
                htmlFor="reg-confirm"
                className="block font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0] mb-2"
              >
                Confirm Password
              </label>
              <input
                id="reg-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="w-full bg-[#0B0B0B] border border-[#353535] px-3.5 py-2.5 text-sm text-[#F4F2EB] focus:outline-none focus:border-[#D7FF00]"
              />
            </div>
          </div>

          <Button type="submit" disabled={authLoading} className="w-full mt-2" size="lg">
            {authLoading ? 'Creating Account...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#353535] flex items-center justify-between text-xs text-[#A5A5A0]">
          <span>Already registered?</span>
          <Link to="/login" className="font-mono uppercase tracking-wider text-[#F4F2EB] hover:text-[#D7FF00]">
            Sign In →
          </Link>
        </div>
      </main>

      <footer className="max-w-[1200px] w-full mx-auto text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]">
        JWT Protected Workspace · VentureRadar AI
      </footer>
    </div>
  );
}
