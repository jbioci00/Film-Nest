"use client";

import { useEffect, useState } from "react";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";
import { User } from "@supabase/supabase-js";
import { toast } from "react-toastify";
import { FaPlus, FaSlidersH, FaTimes, FaSearch } from "react-icons/fa";
import { supabase } from "@/lib/supabaseClient";
import {
  MEDIA_CONFIG,
  addToWatchlist,
  mediaHref,
  type Media,
  type MediaKind,
} from "@/lib/media";
import { MediaCard, MediaCardSkeleton } from "./MediaCard";
import { PageContainer, PageHeader } from "./PageHeader";

const SORT_OPTIONS = [
  { label: "Top rated", value: "ratingDesc" },
  { label: "Lowest rated", value: "ratingAsc" },
  { label: "A-Z", value: "nameAsc" },
  { label: "Z-A", value: "nameDesc" },
];

const sliderStyles = {
  track: { backgroundColor: "#facc15", height: 6 },
  rail: { backgroundColor: "#262626", height: 6 },
  handle: {
    borderColor: "#facc15",
    backgroundColor: "#0a0a0a",
    borderWidth: 3,
    width: 18,
    height: 18,
    marginTop: -6,
  },
};

// Popis filmova ili serija s filtrima i sortiranjem
export function MediaBrowser({ kind }: { kind: MediaKind }) {
  const config = MEDIA_CONFIG[kind];

  const [items, setItems] = useState<Media[]>([]);
  const [filtered, setFiltered] = useState<Media[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("ratingDesc");

  const [minYear, setMinYear] = useState(2000);
  const [maxYear, setMaxYear] = useState(new Date().getFullYear());
  const [genres, setGenres] = useState<string[]>([]);

  const [filterOptions, setFilterOptions] = useState({
    releaseYear: [2000, new Date().getFullYear()],
    rating: [0, 10],
    genres: [] as string[],
  });

  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Dohvat korisnika i podataka
  useEffect(() => {
    const fetchUser = async () => {
      const { data } = await supabase.auth.getUser();
      if (data?.user) setUser(data.user);
    };

    const fetchItems = async () => {
      const { data } = await supabase
        .from(config.table)
        .select("id, title, image, genre, release_year, rating");
      const rows = (data ?? []) as Media[];
      setItems(rows);
      setFiltered(rows);
      if (rows.length > 0) {
        const years = rows.map((m) => m.release_year);
        const lo = Math.min(...years);
        const hi = Math.max(...years);
        setMinYear(lo);
        setMaxYear(hi);
        setFilterOptions({ releaseYear: [lo, hi], rating: [0, 10], genres: [] });
        setGenres(Array.from(new Set(rows.map((m) => m.genre))).filter(Boolean));
      }
      setLoading(false);
    };

    fetchUser();
    fetchItems();
  }, [config.table]);

  // Filtriranje i sortiranje
  useEffect(() => {
    let updated = [...items];

    if (filterOptions.genres.length > 0) {
      updated = updated.filter((m) => filterOptions.genres.includes(m.genre));
    }
    updated = updated.filter(
      (m) =>
        m.release_year >= filterOptions.releaseYear[0] &&
        m.release_year <= filterOptions.releaseYear[1],
    );
    updated = updated.filter(
      (m) =>
        (m.rating || 0) >= filterOptions.rating[0] &&
        (m.rating || 0) <= filterOptions.rating[1],
    );

    if (sortBy === "ratingDesc")
      updated.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sortBy === "ratingAsc")
      updated.sort((a, b) => (a.rating || 0) - (b.rating || 0));
    if (sortBy === "nameAsc")
      updated.sort((a, b) => a.title.localeCompare(b.title));
    if (sortBy === "nameDesc")
      updated.sort((a, b) => b.title.localeCompare(a.title));

    setFiltered(updated);
  }, [items, sortBy, filterOptions]);

  // Zatvori panel s filtrima tipkom Esc
  useEffect(() => {
    if (!isFilterOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFilterOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFilterOpen]);

  const handleAdd = async (item: Media) => {
    if (!user) {
      toast.error("Please sign in to add to your watchlist.");
      return;
    }
    const result = await addToWatchlist(user.id, kind, item.id);
    if (result === "added") toast.success(`${item.title} added to your watchlist!`);
    else if (result === "exists") toast.error(`${item.title} is already in your watchlist!`);
    else toast.error("Failed to add item to watchlist.");
  };

  const clearFilters = () => {
    setFilterOptions({
      releaseYear: [minYear, maxYear],
      rating: [0, 10],
      genres: [],
    });
    setSortBy("ratingDesc");
  };

  const yearActive =
    filterOptions.releaseYear[0] > minYear ||
    filterOptions.releaseYear[1] < maxYear;
  const ratingActive =
    filterOptions.rating[0] > 0 || filterOptions.rating[1] < 10;
  const activeCount =
    filterOptions.genres.length + (yearActive ? 1 : 0) + (ratingActive ? 1 : 0);
  const hasActiveFilters = activeCount > 0;

  const toggleGenre = (genre: string) => {
    setFilterOptions((prev) => ({
      ...prev,
      genres: prev.genres.includes(genre)
        ? prev.genres.filter((g) => g !== genre)
        : [...prev.genres, genre],
    }));
  };

  const chip =
    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium transition-colors";

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Browse"
        title={config.plural}
        subtitle={
          loading
            ? "Loading titles..."
            : `${filtered.length} of ${items.length} titles`
        }
      />

      {/* Alatna traka: sortiranje i filtri */}
      <div className="sticky top-16 z-30 -mx-4 mb-6 flex flex-wrap items-center gap-3 border-b border-white/5 bg-neutral-950/80 px-4 py-3 backdrop-blur-xl md:-mx-8 md:px-8">
        <div
          className="hidden rounded-xl border border-white/10 bg-white/5 p-1 sm:inline-flex"
          role="tablist"
          aria-label="Sort"
        >
          {SORT_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => setSortBy(option.value)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                sortBy === option.value
                  ? "bg-yellow-400 text-neutral-950 shadow"
                  : "text-neutral-300 hover:text-white"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-xl border border-white/10 bg-neutral-900 px-4 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-yellow-400 sm:hidden"
          aria-label="Sort"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          onClick={() => setIsFilterOpen(true)}
          className="ml-auto inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-yellow-400/50 hover:text-yellow-400"
        >
          <FaSlidersH />
          Filters
          {activeCount > 0 && (
            <span className="grid h-5 min-w-5 place-items-center rounded-full bg-yellow-400 px-1.5 text-xs font-bold text-neutral-950">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Aktivni filtri */}
      {hasActiveFilters && (
        <div className="mb-8 flex flex-wrap items-center gap-2 animate-fade-in">
          {filterOptions.genres.map((g) => (
            <button
              key={g}
              onClick={() => toggleGenre(g)}
              className={`${chip} border-yellow-400/40 bg-yellow-400/10 text-yellow-300 hover:bg-yellow-400/20`}
            >
              {g} <FaTimes className="h-2.5 w-2.5" />
            </button>
          ))}
          {yearActive && (
            <button
              onClick={() =>
                setFilterOptions({
                  ...filterOptions,
                  releaseYear: [minYear, maxYear],
                })
              }
              className={`${chip} border-sky-400/40 bg-sky-400/10 text-sky-300 hover:bg-sky-400/20`}
            >
              {filterOptions.releaseYear[0]} – {filterOptions.releaseYear[1]}
              <FaTimes className="h-2.5 w-2.5" />
            </button>
          )}
          {ratingActive && (
            <button
              onClick={() =>
                setFilterOptions({ ...filterOptions, rating: [0, 10] })
              }
              className={`${chip} border-emerald-400/40 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20`}
            >
              ★ {filterOptions.rating[0].toFixed(1)} –{" "}
              {filterOptions.rating[1].toFixed(1)}
              <FaTimes className="h-2.5 w-2.5" />
            </button>
          )}
          <button
            onClick={clearFilters}
            className="ml-1 text-sm font-medium text-neutral-400 underline-offset-4 hover:text-white hover:underline"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Mreza */}
      {loading ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 12 }, (_, i) => (
            <MediaCardSkeleton key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/10 px-6 py-20 text-center">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-xl text-neutral-400">
            <FaSearch />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-white">
            No titles match your filters
          </h2>
          <p className="mt-2 max-w-sm text-neutral-400">
            Try a different genre, year or rating range.
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="mt-6 rounded-xl bg-yellow-400 px-5 py-2.5 font-semibold text-neutral-950 transition hover:bg-yellow-300"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6 lg:grid-cols-5 xl:grid-cols-6">
          {filtered.map((item) => (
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
                onClick: () => handleAdd(item),
              }}
            />
          ))}
        </div>
      )}

      {/* Bocni panel s filtrima */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setIsFilterOpen(false)}
          />
          <aside
            className="relative flex h-full w-full max-w-md flex-col border-l border-white/10 bg-neutral-950 shadow-2xl animate-slide-in-right"
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <h3 className="text-lg font-bold text-white">Filters</h3>
              <button
                className="grid h-9 w-9 place-items-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
                onClick={() => setIsFilterOpen(false)}
                aria-label="Close filters"
              >
                <FaTimes />
              </button>
            </div>

            <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
              {/* Zanrovi */}
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                  Genres
                </p>
                <div className="flex flex-wrap gap-2">
                  {genres.map((g) => {
                    const on = filterOptions.genres.includes(g);
                    return (
                      <button
                        key={g}
                        onClick={() => toggleGenre(g)}
                        className={`${chip} ${
                          on
                            ? "border-yellow-400 bg-yellow-400 text-neutral-950"
                            : "border-white/10 bg-white/5 text-neutral-300 hover:border-white/30 hover:text-white"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Godina */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                    Release year
                  </p>
                  <p className="text-sm font-medium text-white">
                    {filterOptions.releaseYear[0]} –{" "}
                    {filterOptions.releaseYear[1]}
                  </p>
                </div>
                <div className="px-2">
                  <Slider
                    range
                    min={minYear}
                    max={maxYear}
                    value={filterOptions.releaseYear}
                    onChange={(value) =>
                      setFilterOptions({
                        ...filterOptions,
                        releaseYear: value as [number, number],
                      })
                    }
                    styles={sliderStyles}
                  />
                </div>
              </div>

              {/* Ocjena */}
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
                    Rating
                  </p>
                  <p className="text-sm font-medium text-white">
                    ★ {filterOptions.rating[0].toFixed(1)} –{" "}
                    {filterOptions.rating[1].toFixed(1)}
                  </p>
                </div>
                <div className="px-2">
                  <Slider
                    range
                    min={0}
                    max={10}
                    step={0.1}
                    value={filterOptions.rating}
                    onChange={(value) =>
                      setFilterOptions({
                        ...filterOptions,
                        rating: value as [number, number],
                      })
                    }
                    styles={sliderStyles}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 border-t border-white/10 px-6 py-5">
              <button
                onClick={clearFilters}
                className="flex-1 rounded-xl border border-white/10 py-3 font-semibold text-neutral-300 transition-colors hover:bg-white/5"
              >
                Reset
              </button>
              <button
                onClick={() => setIsFilterOpen(false)}
                className="flex-[2] rounded-xl bg-yellow-400 py-3 font-semibold text-neutral-950 transition hover:bg-yellow-300"
              >
                Show {filtered.length} results
              </button>
            </div>
          </aside>
        </div>
      )}
    </PageContainer>
  );
}
