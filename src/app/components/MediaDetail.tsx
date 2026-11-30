"use client";

import { useState, useEffect, FormEvent } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { User } from "@supabase/supabase-js";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaStar,
  FaRegStar,
  FaPlus,
  FaPen,
  FaTrash,
  FaTimes,
  FaFilm,
  FaRegCommentDots,
} from "react-icons/fa";
import { supabase } from "@/lib/supabaseClient";
import { MEDIA_CONFIG, addToWatchlist, type MediaKind } from "@/lib/media";

type MediaDetails = {
  id: number;
  title: string;
  image: string | null;
  genre: string | null;
  release_year: number | null;
  description: string | null;
  rating: number | null;
};

type Review = {
  id: number;
  user_id: string;
  movie_id: number | null;
  tv_show_id?: number | null;
  rating: number;
  review_text: string;
  created_at: string;
  email?: string | null;
};

function getDisplayName(email?: string) {
  return email?.split("@")[0] || "Unknown";
}

function Stars({ value, size = "h-4 w-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-yellow-400">
      {[1, 2, 3, 4, 5].map((s) =>
        value >= s ? (
          <FaStar key={s} className={size} />
        ) : (
          <FaRegStar key={s} className={`${size} text-neutral-600`} />
        ),
      )}
    </span>
  );
}

