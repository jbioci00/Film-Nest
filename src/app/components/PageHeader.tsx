import Link from "next/link";

type PageHeaderProps = {
  eyebrow?: string;
  title: string;
  highlight?: string;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
};

// Naslov stranice; isti izgled na svim stranicama
export function PageHeader({
  eyebrow,
  title,
  highlight,
  subtitle,
  children,
}: PageHeaderProps) {
  return (
    <header className="relative mb-10 animate-fade-up">
      <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-yellow-400/10 blur-3xl" />
      {eyebrow && (
        <p className="relative mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-yellow-400">
          {eyebrow}
        </p>
      )}
      <h1 className="relative text-4xl font-extrabold tracking-tight text-white md:text-5xl">
        {title}
        {highlight && <span className="text-yellow-400"> {highlight}</span>}
      </h1>
      {subtitle && (
        <p className="relative mt-3 max-w-2xl text-lg text-neutral-400">
          {subtitle}
        </p>
      )}
      {children && <div className="relative mt-6">{children}</div>}
    </header>
  );
}

type SectionHeaderProps = {
  title: string;
  href?: string;
  linkLabel?: string;
};

// Naslov sekcije s linkom "See all"
export function SectionHeader({
  title,
  href,
  linkLabel = "See all →",
}: SectionHeaderProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
        {title}
      </h2>
      {href && (
        <Link
          href={href}
          className="shrink-0 text-sm font-semibold text-yellow-400 transition-colors hover:text-yellow-300"
        >
          {linkLabel}
        </Link>
      )}
    </div>
  );
}

// Vanjski okvir sadrzaja: ista sirina i razmak na svim stranicama
export function PageContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`mx-auto w-full max-w-7xl px-4 pb-20 pt-28 md:px-8 ${className}`}
    >
      {children}
    </div>
  );
}
