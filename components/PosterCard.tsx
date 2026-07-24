import Link from "next/link";
import { accentFor } from "@/lib/poster";
import { IconArrowUpRight } from "./icons";

export default function PosterCard({
  id,
  eyebrow,
  title,
  description,
  href,
  footer,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
  href: string;
  footer?: string;
}) {
  const accent = accentFor(id);

  return (
    <Link
      href={href}
      className="group block overflow-hidden rounded-xl2 border border-line bg-card transition-transform hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className={`flex flex-col justify-between p-5 ${accent.bg} ${accent.text}`}>
        <div className="flex items-start justify-between">
          <span className="font-mono text-[11px] uppercase tracking-widest opacity-70">{eyebrow}</span>
          <IconArrowUpRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
        <h3 className="mt-8 font-display text-2xl uppercase leading-[1.05] tracking-tight">{title}</h3>
      </div>

      {description && (
        <p className="px-5 pb-3 pt-4 text-sm leading-relaxed text-ink/70 line-clamp-4">{description}</p>
      )}

      <div className="flex items-center justify-between px-5 pb-5 pt-2">
        <div className="barcode w-24 text-ink/30" aria-hidden />
        {footer && <span className="font-mono text-[11px] text-ink/40">{footer}</span>}
      </div>
    </Link>
  );
}
