import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../../components/common/Button';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F4F2EB] flex items-center justify-center p-6 bg-editorial-grid">
      <div className="max-w-lg w-full border border-[#353535] bg-[#151515] p-8 sm:p-10 space-y-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D7FF00]">
          ERROR 404 / UNINDEXED ROUTE
        </p>
        <h1 className="font-display font-light text-4xl sm:text-5xl uppercase tracking-tight">
          SIGNAL NOT FOUND
        </h1>
        <p className="text-sm text-[#A5A5A0] leading-relaxed">
          The requested path does not exist within VentureRadar AI. Return to the public index or
          enter the application workspace.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="w-3.5 h-3.5" />
              Landing Page
            </Button>
          </Link>
          <Link to="/app">
            <Button size="sm">Open Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
