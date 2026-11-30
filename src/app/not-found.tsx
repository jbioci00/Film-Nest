"use client";

import Link from "next/link";
import { FaFilm } from "react-icons/fa";

export default function NotFound() {
  return (
    <div className="relative isolate flex min-h-[80vh] flex-col items-center justify-center overflow-hidden px-6 pb-16 pt-28 text-center">
      <div className="absolute left-1/2 top-1/3 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-yellow-400/10 blur-3xl" />

      <span className="grid h-20 w-20 place-items-center rounded-3xl bg-yellow-400/10 text-4xl text-yellow-400 ring-1 ring-yellow-400/20 animate-flicker">
        <FaFilm />
      </span>

      <p className="mt-8 font-mono text-sm font-semibold uppercase tracking-[0.3em] text-yellow-400">
        Error 404
      </p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white md:text-6xl">
        Film not found
      </h1>
      <p className="mt-4 max-w-md text-lg text-neutral-400">
        This movie is off the program. Let&apos;s find you something new to
        watch.
      </p>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/"
          className="rounded-xl bg-yellow-400 px-6 py-3 font-semibold text-neutral-950 transition hover:bg-yellow-300"
        >
          Back to home
        </Link>
        <Link
          href="/Movies"
          className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
        >
          Explore movies
        </Link>
        <Link
          href="/TVShows"
          className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
        >
          Explore TV shows
        </Link>
      </div>
    </div>
  );
}
