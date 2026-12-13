import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowUpRight, Radar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/Button';

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const navItems = [
    { label: 'Discover', href: '/#discover' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Features', href: '/#features' },
    { label: 'About', href: '/#about' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0B0B0B]/95 backdrop-blur-sm border-b border-[#353535]">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#F4F2EB] hover:text-[#D7FF00] transition-colors"
        >
          <span className="w-7 h-7 border border-[#353535] bg-[#151515] flex items-center justify-center text-[#D7FF00]">
            <Radar className="w-4 h-4" />
          </span>
          <span className="font-display text-sm sm:text-base font-medium uppercase tracking-[0.18em]">
            VentureRadar<span className="text-[#D7FF00]">.AI</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#A5A5A0] hover:text-[#F4F2EB] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Button size="sm" onClick={() => navigate('/app')}>
              Open Workspace
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4F2EB] hover:text-[#D7FF00] transition-colors"
              >
                Sign In
              </Link>
              <Button size="sm" onClick={() => navigate('/register')}>
                Get Started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden p-2 border border-[#353535] text-[#F4F2EB] cursor-pointer"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#353535] bg-[#151515] px-5 py-5 space-y-4">
          <div className="flex flex-col gap-3">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="font-mono text-xs uppercase tracking-[0.16em] text-[#F4F2EB] py-1.5 border-b border-[#353535]/60"
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="flex flex-col gap-2.5 pt-2">
            {isAuthenticated ? (
              <Button onClick={() => navigate('/app')}>Open Workspace</Button>
            ) : (
              <>
                <Button variant="secondary" onClick={() => navigate('/login')}>
                  Sign In
                </Button>
                <Button onClick={() => navigate('/register')}>Get Started</Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
