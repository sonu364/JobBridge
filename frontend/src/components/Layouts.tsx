import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckSquare,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  Settings,
  Sparkles,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notificationsApi } from '../api/services';
import { LogoMark } from './ui';
import type { Role } from '../types';

export function PublicLayout() {
  const { user, isAuthenticated, logout, getDashboardPath } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0">
            <LogoMark />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <NavLink to="/jobs" className={({ isActive }) => (isActive ? 'text-blue-600' : 'hover:text-slate-900')}>
              Browse Jobs
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => (isActive ? 'text-blue-600' : 'hover:text-slate-900')}>
              About
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => (isActive ? 'text-blue-600' : 'hover:text-slate-900')}>
              Contact
            </NavLink>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated && user ? (
              <>
                <Link to={getDashboardPath(user.role)} className="btn-primary">
                  Dashboard
                </Link>
                <button onClick={handleLogout} className="btn-secondary">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
            <Link to="/jobs" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">
              Browse Jobs
            </Link>
            <Link to="/about" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">
              About
            </Link>
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-slate-700">
              Contact
            </Link>
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              {isAuthenticated && user ? (
                <Link to={getDashboardPath(user.role)} onClick={() => setMobileOpen(false)} className="btn-primary flex-1">
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary flex-1">
                    Sign in
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary flex-1">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <LogoMark />
              <p className="mt-3 max-w-sm text-sm text-slate-500">
                Connecting talented professionals, hiring teams, and growing companies through transparent skill matching and streamlined recruitment workflows.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Platform</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li><Link to="/jobs" className="hover:text-blue-600">Browse Jobs</Link></li>
                <li><Link to="/register?role=CANDIDATE" className="hover:text-blue-600">For Candidates</Link></li>
                <li><Link to="/register?role=RECRUITER" className="hover:text-blue-600">For Recruiters</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900">Company</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                <li><Link to="/about" className="hover:text-blue-600">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-blue-600">Contact Us</Link></li>
                <li><Link to="/login" className="hover:text-blue-600">Sign In</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} JobBridge. Built with Spring Boot 3, React, TypeScript & MySQL.</span>
            <span>Career & Recruitment SaaS Platform</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const CANDIDATE_NAV: NavItem[] = [
  { to: '/candidate/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/candidate/profile', label: 'My Profile', icon: UserIcon },
  { to: '/candidate/resumes', label: 'Resumes', icon: FileText },
  { to: '/candidate/jobs', label: 'Browse Jobs', icon: Briefcase },
  { to: '/candidate/recommended', label: 'Recommended', icon: Sparkles },
  { to: '/candidate/saved', label: 'Saved Jobs', icon: Bookmark },
  { to: '/candidate/applications', label: 'Applications', icon: CheckSquare },
  { to: '/candidate/interviews', label: 'Interviews', icon: Calendar },
  { to: '/candidate/notifications', label: 'Notifications', icon: Bell },
  { to: '/candidate/settings', label: 'Settings', icon: Settings },
];

const RECRUITER_NAV: NavItem[] = [
  { to: '/recruiter/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/recruiter/company', label: 'Company Profile', icon: Building2 },
  { to: '/recruiter/jobs/new', label: 'Post New Job', icon: PlusCircle },
  { to: '/recruiter/jobs', label: 'Manage Jobs', icon: Briefcase },
  { to: '/recruiter/applicants', label: 'Applicants', icon: Users },
  { to: '/recruiter/interviews', label: 'Interviews', icon: Calendar },
  { to: '/recruiter/notifications', label: 'Notifications', icon: Bell },
  { to: '/recruiter/settings', label: 'Settings', icon: Settings },
];

const ADMIN_NAV: NavItem[] = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'All Users', icon: Users },
  { to: '/admin/candidates', label: 'Candidates', icon: UserIcon },
  { to: '/admin/recruiters', label: 'Recruiters', icon: Building2 },
  { to: '/admin/approvals', label: 'Approvals', icon: CheckSquare },
  { to: '/admin/jobs', label: 'Job Listings', icon: Briefcase },
  { to: '/admin/reports', label: 'Reported Jobs', icon: AlertTriangle },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
];

export function DashboardLayout({ role }: { role: Role }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  const navItems = role === 'ADMIN' ? ADMIN_NAV : role === 'RECRUITER' ? RECRUITER_NAV : CANDIDATE_NAV;
  const notifPath = role === 'RECRUITER' ? '/recruiter/notifications' : role === 'CANDIDATE' ? '/candidate/notifications' : '/admin/dashboard';

  useEffect(() => {
    notificationsApi.unreadCount().then(setUnreadCount).catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-slate-200 bg-white flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
          <Link to="/">
            <LogoMark />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden rounded-md p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-slate-100">
          <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700">
            {role} Portal
          </span>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/recruiter/jobs'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
                {item.label === 'Notifications' && unreadCount > 0 && (
                  <span className="ml-auto rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
              {user?.fullName ? user.fullName.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase() : 'U'}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold text-slate-900">{user?.fullName}</div>
              <div className="truncate text-xs text-slate-500">{user?.email}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden lg:block text-sm text-slate-500">
            Welcome back, <span className="font-semibold text-slate-900">{user?.fullName}</span>
          </div>

          <div className="flex items-center gap-3">
            <Link to="/jobs" className="text-sm font-medium text-slate-600 hover:text-blue-600 hidden sm:inline">
              Public Job Board
            </Link>
            <Link
              to={notifPath}
              className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
