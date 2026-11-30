"use client";

import Image from "next/image";
import Link from "next/link";
import { FaStar, FaFilm } from "react-icons/fa";
import { formatRating, type Media } from "@/lib/media";

type CardAction = {
  label: React.ReactNode;
  onClick: () => void;
  variant?: "primary" | "danger";
};

type MediaCardProps = {
  item: Media;
  href: string;
  action?: CardAction;
  badge?: string;
};

const actionStyles = {
  primary:
    "border-yellow-400/50 text-yellow-400 hover:bg-yellow-400 hover:text-neutral-950 focus-visible:ring-yellow-400",
  danger:
    "border-red-500/40 text-red-400 hover:bg-red-500 hover:text-white focus-visible:ring-red-500",
};

// Kartica s posterom; koristi se na naslovnici, popisima i u watchlisti
export function MediaCard({ item, href, action, badge }: MediaCardProps) {
  return (
    <div className="group flex flex-col">
      <Link href={href} className="block rounded-xl focus-visible:outline-none">
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-neutral-900 shadow-lg shadow-black/40 ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:shadow-yellow-400/10 group-hover:ring-yellow-400/60 group-focus-within:ring-2 group-focus-within:ring-yellow-400">
          {item.image ? (
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="(min-width: 1280px) 16vw, (min-width: 768px) 25vw, 45vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              unoptimized
            />
          ) : (
            <div className="grid h-full place-items-center text-neutral-700">
              <FaFilm size={36} />
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

          {item.rating !== null && item.rating !== undefined && (
            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-xs font-bold text-yellow-400 backdrop-blur">
              <FaStar className="h-3 w-3" />
              {formatRating(item.rating)}
            </span>
          )}

          {badge && (
            <span className="absolute right-2 top-2 rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
              {badge}
            </span>
          )}
        </div>

        <h3 className="mt-3 line-clamp-1 font-semibold text-neutral-100 transition-colors group-hover:text-yellow-400">
          {item.title}
        </h3>
        <p className="mt-0.5 line-clamp-1 text-sm text-neutral-400">
          {[item.release_year, item.genre].filter(Boolean).join(" · ")}
        </p>
      </Link>

      {action && (
        <button
          onClick={action.onClick}
          className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 ${
            actionStyles[action.variant ?? "primary"]
          }`}
        >
          {action.label}
        </button>
      )}
    </div>
  );
}

// Siva kartica dok se podaci ucitavaju
export function MediaCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-[2/3] rounded-xl bg-white/5 ring-1 ring-white/5" />
      <div className="mt-3 h-4 w-3/4 rounded bg-white/5" />
      <div className="mt-2 h-3 w-1/2 rounded bg-white/5" />
      <div className="mt-3 h-9 rounded-lg bg-white/5" />
    </div>
  );
}
