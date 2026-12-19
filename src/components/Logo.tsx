import Link from "next/link";

export default function Logo({ dark = false, href = "/" }: { dark?: boolean; href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5" aria-label="Zezha Business Studio">
      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-brand font-display text-xl font-bold italic leading-none text-white">
        z
      </span>
      <span className={`font-display text-[22px] font-semibold leading-none tracking-tight ${dark ? "text-cream" : "text-ink"}`}>
        zezha
      </span>
      <span className={`rounded-full border border-current/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] ${dark ? "text-sun" : "text-brand"}`}>
        studio
      </span>
    </Link>
  );
}
