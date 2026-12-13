import { Link } from 'react-router-dom';
import { Radar, ArrowLeft, Info } from 'lucide-react';
import { Button } from '../../components/common/Button';

export function ForgotPasswordPage() {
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
          className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A5A5A0] hover:text-[#D7FF00] inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </header>

      <main className="max-w-[460px] w-full mx-auto my-12 border border-[#353535] bg-[#151515] p-7 sm:p-10 space-y-6">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D7FF00] mb-2">
            RECOVERY / ACCOUNT ACCESS
          </p>
          <h1 className="font-display font-light text-3xl uppercase tracking-tight text-[#F4F2EB]">
            PASSWORD RECOVERY
          </h1>
        </div>

        <div className="p-4 border border-[#353535] bg-[#0B0B0B] flex items-start gap-3 text-xs text-[#A5A5A0] leading-relaxed">
          <Info className="w-4 h-4 text-[#D7FF00] shrink-0 mt-0.5" />
          <span>
            Outbound password reset email delivery is not enabled in this release. To regain access
            during local assessment or development, register a new account or update the user
            document directly in MongoDB.
          </span>
        </div>

        <Link to="/login" className="block">
          <Button variant="secondary" className="w-full">
            Return to Sign In
          </Button>
        </Link>
      </main>

      <footer className="max-w-[1200px] w-full mx-auto text-center font-mono text-[10px] uppercase tracking-[0.16em] text-[#A5A5A0]">
        JWT Protected Workspace · VentureRadar AI
      </footer>
    </div>
  );
}
