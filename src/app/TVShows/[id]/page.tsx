"use client";

import { MediaDetail } from "@/app/components/MediaDetail";

type PostProps = {
  params: Promise<{ id: string }>;
};

export default function TVShowPage({ params }: PostProps) {
  return <MediaDetail kind="tv_show" params={params} />;
}
