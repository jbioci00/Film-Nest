"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User } from "@supabase/supabase-js";
import {
  FaBookmark,
  FaStar,
  FaFilm,
  FaTv,
  FaKey,
  FaTrash,
  FaTimes,
  FaUser,
  FaRegCommentDots,
} from "react-icons/fa";
import { supabase } from "@/lib/supabaseClient";
import { mediaHref, type Media } from "@/lib/media";
import { MediaCard, MediaCardSkeleton } from "@/app/components/MediaCard";

type WatchlistItem = {
  id: number;
  movie_id: number | null;
  tv_show_id: number | null;
  movie: Media | null;
  tv_show: Media | null;
};

type ReviewItem = {
  id: number;
  user_id: string;
  movie_id: number | null;
  tv_show_id: number | null;
  rating: number;
  review_text: string;
  created_at: string;
  movies: Media | null;
  tv_shows: Media | null;
  media_type?: "movie" | "tv_show";
};

type Tab = "account" | "watchlist" | "reviews";

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("watchlist");
  const [showModal, setShowModal] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  // Promjena lozinke
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setMessage(null);
    setLoading(true);

    if (!oldPassword || !newPassword || !confirmPassword) {
      setMessage("All fields are required.");
      setLoading(false);
      return;
    }
    if (newPassword !== confirmPassword) {
      setMessage("New passwords do not match.");
      setLoading(false);
      return;
    }
    if (newPassword.length < 6) {
      setMessage("New password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      // Provjera stare lozinke
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email!,
        password: oldPassword,
      });
      if (signInError) {
        setMessage("Incorrect old password.");
        setLoading(false);
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (updateError) throw updateError;

      setMessage("Password updated successfully!");
      closePasswordModal();
    } catch (error) {
      setMessage("Error updating password: " + (error as Error).message);
    }
    setLoading(false);
  };

  const closePasswordModal = () => {
    setShowModal(false);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) {
        router.push("/Account");
      } else {
        setUser(data.user);
      }
      setLoading(false);
    };
    fetchUser();
  }, [router]);

  const fetchWatchlist = async () => {
    if (!user) return;
    const { data, error } = (await supabase
      .from("watchlist")
      .select(
        `
        id,
        movie_id,
        tv_show_id,
        movie:movies(id, title, image, genre, release_year, rating),
        tv_show:tv_shows(id, title, image, genre, release_year, rating)
      `,
      )
      .eq("user_id", user.id)
      .order("id", { ascending: false })) as {
      data: WatchlistItem[] | null;
      error: Error | null;
    };

    if (error) console.error(error);
    else if (data) setWatchlist(data);
  };

  const fetchReviews = async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("reviews")
      .select(`*, movies(*), tv_shows(*)`)
      .eq("user_id", user.id)
      .order("id", { ascending: false });
    if (error) console.error(error);
    else if (data) {
      const formattedData = data.map((review) => ({
        ...review,
        media_type: review.movie_id ? "movie" : "tv_show",
      }));
      setReviews(formattedData as ReviewItem[]);
    }
  };

  const removeFromWatchlist = async (id: number) => {
    setLoading(true);
    const { error } = await supabase.from("watchlist").delete().eq("id", id);
    if (error) console.error(error);
    else await fetchWatchlist();
    setLoading(false);
  };

  const deleteAccount = async () => {
    if (!user) return;
    if (
      !confirm(
        "Delete your account? Your watchlist and reviews will be removed. This cannot be undone.",
      )
    )
      return;
    const { error } = await supabase.rpc("delete_my_account");
    if (error) {
      setMessage("Failed to delete account: " + error.message);
      return;
    }
    await supabase.auth.signOut();
    router.push("/Account");
  };

  useEffect(() => {
    if (user) {
      Promise.all([fetchWatchlist(), fetchReviews()]).then(() =>
        setDataLoaded(true),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const watchlistMovies = watchlist.filter((item) => item.movie_id);
  const watchlistTVShows = watchlist.filter((item) => item.tv_show_id);
  const username = user?.email?.split("@")[0] ?? "";
  const isSuccess = message ? /success/i.test(message) : false;

  const stats = [
    { label: "In watchlist", value: watchlist.length, icon: <FaBookmark /> },
    { label: "Movies", value: watchlistMovies.length, icon: <FaFilm /> },
    { label: "TV shows", value: watchlistTVShows.length, icon: <FaTv /> },
    { label: "Reviews", value: reviews.length, icon: <FaStar /> },
  ];

  const tabs: { id: Tab; label: string }[] = [
    { id: "watchlist", label: "Watchlist" },
    { id: "reviews", label: "My reviews" },
    { id: "account", label: "Account" },
  ];

  const pwInput =
    "mt-1.5 w-full rounded-xl border border-white/10 bg-neutral-950 p-3 text-white transition focus:border-yellow-400/60 focus:outline-none focus:ring-2 focus:ring-yellow-400/30";

  if (!user)
    return (
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 md:px-8">
        <div className="h-40 animate-pulse rounded-3xl bg-white/5" />
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pb-20 pt-28 md:px-8">
      {/* Zaglavlje */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-yellow-400/15 via-neutral-900 to-neutral-950 p-6 md:p-8 animate-fade-up">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-yellow-400/15 blur-3xl" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-yellow-300 to-amber-500 text-2xl font-extrabold uppercase text-neutral-950 shadow-lg shadow-yellow-400/20">
              {username.charAt(0)}
            </span>
            <div>
              <p className="text-sm text-neutral-400">Welcome back,</p>
              <h1 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
                {username}
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-white/10 bg-black/20 px-5 py-4 backdrop-blur"
              >
                <div className="flex items-center gap-2 text-xs text-neutral-400">
                  <span className="text-yellow-400">{s.icon}</span>
                  {s.label}
                </div>
                <p className="mt-1 text-2xl font-bold text-white">{s.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Poruka */}
      {message && !showModal && (
        <div
          className={`flex items-center justify-between gap-4 rounded-xl border p-4 text-sm font-medium animate-fade-in ${
            isSuccess
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/30 bg-red-500/10 text-red-300"
          }`}
        >
          {message}
          <button
            onClick={() => setMessage(null)}
            className="shrink-0 opacity-70 hover:opacity-100"
            aria-label="Dismiss"
          >
            <FaTimes />
          </button>
        </div>
      )}

      {/* Kartice */}
      <div className="inline-flex rounded-xl border border-white/10 bg-white/5 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-5 py-2 text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? "bg-yellow-400 text-neutral-950 shadow"
                : "text-neutral-300 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Watchlist */}
      {activeTab === "watchlist" &&
        (!dataLoaded ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 6 }, (_, i) => (
              <MediaCardSkeleton key={i} />
            ))}
          </div>
        ) : watchlist.length === 0 ? (
          <EmptyState
            icon={<FaBookmark />}
            title="Your watchlist is empty"
            text="Add movies and TV shows to keep track of what to watch next."
            action={{ label: "Browse movies", href: "/Movies" }}
          />
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6 lg:grid-cols-6 animate-fade-in">
            {watchlistMovies.concat(watchlistTVShows).map((item) => {
              const media = item.movie || item.tv_show;
              if (!media) return null;
              const href = item.movie
                ? mediaHref("movie", item.movie_id!)
                : mediaHref("tv_show", item.tv_show_id!);
              return (
                <MediaCard
                  key={item.id}
                  item={media}
                  href={href}
                  badge={item.movie ? "Movie" : "TV"}
                  action={{
                    label: (
                      <>
                        <FaTrash className="h-3 w-3" /> Remove
                      </>
                    ),
                    onClick: () => removeFromWatchlist(item.id),
                    variant: "danger",
                  }}
                />
              );
            })}
          </div>
        ))}

      {/* Recenzije */}
      {activeTab === "reviews" &&
        (!dataLoaded ? (
          <div className="h-40 animate-pulse rounded-2xl bg-white/5" />
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={<FaRegCommentDots />}
            title="No reviews yet"
            text="Open any movie or TV show and share what you think."
            action={{ label: "Find something to review", href: "/Movies" }}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 animate-fade-in">
            {reviews.map((review) => {
              const isMovie = Boolean(review.movie_id);
              const title = isMovie
                ? review.movies?.title
                : review.tv_shows?.title;
              const href = isMovie
                ? mediaHref("movie", review.movie_id!)
                : mediaHref("tv_show", review.tv_show_id!);
              return (
                <Link
                  key={review.id}
                  href={href}
                  className="group flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-yellow-400/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-neutral-500">
                        {isMovie ? "Movie" : "TV Show"}
                      </span>
                      <h3 className="truncate font-semibold text-white transition-colors group-hover:text-yellow-400">
                        {title}
                      </h3>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-yellow-400/15 px-2.5 py-1 text-sm font-semibold text-yellow-300">
                      <FaStar className="h-3 w-3" /> {review.rating}/5
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-neutral-300">
                    {review.review_text}
                  </p>
                  <p className="mt-auto pt-4 text-xs text-neutral-500">
                    {new Date(review.created_at).toLocaleDateString("hr-HR")}
                  </p>
                </Link>
              );
            })}
          </div>
        ))}

      {/* Racun */}
      {activeTab === "account" && (
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] animate-fade-in">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <h2 className="flex items-center gap-2 font-semibold text-white">
              <FaUser className="text-yellow-400" /> Profile
            </h2>
            <dl className="mt-5 divide-y divide-white/5 text-sm">
              {[
                { label: "Username", value: username },
                { label: "Email", value: user.email },
                {
                  label: "Member since",
                  value: user.created_at
                    ? new Date(user.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "Unknown",
                },
              ].map((row) => (
                <div key={row.label} className="flex justify-between gap-4 py-3">
                  <dt className="text-neutral-400">{row.label}</dt>
                  <dd className="truncate font-medium text-white">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h2 className="flex items-center gap-2 font-semibold text-white">
                <FaKey className="text-yellow-400" /> Password
              </h2>
              <p className="mt-2 text-sm text-neutral-400">
                Change the password you use to log in.
              </p>
              <button
                onClick={() => {
                  setMessage(null);
                  setShowModal(true);
                }}
                disabled={loading}
                className="mt-4 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-yellow-300 disabled:opacity-50"
              >
                Change password
              </button>
            </div>

            <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.04] p-6">
              <h2 className="flex items-center gap-2 font-semibold text-red-300">
                <FaTrash /> Danger zone
              </h2>
              <p className="mt-2 text-sm text-neutral-400">
                Permanently delete your account and all your data.
              </p>
              <button
                onClick={deleteAccount}
                disabled={loading}
                className="mt-4 rounded-xl border border-red-500/40 px-4 py-2.5 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500 hover:text-white disabled:opacity-50"
              >
                Delete my account
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prozor za promjenu lozinke */}
      {showModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in"
            onClick={closePasswordModal}
          />
          <div
            className="relative w-full max-w-md rounded-2xl border border-white/10 bg-neutral-900 p-6 shadow-2xl animate-fade-up"
            role="dialog"
            aria-modal="true"
            aria-label="Change password"
          >
            <button
              onClick={closePasswordModal}
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <FaTimes />
            </button>
            <h2 className="text-xl font-bold text-white">Change password</h2>

            {message && !isSuccess && (
              <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {message}
              </p>
            )}

            <form onSubmit={handleChangePassword} className="mt-5 space-y-4">
              <div>
                <label className="text-sm font-medium text-neutral-300">
                  Old password
                </label>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className={pwInput}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-300">
                  New password
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={pwInput}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-medium text-neutral-300">
                  Confirm new password
                </label>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={pwInput}
                  required
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    closePasswordModal();
                    setMessage(null);
                  }}
                  className="rounded-xl px-5 py-2.5 font-semibold text-neutral-300 transition-colors hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-yellow-400 px-5 py-2.5 font-semibold text-neutral-950 transition hover:bg-yellow-300 disabled:opacity-50"
                >
                  {loading ? "Updating..." : "Update password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({
  icon,
  title,
  text,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/10 px-6 py-16 text-center animate-fade-in">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-xl text-neutral-400">
        {icon}
      </div>
      <h2 className="mt-5 text-xl font-semibold text-white">{title}</h2>
      <p className="mt-2 max-w-sm text-neutral-400">{text}</p>
      {action && (
        <Link
          href={action.href}
          className="mt-6 rounded-xl bg-yellow-400 px-5 py-2.5 font-semibold text-neutral-950 transition hover:bg-yellow-300"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
