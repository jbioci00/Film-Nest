"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { User } from "@supabase/supabase-js";
import { toast } from "react-toastify";
import { FaPlus, FaFilm, FaTv, FaStar } from "react-icons/fa";
import { supabase } from "@/lib/supabaseClient";
import {
  addToWatchlist,
  mediaHref,
  type Media,
  type MediaKind,
} from "@/lib/media";
import { MediaCard, MediaCardSkeleton } from "./components/MediaCard";
import { SectionHeader } from "./components/PageHeader";

const SELECT = "id, title, image, genre, release_year, rating";

function shuffle<T>(items: T[]) {
  return [...items].sort(() => 0.5 - Math.random());
}

export default function Home() {
  const [movies, setMovies] = useState<Media[]>([]);
  const [tvShows, setTvShows] = useState<Media[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [userRes, moviesRes, showsRes] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from("movies").select(SELECT),
        supabase.from("tv_shows").select(SELECT),
      ]);

      if (!userRes.error && userRes.data?.user) setUser(userRes.data.user);
      if (!moviesRes.error && moviesRes.data)
        setMovies(shuffle(moviesRes.data as Media[]).slice(0, 6));
      if (!showsRes.error && showsRes.data)
        setTvShows(shuffle(showsRes.data as Media[]).slice(0, 6));
      setLoading(false);
    };
    load();
  }, []);

  const handleAdd = async (item: Media, kind: MediaKind) => {
    if (!user) {
      toast.error("Please sign in to add to your watchlist.");
      return;
    }
    const result = await addToWatchlist(user.id, kind, item.id);
    if (result === "added") toast.success(`${item.title} added to your watchlist!`);
    else if (result === "exists") toast.error(`${item.title} is already in your watchlist!`);
    else toast.error("Failed to add item to watchlist.");
  };

  const featured = movies[0] ?? tvShows[0];

  const renderGrid = (items: Media[], kind: MediaKind) => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:gap-x-6 lg:grid-cols-6">
      {loading
        ? Array.from({ length: 6 }, (_, i) => <MediaCardSkeleton key={i} />)
        : items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              href={mediaHref(kind, item.id)}
              action={{
                label: (
                  <>
                    <FaPlus className="h-3 w-3" /> Watchlist
                  </>
                ),
                onClick: () => handleAdd(item, kind),
              }}
            />
          ))}
    </div>
  );

  return (
    <div>
      {/* Hero */}
      <section className="relative isolate overflow-hidden">
        {featured?.image && (
          <Image
            src={featured.image}
            alt=""
            fill
            priority
            unoptimized
            className="-z-20 scale-110 object-cover opacity-25 blur-2xl"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-neutral-950/40 via-neutral-950/80 to-neutral-950" />
        <div className="absolute left-1/2 top-0 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-yellow-400/10 blur-3xl" />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-32 md:px-8 md:pb-24 md:pt-40 lg:grid-cols-[1.3fr_1fr]">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-neutral-300 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-yellow-400" />
              Your movie &amp; TV companion
            </p>
            <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] tracking-tight text-white md:text-7xl">
              Find your next{" "}
              <span className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-amber-500 bg-clip-text text-transparent">
                favorite story.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-neutral-300">
              Browse movies and TV shows, build your watchlist and share what
              you think with reviews.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/Movies"
                className="inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 font-semibold text-neutral-950 shadow-lg shadow-yellow-400/20 transition hover:bg-yellow-300"
              >
                <FaFilm /> Browse movies
              </Link>
              <Link
                href="/TVShows"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white backdrop-blur transition hover:bg-white/10"
              >
                <FaTv /> Browse TV shows
              </Link>
            </div>
          </div>

          {/* Istaknuti naslov */}
          {featured && (
            <Link
              href={mediaHref(movies[0] ? "movie" : "tv_show", featured.id)}
              className="group relative mx-auto hidden w-64 animate-fade-up lg:block"
              style={{ animationDelay: "150ms" }}
            >
              <div className="absolute -inset-6 rounded-[2rem] bg-yellow-400/15 blur-2xl transition-opacity group-hover:opacity-80" />
              <div className="relative aspect-[2/3] rotate-3 overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/15 transition duration-500 group-hover:rotate-0 group-hover:scale-[1.02]">
                {featured.image && (
                  <Image
                    src={featured.image}
                    alt={featured.title}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-4 pt-16">
                  <p className="text-xs font-semibold uppercase tracking-widest text-yellow-400">
                    Featured
                  </p>
                  <p className="mt-1 text-lg font-bold text-white">
                    {featured.title}
                  </p>
                  {featured.rating !== null && featured.rating !== undefined && (
                    <p className="mt-1 inline-flex items-center gap-1 text-sm text-neutral-300">
                      <FaStar className="text-yellow-400" />
                      {Number(featured.rating).toFixed(1)}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 pb-20 md:px-8">
        <section>
          <SectionHeader title="Recommended Movies" href="/Movies" />
          {renderGrid(movies, "movie")}
        </section>

        <section>
          <SectionHeader title="Trending TV Shows" href="/TVShows" />
          {renderGrid(tvShows, "tv_show")}
        </section>

        {/* Poziv na akciju */}
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-yellow-400/15 via-neutral-900 to-neutral-950 px-6 py-12 md:px-12">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-yellow-400/20 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-bold text-white md:text-3xl">
                Never lose track of what to watch.
              </h2>
              <p className="mt-2 max-w-xl text-neutral-300">
                Save titles to your watchlist and keep your reviews in one
                place.
              </p>
            </div>
            <Link
              href={user ? "/Account/dashboard" : "/Account"}
              className="shrink-0 rounded-xl bg-white px-6 py-3 font-semibold text-neutral-950 transition hover:bg-yellow-300"
            >
              {user ? "Open your watchlist" : "Create a free account"}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
