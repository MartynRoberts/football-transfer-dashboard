import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export default function EntityLinkRow({
  href,
  label,
  name,
  logo,
}: {
  href: string;
  label: string;
  name: string;
  logo: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="entity-link group flex min-w-0 items-center gap-4 rounded-control"
    >
      {logo}
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-secondary">{label}</span>
        <span className="block text-xl leading-tight font-bold text-brand-link break-words group-hover:underline">
          {name}
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-secondary" aria-hidden="true" />
    </Link>
  );
}
