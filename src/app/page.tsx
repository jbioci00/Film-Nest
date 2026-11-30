"use client";

import { useState, useEffect } from "react";
import { Footer } from "./components/footer";
import { supabase } from "@/lib/supabaseClient";
import Image from "next/image";
import { User } from "@supabase/supabase-js";
import Link from "next/link";
import { toast } from "react-toastify";

type Media = {
  id: number;
  title: string;
  image: string;
  genre: string;
  release_year: number;
  rating: number;
};

type MediaType = "movie" | "tv_show";

function MediaCard({
  item,
  type,
  onAdd,
}: {
  item: Media;
  type: MediaType;
  onAdd: (item: Media, type: MediaType) => void;
}) {
  return (
    <div className="group">
      <Link
        href={type === "movie" ? `/Movies/${item.id}` : `/TVShows/${item.id}`}
        className="block"
      >
        <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-neutral-800 shadow-lg ring-1 ring-white/10 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:ring-yellow-400/60">
          <Image
            src={item.image}
            alt={item.title}
            fill
            sizes="(min-width: 1280px) 16vw, (min-width: 640px) 30vw, 45vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            unoptimized
          />
          <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-sm font-bold text-yellow-400 backdrop-blur">
            <span>★</span>
            {item.rating}
          </div>
        </div>
        <h3 className="mt-3 truncate font-semibold text-white transition-colors group-hover:text-yellow-400">
          {item.title}
        </h3>
        <p className="text-sm text-neutral-400">
          {item.release_year} · {item.genre}
        </p>
      </Link>

      <button
        onClick={() => onAdd(item, type)}
        className="mt-3 w-full rounded-lg border border-yellow-400/60 py-2 text-sm font-semibold text-yellow-400 transition hover:bg-yellow-400 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400"
      >
        + Watchlist
      </button>
    </div>
  );
}

export default function Home() {
  const [movies, setMovies] = useState<Media[]>([]);
  const [tvShows, setTvShows] = useState<Media[]>([]);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data?.user) setUser(data.user);
    };
    fetchUser();
  }, []);

  const fetchMovies = async () => {
    const { data, error } = await supabase
      .from("movies")
      .select("id, title, image, genre, release_year, rating");
    if (!error && data) {
      const shuffled = data.sort(() => 0.5 - Math.random());
      setMovies(shuffled.slice(0, 6));
    }
  };

  const fetchTvShows = async () => {
    const { data, error } = await supabase
      .from("tv_shows")
      .select("id, title, image, genre, release_year, rating");
    if (!error && data) {
      const shuffled = data.sort(() => 0.5 - Math.random());
      setTvShows(shuffled.slice(0, 6));
    }
  };

  const addToWatchlist = async (item: Media, type: MediaType) => {
    if (!user) {
      toast.error("Please sign in to add to your watchlist.");
      return;
    }
    const { data: existingItems, error: checkError } = await supabase
      .from("watchlist")
      .select("id")
      .eq("user_id", user.id)
      .eq(type === "movie" ? "movie_id" : "tv_show_id", item.id);

    if (checkError || (existingItems && existingItems.length > 0)) {
      toast.error(`${item.title} is already in your watchlist!`);
      return;
    }

    const { error } = await supabase.from("watchlist").insert([
      {
        user_id: user.id,
        movie_id: type === "movie" ? item.id : null,
        tv_show_id: type === "tv_show" ? item.id : null,
      },
    ]);

    if (error) toast.error("Failed to add item to watchlist.");
    else toast.success(`${item.title} added to your watchlist!`);
  };

  useEffect(() => {
    fetchMovies();
    fetchTvShows();
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-28 md:px-8">
        {/* Hero */}
        <div className="relative mb-14 overflow-hidden rounded-3xl bg-gradient-to-br from-yellow-400/20 via-neutral-900 to-neutral-950 px-6 py-14 ring-1 ring-white/10 md:px-12 md:py-20">
          <h1 className="text-4xl font-extrabold tracking-tight md:text-6xl">
            <span className="text-yellow-400">Film</span>Nest
          </h1>
          <p className="mt-4 max-w-xl text-lg text-neutral-300 md:text-xl">
            Discover your next favorite movie or TV show.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/Movies"
              className="rounded-xl bg-yellow-400 px-6 py-3 font-bold text-black transition hover:bg-yellow-300"
            >
              Browse movies
            </Link>
            <Link
              href="/TVShows"
              className="rounded-xl border border-white/20 px-6 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Browse TV shows
            </Link>
          </div>
        </div>

        {/* Filmovi */}
        <section className="mb-14">
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold md:text-3xl">
              Recommended Movies
            </h2>
            <Link
              href="/Movies"
              className="text-sm font-semibold text-yellow-400 hover:underline"
            >
              See all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 xl:grid-cols-6">
            {movies.map((movie) => (
              <MediaCard
                key={movie.id}
                item={movie}
                type="movie"
                onAdd={addToWatchlist}
              />
            ))}
          </div>
        </section>

        {/* Serije */}
        <section>
          <div className="mb-6 flex items-end justify-between">
            <h2 className="text-2xl font-bold md:text-3xl">
              Trending TV Shows
            </h2>
            <Link
              href="/TVShows"
              className="text-sm font-semibold text-yellow-400 hover:underline"
            >
              See all →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 xl:grid-cols-6">
            {tvShows.map((tvShow) => (
              <MediaCard
                key={tvShow.id}
                item={tvShow}
                type="tv_show"
                onAdd={addToWatchlist}
              />
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}