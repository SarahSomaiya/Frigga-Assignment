import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { DashboardHeader } from './DashboardHeader';
import { useAppState } from '../../context/AppStateContext';

export function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { workspaceError, refreshWorkspace, workspaceLoading } = useAppState();

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F4F2EB] flex">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardHeader onOpenMobileNav={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto animate-page-enter space-y-6">
          {workspaceError && (
            <div className="border border-[#ff6b6b]/50 bg-[#2a1515] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs text-[#ff9b9b]">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-mono uppercase tracking-wider text-[#F4F2EB]">
                    API Connection Issue
                  </p>
                  <p className="mt-0.5">{workspaceError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={refreshWorkspace}
                disabled={workspaceLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#ff6b6b]/50 bg-[#0B0B0B] font-mono text-[10px] uppercase tracking-wider text-[#F4F2EB] hover:border-[#D7FF00] cursor-pointer shrink-0"
              >
                <RefreshCw className={`w-3 h-3 ${workspaceLoading ? 'animate-spin' : ''}`} />
                Retry
              </button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