// Stranica jednog filma ili serije, s recenzijama
export function MediaDetail({
  kind,
  params,
}: {
  kind: MediaKind;
  params: Promise<{ id: string }>;
}) {
  const config = MEDIA_CONFIG[kind];

  const [media, setMedia] = useState<MediaDetails | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [newReview, setNewReview] = useState<{ rating: number; text: string }>({
    rating: 0,
    text: "",
  });
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editReviewId, setEditReviewId] = useState<number | null>(null);

  const getMediaById = async (id: string): Promise<MediaDetails | null> => {
    const { data, error } = await supabase
      .from(config.table)
      .select("id, title, image, genre, release_year, description, rating")
      .eq("id", id)
      .single();
    if (error || !data) return null;
    return data as MediaDetails;
  };

  const getReviews = async (id: string): Promise<Review[]> => {
    const { data, error } = await supabase
      .from("reviews_with_user")
      .select("*")
      .eq(config.idField, id)
      .order("created_at", { ascending: false });
    if (error) return [];
    return (data as Review[]) || [];
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const { id } = await params;
        const mediaData = await getMediaById(id);
        if (!mediaData) notFound();
        setMedia(mediaData);
        const reviewsData = await getReviews(id);
        setReviews(reviewsData);
        const { data: userData } = await supabase.auth.getUser();
        if (userData?.user) setUser(userData.user);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  // Zatvori prozor za recenziju tipkom Esc
  useEffect(() => {
    if (!isModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isModalOpen]);

  const openNewReview = () => {
    setEditReviewId(null);
    setNewReview({ rating: 0, text: "" });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditReviewId(null);
    setNewReview({ rating: 0, text: "" });
  };

  const handleAddToWatchlist = async () => {
    if (!user || !media) return toast.error("Sign in to add to watchlist.");
    const result = await addToWatchlist(user.id, kind, media.id);
    if (result === "added") toast.success("Added to watchlist!");
    else if (result === "exists") toast.error("Already in watchlist.");
    else toast.error("Failed to add to watchlist.");
  };

  const handleReviewSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !media) return;
    if (!newReview.rating || !newReview.text.trim()) {
      toast.error("Please choose a rating and write a few words.");
      return;
    }

    let error;
    if (editReviewId) {
      ({ error } = await supabase
        .from("reviews")
        .update({ rating: newReview.rating, review_text: newReview.text })
        .eq("id", editReviewId));
    } else {
      ({ error } = await supabase.from("reviews").insert([
        {
          user_id: user.id,
          movie_id: kind === "movie" ? media.id : null,
          tv_show_id: kind === "tv_show" ? media.id : null,
          rating: newReview.rating,
          review_text: newReview.text,
        },
      ]));
    }
    if (error) return toast.error("Failed to submit review.");
    toast.success(editReviewId ? "Review updated!" : "Review submitted!");

    const reviewsData = await getReviews(media.id.toString());
    setReviews(reviewsData);
    closeModal();
  };

  const handleEdit = (review: Review) => {
    setEditReviewId(review.id);
    setNewReview({ rating: review.rating, text: review.review_text });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this review?")) return;
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (error) return toast.error("Failed to delete review.");
    setReviews((prev) => prev.filter((r) => r.id !== id));
    toast.success("Review deleted.");
  };

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        ).toFixed(1)
      : null;

  if (loading)
    return (
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 md:px-8">
        <div className="h-4 w-32 animate-pulse rounded bg-white/5" />
        <div className="mt-8 grid animate-pulse gap-10 md:grid-cols-[280px_1fr]">
          <div className="aspect-[2/3] rounded-2xl bg-white/5" />
          <div className="space-y-4">
            <div className="h-10 w-2/3 rounded bg-white/5" />
            <div className="h-5 w-1/3 rounded bg-white/5" />
            <div className="h-24 rounded bg-white/5" />
          </div>
        </div>
      </div>
    );

  if (!media) notFound();

  return (
    <div className="relative isolate">
      {/* Zamucena pozadina od postera */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[560px] overflow-hidden">
        {media.image && (
          <Image
            src={media.image}
            alt=""
            fill
            unoptimized
            priority
            className="scale-110 object-cover opacity-30 blur-2xl"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950/30 via-neutral-950/80 to-neutral-950" />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-20 pt-24 md:px-8">
        <Link
          href={config.basePath}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-4 py-2 text-sm font-medium text-neutral-200 backdrop-blur transition-colors hover:border-yellow-400/50 hover:text-yellow-400"
        >
          <FaArrowLeft className="h-3 w-3" /> Back to {config.plural}
        </Link>

        <div className="mt-8 grid gap-10 md:grid-cols-[280px_1fr] lg:gap-14 animate-fade-up">
          {/* Poster */}
          <div className="mx-auto w-full max-w-[280px]">
            <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-neutral-900 shadow-2xl shadow-black/60 ring-1 ring-white/15">
              {media.image ? (
                <Image
                  src={media.image}
                  alt={media.title}
                  fill
                  unoptimized
                  className="object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center text-neutral-700">
                  <FaFilm size={48} />
                </div>
              )}
            </div>
            <button
              onClick={handleAddToWatchlist}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 py-3 font-semibold text-neutral-950 shadow-lg shadow-yellow-400/20 transition hover:bg-yellow-300"
            >
              <FaPlus className="h-3 w-3" /> Add to Watchlist
            </button>
          </div>

          {/* Podaci */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-yellow-400">
              {config.label}
            </p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white md:text-5xl">
              {media.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              {media.rating !== null && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-400/15 px-3 py-1 font-semibold text-yellow-300 ring-1 ring-yellow-400/30">
                  <FaStar className="h-3.5 w-3.5" />
                  {media.rating}
                </span>
              )}
              <span className="rounded-full bg-white/5 px-3 py-1 text-neutral-300 ring-1 ring-white/10">
                {media.release_year || "N/A"}
              </span>
              <span className="rounded-full bg-white/5 px-3 py-1 text-neutral-300 ring-1 ring-white/10">
                {media.genre || "N/A"}
              </span>
            </div>

            <p className="mt-6 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-neutral-300">
              {media.description || "No description available."}
            </p>

            {/* Ocjene korisnika */}
            <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-neutral-500">
                User rating
              </h2>
              {reviews.length === 0 ? (
                <p className="mt-3 text-neutral-400">
                  No ratings yet. Be the first to review!
                </p>
              ) : (
                <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-center">
                  <div className="text-center sm:w-32">
                    <p className="text-5xl font-extrabold text-white">
                      {averageRating}
                    </p>
                    <div className="mt-2">
                      <Stars value={Math.round(Number(averageRating))} />
                    </div>
                    <p className="mt-1 text-xs text-neutral-500">
                      {reviews.length}{" "}
                      {reviews.length === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                  <div className="flex-1 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = reviews.filter(
                        (r) => r.rating === star,
                      ).length;
                      const percentage = (count / reviews.length) * 100;
                      return (
                        <div key={star} className="flex items-center gap-3">
                          <span className="w-8 text-sm text-neutral-400">
                            {star} ★
                          </span>
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-yellow-400 to-amber-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                          <span className="w-6 text-right text-sm text-neutral-500">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recenzije */}
        <section className="mt-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Reviews{" "}
              <span className="text-neutral-500">({reviews.length})</span>
            </h2>
            {user ? (
              <button
                onClick={openNewReview}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-semibold text-neutral-950 transition hover:bg-yellow-300"
              >
                <FaPen className="h-3 w-3" /> Write a review
              </button>
            ) : (
              <Link
                href="/Account"
                className="text-sm font-semibold text-yellow-400 hover:text-yellow-300"
              >
                Sign in to write a review →
              </Link>
            )}
          </div>

          {reviews.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/10 px-6 py-14 text-center">
              <FaRegCommentDots className="text-3xl text-neutral-600" />
              <p className="mt-4 text-neutral-400">No reviews yet.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {reviews.map((review) => {
                const name = getDisplayName(review.email ?? undefined);
                const isMine = user && review.user_id === user.id;
                return (
                  <article
                    key={review.id}
                    className={`rounded-2xl border p-5 transition-colors ${
                      isMine
                        ? "border-yellow-400/30 bg-yellow-400/[0.04]"
                        : "border-white/10 bg-white/[0.03] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-neutral-700 to-neutral-800 text-sm font-bold uppercase text-white">
                          {name.charAt(0)}
                        </span>
                        <div>
                          <p className="font-semibold text-white">
                            {name}
                            {isMine && (
                              <span className="ml-2 text-xs font-medium text-yellow-400">
                                You
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-neutral-500">
                            {new Date(review.created_at).toLocaleDateString(
                              "hr-HR",
                            )}
                          </p>
                        </div>
                      </div>
                      <Stars value={review.rating} />
                    </div>
                    <p className="mt-4 whitespace-pre-line leading-relaxed text-neutral-200">
                      {review.review_text}
                    </p>
                    {isMine && (
                      <div className="mt-4 flex gap-2 border-t border-white/5 pt-4">
                        <button
                          onClick={() => handleEdit(review)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-neutral-300 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <FaPen className="h-3 w-3" /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(review.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
                        >
                          <FaTrash className="h-3 w-3" /> Delete
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Prozor za recenziju */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in"
            onClick={closeModal}
          />
          <div
            className="relative w-full max-w-md rounded-2xl border border-white/10 bg-neutral-900 p-6 shadow-2xl animate-fade-up"
            role="dialog"
            aria-modal="true"
            aria-label={editReviewId ? "Edit review" : "Write a review"}
          >
            <button
              onClick={closeModal}
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <FaTimes />
            </button>
            <h3 className="text-xl font-bold text-white">
              {editReviewId ? "Edit review" : "Write a review"}
            </h3>
            <p className="mt-1 text-sm text-neutral-400">{media.title}</p>

            <form onSubmit={handleReviewSubmit} className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-300">
                  Your rating
                </label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewReview({ ...newReview, rating: star })}
                      className={`text-3xl transition-transform hover:scale-110 ${
                        newReview.rating >= star
                          ? "text-yellow-400"
                          : "text-neutral-700 hover:text-yellow-400/60"
                      }`}
                      aria-label={`${star} star${star > 1 ? "s" : ""}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-neutral-300">
                  Your review
                </label>
                <textarea
                  value={newReview.text}
                  onChange={(e) =>
                    setNewReview({ ...newReview, text: e.target.value })
                  }
                  className="w-full rounded-xl border border-white/10 bg-neutral-950 p-3 text-white placeholder:text-neutral-600 focus:border-yellow-400/60 focus:outline-none focus:ring-2 focus:ring-yellow-400/30"
                  rows={5}
                  placeholder="What did you think?"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl px-5 py-2.5 font-semibold text-neutral-300 transition-colors hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-yellow-400 px-5 py-2.5 font-semibold text-neutral-950 transition hover:bg-yellow-300"
                >
                  {editReviewId ? "Save changes" : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
