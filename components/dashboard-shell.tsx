"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import {
  CloseIcon,
  CompaniesIcon,
  FundingRecordsIcon,
  MenuIcon,
  OverviewIcon,
} from "@/components/icons";

interface NavItem {
  label: string;
  href: string;
  description: string;
  icon: typeof OverviewIcon;
}

const NAVIGATION_ITEMS: readonly NavItem[] = [
  {
    label: "Overview",
    href: "/",
    description: "KPI summary & recent signals",
    icon: OverviewIcon,
  },
  {
    label: "Funding Records",
    href: "/funding-records",
    description: "Searchable round ledger",
    icon: FundingRecordsIcon,
  },
  {
    label: "Companies",
    href: "/companies",
    description: "Tracked startup profiles",
    icon: CompaniesIcon,
  },
];

interface DashboardShellProps {
  children: ReactNode;
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  const isActiveRoute = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname.startsWith(href);
  };

  return (
    <nav aria-label="Primary" className="space-y-1">
      {NAVIGATION_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActiveRoute(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/80"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${
                active
                  ? "text-indigo-600"
                  : "text-slate-400 group-hover:text-slate-600"
              }`}
            />
            <span className="flex flex-col">
              <span>{item.label}</span>
              <span
                className={`text-[11px] font-normal ${
                  active ? "text-indigo-600/80" : "text-slate-400"
                }`}
              >
                {item.description}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarNavFallback() {
  return (
    <nav aria-label="Primary" className="space-y-1">
      {NAVIGATION_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <Icon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-slate-600" />
            <span className="flex flex-col">
              <span>{item.label}</span>
              <span className="text-[11px] font-normal text-slate-400">
                {item.description}
              </span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({ children }: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderNavLinks = (onNavigate?: () => void) => (
    <Suspense fallback={<SidebarNavFallback />}>
      <SidebarNav onNavigate={onNavigate} />
    </Suspense>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Mobile navigation overlay */}
      {mobileMenuOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Sidebar navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative flex w-72 max-w-[85vw] flex-col justify-between bg-white px-4 py-5 shadow-xl">
            <div>
              <div className="mb-6 flex items-center justify-between px-2">
                <BrandHeader />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                  aria-label="Close navigation menu"
                >
                  <CloseIcon className="h-5 w-5" />
                </button>
              </div>
              {renderNavLinks(() => setMobileMenuOpen(false))}
            </div>
            <SidebarPreviewNotice />
          </aside>
        </div>
      ) : null}

      <div className="flex min-h-screen">
        {/* Desktop fixed sidebar */}
        <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-68 lg:flex-col lg:justify-between lg:border-r lg:border-slate-200/90 lg:bg-white lg:px-4 lg:py-6">
          <div>
            <div className="mb-7 px-2">
              <BrandHeader />
            </div>
            <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Intelligence Workspace
            </div>
            {renderNavLinks()}
          </div>
          <SidebarPreviewNotice />
        </aside>

        {/* Main workspace column */}
        <div className="flex min-w-0 flex-1 flex-col lg:pl-68">
          <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <MenuIcon className="h-5 w-5" />
                </button>
                <div className="min-w-0">
                  <h1 className="truncate text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
                    Intellizence – Startup Funding Intelligence
                  </h1>
                  <p className="hidden text-xs text-slate-500 sm:block">
                    Pilot intelligence console for tracking venture rounds,
                    investors, and emerging companies
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-indigo-500"
                    aria-hidden="true"
                  />
                  Historical Dataset · Local Store
                </span>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

function BrandHeader() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-slate-900 text-sm font-bold text-white shadow-sm">
        IZ
      </div>
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold tracking-tight text-slate-900">
          Intellizence
        </div>
        <div className="truncate text-[11px] font-medium text-slate-500">
          Startup Funding Pilot
        </div>
      </div>
    </Link>
  );
}

function SidebarPreviewNotice() {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs">
      <div className="font-semibold text-slate-800">
        Stored Historical Dataset
      </div>
      <p className="mt-1 leading-relaxed text-slate-500">
        Pages read from persisted Intellizence records without making live
        external API calls on page load.
      </p>
    </div>
  );
}
