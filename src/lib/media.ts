import { supabase } from "@/lib/supabaseClient";

// Zajednicki tipovi i postavke za filmove i serije, da se kod ne ponavlja

export type MediaKind = "movie" | "tv_show";

export type Media = {
  id: number;
  title: string;
  image: string;
  genre: string;
  release_year: number;
  rating?: number | null;
};

export const MEDIA_CONFIG = {
  movie: {
    table: "movies",
    idField: "movie_id",
    basePath: "/Movies",
    label: "Movie",
    plural: "Movies",
  },
  tv_show: {
    table: "tv_shows",
    idField: "tv_show_id",
    basePath: "/TVShows",
    label: "TV Show",
    plural: "TV Shows",
  },
} as const;

export function mediaHref(kind: MediaKind, id: number | string) {
  return `${MEDIA_CONFIG[kind].basePath}/${id}`;
}

export function formatRating(rating?: number | null) {
  return rating === null || rating === undefined
    ? "N/A"
    : Number(rating).toFixed(1);
}

export type WatchlistResult = "added" | "exists" | "error";

// Dodaje film ili seriju na watchlist; vraca sto se dogodilo
export async function addToWatchlist(
  userId: string,
  kind: MediaKind,
  mediaId: number,
): Promise<WatchlistResult> {
  const idField = MEDIA_CONFIG[kind].idField;

  const { data: existing, error: checkError } = await supabase
    .from("watchlist")
    .select("id")
    .eq("user_id", userId)
    .eq(idField, mediaId);

  if (checkError) return "error";
  if (existing && existing.length > 0) return "exists";

  const { error } = await supabase.from("watchlist").insert([
    {
      user_id: userId,
      movie_id: kind === "movie" ? mediaId : null,
      tv_show_id: kind === "tv_show" ? mediaId : null,
    },
  ]);

  return error ? "error" : "added";
}
