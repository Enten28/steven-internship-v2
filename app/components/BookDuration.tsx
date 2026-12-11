"use client";

import { useEffect, useState } from "react";
import { FiClock } from "react-icons/fi";

const cache = new Map<string, number>();

export function loadDuration(audioLink?: string): Promise<number | null> {
  if (!audioLink) return Promise.resolve(null);
  const cached = cache.get(audioLink);
  if (cached !== undefined) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.addEventListener("loadedmetadata", () => {
      if (isFinite(audio.duration)) {
        cache.set(audioLink, audio.duration);
        resolve(audio.duration);
      } else {
        resolve(null);
      }
    });
    audio.addEventListener("error", () => resolve(null));
    audio.src = audioLink;
  });
}

function useAudioDuration(audioLink?: string) {
  const [seconds, setSeconds] = useState<number | null>(
    audioLink ? cache.get(audioLink) ?? null : null
  );

  useEffect(() => {
    let cancelled = false;
    loadDuration(audioLink).then((d) => {
      if (!cancelled) setSeconds(d);
    });
    return () => {
      cancelled = true;
    };
  }, [audioLink]);

  return seconds;
}

function clock(total: number) {
  const m = Math.floor(total / 60);
  const s = Math.floor(total % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function long(total: number) {
  const m = Math.floor(total / 60);
  const s = Math.floor(total % 60);
  return `${m} min${m === 1 ? "" : "s"} ${s} sec${s === 1 ? "" : "s"}`;
}

export default function BookDuration({
  audioLink,
  variant = "clock",
}: {
  audioLink?: string;
  variant?: "clock" | "long";
}) {
  const seconds = useAudioDuration(audioLink);

  if (variant === "long") {
    return <>{seconds === null ? "-- mins -- secs" : long(seconds)}</>;
  }

  return (
    <span className="flex items-center gap-1 text-[13px] text-[#394547]">
      <FiClock /> {seconds === null ? "--:--" : clock(seconds)}
    </span>
  );
}