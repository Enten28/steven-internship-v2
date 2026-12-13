"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiBookOpen, FiMic, FiCheck, FiStar, FiClock, FiBookmark, FiZap } from "react-icons/fi";
import { useAuth } from "../../components/AuthContext";
import SearchBar from "../../components/SearchBar";
import { BookDetailSkeleton } from "../../components/SkeletonLoading";
import { Book, fetchBook } from "../../for-you/api";

const libraryKey = (email: string) => `summarist_library_${email}`;

function readLibrary(email: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(libraryKey(email)) || "[]");
  } catch {
    return [];
  }
}

function normalizeList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") return value ? [value] : [];
  if (value && typeof value === "object") return Object.values(value).map(String);
  return [];
}

function countKeyIdeas(value: unknown): number {
  if (typeof value === "number") return value;
  return normalizeList(value).length;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function BookDetail({ id }: { id: string }) {
  const { user, ready, openAuthModal } = useAuth();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [duration, setDuration] = useState<string>("--:--");

  useEffect(() => {
    setBook(null);
    setError(null);
    setImgFailed(false);
    setDuration("--:--");
    fetchBook(id)
      .then(setBook)
      .catch((e) => setError(`Could not load this book. (${e.message})`));
  }, [id]);

  useEffect(() => {
    if (!book?.audioLink) return;
    const audio = new Audio();
    audio.preload = "metadata";
    const onLoaded = () => {
      if (isFinite(audio.duration)) setDuration(formatDuration(audio.duration));
    };
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.src = book.audioLink;
    return () => {
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.src = "";
    };
  }, [book]);

  useEffect(() => {
    if (!user) {
      setSaved(false);
      return;
    }
    setSaved(readLibrary(user.email).includes(id));
  }, [user, id]);

  if (!ready) return <><SearchBar /><BookDetailSkeleton /></>;
  if (error) return <p className="p-10 text-red-600">{error}</p>;
  if (!book) return <><SearchBar /><BookDetailSkeleton /></>;

  const type = String(book.type ?? "").toLowerCase();
  const tags = normalizeList(book.tags);
  const keyIdeas = normalizeList(book.keyIdeas);
  const keyIdeaCount = countKeyIdeas(book.keyIdeas);

  const startBook = () => {
    if (!user) return openAuthModal();
    if (book.subscriptionRequired && user.plan === "basic") {
      return router.push("/choose-plan");
    }
    router.push(`/player/${book.id}`);
  };

  const toggleLibrary = () => {
    if (!user) return openAuthModal();
    const ids = readLibrary(user.email);
    const next = saved ? ids.filter((x) => x !== book.id) : [...ids, book.id];
    localStorage.setItem(libraryKey(user.email), JSON.stringify(next));
    setSaved(!saved);
  };

  const btn =
    "flex h-12 w-[144px] cursor-pointer items-center justify-center gap-2 rounded bg-[#032b41] text-base text-white hover:opacity-90";

  return (
    <>
      <SearchBar />
      <main className="mx-auto max-w-[1022px] pb-20 pt-10 text-[#032b41]">
        <div className="flex gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-[32px] font-bold leading-tight">
              {book.title}
              {book.subscriptionRequired && " (Premium)"}
            </h1>
            <p className="mt-4 text-base font-bold">{book.author}</p>
            <p className="mt-4 text-xl font-light text-[#394547]">{book.subTitle}</p>

            <div className="mt-6 grid grid-cols-[200px_1fr] gap-y-4 border-y border-[#e1e7ea] py-5 text-sm font-semibold">
              <div className="flex items-center gap-2">
                <FiStar className="text-2xl" />
                {book.averageRating} ({book.totalRating} ratings)
              </div>
              <div className="flex items-center gap-2">
                <FiClock className="text-2xl" />
                {duration}
              </div>
              <div className="flex items-center gap-2 capitalize">
                <FiMic className="text-2xl" />
                {type}
              </div>
              <div className="flex items-center gap-2">
                <FiZap className="text-2xl" />
                {keyIdeaCount} Key ideas
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-4">
              {(type === "text" || type === "audio & text") && (
                <button type="button" onClick={startBook} className={btn}>
                  <FiBookOpen className="text-2xl" /> Read
                </button>
              )}
              {(type === "audio" || type === "audio & text") && (
                <button type="button" onClick={startBook} className={btn}>
                  <FiMic className="text-2xl" /> Listen
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={toggleLibrary}
              className="mt-6 flex cursor-pointer items-center gap-2 text-lg font-semibold text-[#0365f2] hover:text-[#2b6cd9]"
            >
              {saved ? <FiCheck className="text-2xl" /> : <FiBookmark className="text-2xl" />}
              {saved ? "Remove from My Library" : "Add title to My Library"}
            </button>

            <h2 className="mb-4 mt-8 text-lg font-bold">What&apos;s it about?</h2>
            <div className="flex flex-wrap gap-4">
              {tags.map((tag) => (
                <span key={tag} className="rounded bg-[#f1f6f4] px-4 py-4 text-base font-medium">
                  {tag}
                </span>
              ))}
            </div>

            <p className="mt-6 text-base leading-6">{String(book.bookDescription ?? "")}</p>

            <h2 className="mb-4 mt-8 text-lg font-bold">About the author</h2>
            <p className="text-base leading-6">{String(book.authorDescription ?? "")}</p>

            {keyIdeas.length > 0 && (
              <>
                <h2 className="mb-4 mt-8 text-lg font-bold">Key ideas</h2>
                <ul className="list-disc space-y-2 pl-6 text-base">
                  {keyIdeas.map((idea) => (
                    <li key={idea}>{idea}</li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="relative h-[300px] w-[300px] shrink-0">
            <div className="absolute bottom-0 left-0 right-0 h-[120px] rounded-t-full bg-[#c19a3f]" />
            {book.imageLink && !imgFailed ? (
              <img
                src={book.imageLink}
                alt={book.title}
                onError={() => setImgFailed(true)}
                className="absolute left-1/2 top-0 h-[285px] w-[190px] -translate-x-1/2 object-cover"
              />
            ) : (
              <div className="absolute left-1/2 top-0 flex h-[285px] w-[190px] -translate-x-1/2 items-center justify-center bg-[#032b41] p-4 text-center font-bold text-white">
                {book.title}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}