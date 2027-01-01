'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, BrainCircuit, Cloud, Compass, FileText, Home, Lightbulb, Lock, Radar } from 'lucide-react';
import { useState } from 'react';
import { UserProfileModal } from '@/components/user-profile-modal';
import { useAnalytics } from '@/lib/analytics-context';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/utils';

const navigation = [
  { href: '/', label: 'Home', icon: Compass },
  { href: '/dashboard', label: 'Dashboard', icon: Home },
  { href: '/anomaly-detection', label: 'Anomaly Detection', icon: Radar },
  { href: '/cost-analysis', label: 'Cost Analysis', icon: BarChart3 },
  { href: '/reports', label: 'Reports', icon: FileText },
  { href: '/recommendations', label: 'Recommendations', icon: Lightbulb },
  { href: '/genai-optimization', label: 'GenAI Optimization', icon: BrainCircuit },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const { hasData } = useAnalytics();
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  const userInitial = user ? user.name.charAt(0).toUpperCase() : 'N';

  return (
    <aside className="sticky top-0 flex h-screen w-full max-w-72 flex-col overflow-hidden border-r border-border bg-white p-6">
      {/* Blue fade background theme matching home page */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_12%_14%,rgba(37,99,235,0.08),transparent_18%),radial-gradient(circle_at_82%_8%,rgba(37,99,235,0.1),transparent_24%),radial-gradient(circle_at_72%_58%,rgba(22,163,74,0.06),transparent_22%),radial-gradient(circle_at_20%_60%,rgba(37,99,235,0.06),transparent_24%),radial-gradient(circle_at_80%_80%,rgba(22,163,74,0.04),transparent_20%)]" />
        <div className="absolute left-[-10%] top-[35%] h-[40rem] w-[40rem] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.06)_0%,transparent_70%)]" />
        <div className="absolute right-[-5%] top-[65%] h-[35rem] w-[35rem] rounded-full bg-[radial-gradient(circle,rgba(22,163,74,0.06)_0%,transparent_70%)]" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col space-y-6">
        <Link href="/dashboard" className="flex items-center gap-3 px-1 pt-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-200/80 bg-blue-50 text-primary shadow-sm">
            <Cloud className="h-5 w-5" strokeWidth={2} />
          </span>
          <h1 className="whitespace-nowrap text-[1.25rem] font-bold tracking-tight text-foreground">
            FinOps Platform
          </h1>
        </Link>

        <nav className="space-y-2 rounded-lg border border-border bg-white p-3 shadow-card">
          {navigation.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            const isDataPage = href !== '/' && href !== '/dashboard';
            const isDisabled = isDataPage && !hasData;

            return (
              <div key={href} title={isDisabled ? 'Upload data first' : undefined}>
                {isDisabled ? (
                  <div
                    className={cn(
                      'group relative flex cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium opacity-40'
                    )}
                  >
                    <Lock className="h-4 w-4" />
                    {label}
                  </div>
                ) : (
                  <Link
                    href={href}
                    className={cn(
                      'group relative flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-[background-color,color,border-color,box-shadow] duration-200',
                      active
                        ? 'bg-primary-light text-primary shadow-sm border-l-2 border-primary'
                        : 'text-foreground/70 hover:bg-slate-50 hover:text-foreground'
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-primary" />
                    )}

                    <Icon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
                    {label}
                  </Link>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <button
        onClick={() => setIsUserModalOpen(true)}
        className="relative z-10 mt-auto flex w-full items-center gap-3 rounded-lg border border-border bg-white p-3.5 shadow-card transition-[background-color,box-shadow] duration-200 hover:bg-slate-50 hover:shadow-card-hover"
      >
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary text-white font-semibold">
          {userInitial}
        </div>
        <div className="flex-1 text-left">
          <p className="text-sm font-medium text-foreground">{user?.name || 'User'}</p>
          <p className="text-xs text-muted">Active session</p>
        </div>
      </button>

      <UserProfileModal isOpen={isUserModalOpen} onClose={() => setIsUserModalOpen(false)} />
    </aside>
  );
}
