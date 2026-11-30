"use client";

import { MediaDetail } from "@/app/components/MediaDetail";

type PostProps = {
  params: Promise<{ id: string }>;
};

export default function MoviePage({ params }: PostProps) {
  return <MediaDetail kind="movie" params={params} />;
}
