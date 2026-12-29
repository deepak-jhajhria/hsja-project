import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export function AdminSectionHeading({
  title,
  description,
  icon: Icon,
  href,
  linkLabel,
}: {
  title: string;
  description?: string;
  icon?: LucideIcon;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        {Icon ? (
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-blue-700 shadow-sm" aria-hidden="true">
            <Icon size={18} strokeWidth={1.9} />
          </span>
        ) : null}
        <div className="min-w-0">
          <h2 className="text-base font-extrabold leading-tight tracking-tight text-slate-800">{title}</h2>
          {description ? <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p> : null}
        </div>
      </div>
      {href && linkLabel ? (
        <Link href={href} className="inline-flex shrink-0 items-center gap-1.5 text-xs font-extrabold text-blue-700 transition-colors hover:text-blue-900 hover:underline">
          {linkLabel}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
