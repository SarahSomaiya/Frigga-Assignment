import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Radar,
  Database,
  Briefcase,
  Mail,
  Bookmark,
  User,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getInitials } from '../../utils/formatters';

export const SIDEBAR_NAV_ITEMS = [
  { num: '01', label: 'Overview', path: '/app', icon: LayoutGrid, end: true },
  { num: '02', label: 'Discover Startups', path: '/app/discover', icon: Radar },
  { num: '03', label: 'Startup Database', path: '/app/database', icon: Database },
  { num: '04', label: 'Opportunities', path: '/app/opportunities', icon: Briefcase },
  { num: '05', label: 'Outreach Studio', path: '/app/outreach', icon: Mail },
  { num: '06', label: 'Saved Companies', path: '/app/saved', icon: Bookmark },
  { num: '07', label: 'My Profile', path: '/app/profile', icon: User },
  { num: '08', label: 'Analytics', path: '/app/analytics', icon: BarChart3 },
  { num: '09', label: 'Settings', path: '/app/settings', icon: Settings },
];

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    addToast({
      title: 'Signed out',
      description: 'Demo session cleared from browser storage.',
      type: 'info',
    });
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B0B0B] border-r border-[#353535]">
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-[#353535] flex items-center justify-between gap-2 shrink-0">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[#F4F2EB] overflow-hidden"
          title="VentureRadar AI Public Home"
        >
          <span className="w-7 h-7 shrink-0 border border-[#353535] bg-[#151515] flex items-center justify-center text-[#D7FF00]">
            <Radar className="w-4 h-4" />
          </span>
          {!collapsed && (
            <span className="font-display text-sm font-medium uppercase tracking-[0.16em] whitespace-nowrap">
              VentureRadar<span className="text-[#D7FF00]">.AI</span>
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:flex w-7 h-7 items-center justify-center border border-[#353535] bg-[#151515] text-[#A5A5A0] hover:text-[#D7FF00] hover:border-[#D7FF00] cursor-pointer"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 border border-[#353535] text-[#A5A5A0] hover:text-[#F4F2EB] cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Mode Indicator */}
      {!collapsed && (
        <div className="px-4 py-2.5 border-b border-[#353535] bg-[#151515]">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em]">
            <span className="text-[#A5A5A0]">Workspace</span>
            <span className="text-[#D7FF00] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#D7FF00]" />
              Live API
            </span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1" aria-label="Dashboard navigation">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={onCloseMobile}
              title={collapsed ? `${item.num}. ${item.label}` : undefined}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2.5 border transition-colors ${
                  isActive
                    ? 'border-[#D7FF00] bg-[#151515] text-[#D7FF00]'
                    : 'border-transparent text-[#A5A5A0] hover:text-[#F4F2EB] hover:bg-[#151515]/70'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#D7FF00]' : 'text-[#A5A5A0] group-hover:text-[#F4F2EB]'}`} />
                  {!collapsed && (
                    <div className="flex items-center justify-between flex-1 min-w-0">
                      <span className="text-xs font-medium tracking-wide truncate">{item.label}</span>
                      <span
                        className={`font-mono text-[10px] ${
                          isActive ? 'text-[#D7FF00]' : 'text-[#A5A5A0]/60'
                        }`}
                      >
                        {item.num}
                      </span>
                    </div>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User & Logout Section */}
      <div className="p-3 border-t border-[#353535] bg-[#151515] space-y-2.5 shrink-0">
        <Link
          to="/app/profile"
          onClick={onCloseMobile}
          className="flex items-center gap-3 p-1.5 hover:bg-[#1B1B1B] transition-colors"
        >
          <div className="w-8 h-8 shrink-0 border border-[#D7FF00]/60 bg-[#0B0B0B] flex items-center justify-center font-mono text-xs text-[#D7FF00]">
            {getInitials(user?.fullName || 'Elena Vance')}
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#F4F2EB] truncate">
                {user?.fullName || 'Elena Vance'}
              </p>
              <p className="font-mono text-[10px] text-[#A5A5A0] truncate">
                {user?.email || 'demo@ventureradar.ai'}
              </p>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          title={collapsed ? 'Sign Out' : undefined}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-[#353535] bg-[#0B0B0B] font-mono text-[11px] uppercase tracking-[0.14em] text-[#A5A5A0] hover:text-[#F4F2EB] hover:border-[#F4F2EB] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/80"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[270px] max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
