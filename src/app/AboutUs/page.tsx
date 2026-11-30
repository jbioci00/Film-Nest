"use client";

import Link from "next/link";
import { FaCompass, FaBookmark, FaStar, FaCode, FaUsers } from "react-icons/fa";
import { PageContainer, PageHeader } from "../components/PageHeader";

const features = [
  {
    icon: <FaCompass />,
    title: "Discover",
    text: "Browse movies and TV shows and filter them by genre, release year and rating.",
  },
  {
    icon: <FaBookmark />,
    title: "Track",
    text: "Save titles to your personal watchlist so you always know what to watch next.",
  },
  {
    icon: <FaStar />,
    title: "Review",
    text: "Rate what you have seen and read what other viewers think.",
  },
];

export default function AboutUs() {
  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        eyebrow="About"
        title="About"
        highlight="FilmNest"
        subtitle="Learn more about FilmNest and the team behind it."
      />

      {/* Sto nudimo */}
      <section className="grid gap-4 md:grid-cols-3">
        {features.map((f, i) => (
          <div
            key={f.title}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-yellow-400/40 animate-fade-up"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-yellow-400/10 text-yellow-400 ring-1 ring-yellow-400/20">
              {f.icon}
            </span>
            <h2 className="mt-4 text-lg font-semibold text-white">{f.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-400">
              {f.text}
            </p>
          </div>
        ))}
      </section>

      {/* Prica */}
      <section className="mt-14 grid gap-10 md:grid-cols-[1fr_1.6fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-yellow-400">
            Our story
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">
            Made by film lovers, for film lovers.
          </h2>
        </div>
        <div className="space-y-5 text-lg leading-relaxed text-neutral-300">
          <p>
            FilmNest is a passionate community of movie and TV show enthusiasts.
            Our mission is to help viewers discover, track, and enjoy the best
            content from around the world. Whether you’re looking for the latest
            blockbuster or a hidden gem, FilmNest has you covered.
          </p>
          <p>
            Our team is composed of dedicated developers, designers, and film
            lovers who share a common goal: to create a seamless experience for
            discovering and enjoying media. We believe that great stories
            deserve to be seen, and our platform is here to make that possible.
          </p>
          <p>
            Join our community today and start exploring! Keep track of your
            favorites, get recommendations, and never miss out on the shows and
            movies you love.
          </p>
        </div>
      </section>

      {/* Tehnologije i poziv */}
      <section className="mt-14 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="flex items-center gap-2 font-semibold text-white">
            <FaCode className="text-yellow-400" /> Built with
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "Vercel"].map(
              (t) => (
                <span
                  key={t}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm text-neutral-300"
                >
                  {t}
                </span>
              ),
            )}
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-2xl border border-yellow-400/20 bg-gradient-to-br from-yellow-400/15 to-transparent p-6">
          <div>
            <h2 className="flex items-center gap-2 font-semibold text-white">
              <FaUsers className="text-yellow-400" /> Join the community
            </h2>
            <p className="mt-2 text-sm text-neutral-300">
              Create a free account and start your watchlist today.
            </p>
          </div>
          <Link
            href="/Account"
            className="mt-5 inline-flex w-fit rounded-xl bg-yellow-400 px-5 py-2.5 font-semibold text-neutral-950 transition hover:bg-yellow-300"
          >
            Get started
          </Link>
        </div>
      </section>
    </PageContainer>
  );
}
