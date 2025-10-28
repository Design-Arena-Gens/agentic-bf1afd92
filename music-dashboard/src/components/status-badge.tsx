import { formatStatusLabel } from "@/lib/utils";
import { ReleaseStatus } from "@/lib/types";

const STATUS_STYLES: Record<ReleaseStatus, string> = {
  draft: "bg-[rgba(148,163,184,0.12)] text-slate-300 border border-white/5",
  under_review:
    "bg-[rgba(14,165,233,0.15)] text-sky-200 border border-sky-500/30",
  approved:
    "bg-[rgba(34,197,94,0.15)] text-emerald-200 border border-emerald-500/30",
  distributed:
    "bg-[rgba(56,189,248,0.2)] text-cyan-100 border border-cyan-500/30",
  rejected:
    "bg-[rgba(248,113,113,0.2)] text-rose-100 border border-rose-500/20",
};

export function StatusBadge({ status }: { status: ReleaseStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${STATUS_STYLES[status]}`}
    >
      {formatStatusLabel(status)}
    </span>
  );
}
