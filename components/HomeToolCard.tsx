import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

export interface HomeToolCardProps {
  href: string;
  title: string;
  description: string;
  icon: ReactNode;
  testId?: string;
}

/**
 * Reusable Popular Tool Card for the clean minimal LingoJam homepage.
 * White rounded surface, soft pink icon badge, maroon accent arrow, subtle hover elevation.
 */
export function HomeToolCard({
  href,
  title,
  description,
  icon,
  testId,
}: HomeToolCardProps) {
  return (
    <Link
      href={href}
      data-testid={testId}
      className="group flex min-h-[84px] items-center justify-between gap-3.5 rounded-2xl border border-[#F1DCE5] bg-white px-4 py-4 transition-all duration-150 hover:border-[#800F3A]/40 hover:shadow-[0_10px_28px_-14px_rgba(128,15,58,0.18)] sm:px-5"
    >
      <span className="flex min-w-0 items-center gap-3.5">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FCEAF1] text-[#800F3A] transition-colors group-hover:bg-[#800F3A] group-hover:text-white"
        >
          {icon}
        </span>

        <span className="min-w-0">
          <span className="block font-heading text-[15px] leading-snug font-bold text-[#24121D] transition-colors group-hover:text-[#800F3A]">
            {title}
          </span>
          <span className="mt-0.5 block text-xs leading-relaxed text-[#70616A]">
            {description}
          </span>
        </span>
      </span>

      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FCEAF1] text-[#800F3A] transition-all duration-150 group-hover:translate-x-0.5 group-hover:bg-[#800F3A] group-hover:text-white"
      >
        <ArrowRight className="h-4 w-4" />
      </span>
    </Link>
  );
}

