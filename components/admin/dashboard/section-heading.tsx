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
    <div className="hsja-admin-section-heading">
      <div className="hsja-admin-section-heading-copy">
        {Icon ? (
          <span className="hsja-admin-section-icon" aria-hidden="true">
            <Icon size={18} strokeWidth={1.9} />
          </span>
        ) : null}
        <div className="min-w-0">
          <h2>{title}</h2>
          {description ? <p>{description}</p> : null}
        </div>
      </div>
      {href && linkLabel ? (
        <Link href={href} className="hsja-admin-section-link">
          {linkLabel}
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
