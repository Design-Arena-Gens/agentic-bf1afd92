"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType, SVGProps } from "react";
import {
  ChartBarIcon,
  DocumentDuplicateIcon,
  MusicalNoteIcon,
  PlusCircleIcon,
  ShieldCheckIcon,
  UserCircleIcon,
} from "@heroicons/react/24/outline";
import { cn } from "@/lib/utils";
import { UserRole } from "@/lib/types";

export interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  roles?: UserRole[];
  indicator?: string;
}

const ICONS = {
  dashboard: ChartBarIcon,
  releases: DocumentDuplicateIcon,
  upload: PlusCircleIcon,
  admin: ShieldCheckIcon,
  settings: UserCircleIcon,
  catalog: MusicalNoteIcon,
};

export const NAVIGATION: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: ICONS.dashboard },
  {
    label: "Releases",
    href: "/releases",
    icon: ICONS.catalog,
  },
  {
    label: "New Upload",
    href: "/upload",
    icon: ICONS.upload,
    roles: ["artist", "label"],
  },
  {
    label: "Admin Panel",
    href: "/admin",
    icon: ICONS.admin,
    roles: ["admin"],
  },
  {
    label: "Settings",
    href: "/settings",
    icon: ICONS.settings,
  },
];

export function Sidebar({
  role,
  badges,
}: {
  role: UserRole;
  badges?: Record<string, string | number>;
}) {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)]/90 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-6 py-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--surface-muted)]">
          <MusicalNoteIcon className="h-6 w-6 text-[var(--accent)]" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[var(--muted)]">
            Aurora OS
          </p>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            Distribution Control
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-4">
        {NAVIGATION.filter(
          (item) => !item.roles || item.roles.includes(role),
        ).map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          const Icon = item.icon;
          const indicator =
            badges?.[item.href] ?? (item.indicator ?? undefined);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm transition",
                isActive
                  ? "bg-[var(--surface-highlight)] text-[var(--foreground)] shadow-[0_10px_30px_rgba(14,165,233,0.12)]"
                  : "text-[var(--muted)] hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]",
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="font-medium">{item.label}</span>
              {indicator && (
                <span className="ml-auto rounded-full bg-[var(--accent)] px-3 py-0.5 text-xs font-semibold text-[var(--accent-foreground)]">
                  {indicator}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 py-8">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-5 text-xs text-[var(--muted)]">
          <p className="font-semibold uppercase tracking-[0.25em]">
            Compliance
          </p>
          <p className="mt-2 leading-relaxed">
            Ensure every release meets DDEX metadata standards before
            distribution.
          </p>
        </div>
      </div>
    </aside>
  );
}
