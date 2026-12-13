"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiBookOpen,
  FiHeadphones,
  FiCheck,
  FiStar,
  FiClock,
  FiMic,
  FiBookmark,
  FiZap,
} from "react-icons/fi";
import { useAuth } from "../../components/AuthContext";
import BookDuration from "../../components/BookDuration";
import { Book, fetchBook } from "../../for-you/api";

const libraryKey = (email: string) => `summarist_library_${email}`;

function readLibrary(email: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(libraryKey(email)) || "[]");
    return Array.isArray(v) ? v.map(String) : [];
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

export default function BookDetail({ id }: { id: string }) {
  const { user, ready, openAuthModal } = useAuth();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setBook(null);
    setError(null);
    setImgFailed(false);
    fetchBook(id)
      .then((b) => {
        if (!cancelled) setBook(b);
      })
      .catch((e) => {
        if (!cancelled) setError(`Could not load this book. (${e.message})`);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!user) {
      setSaved(false);
      return;
    }
    setSaved(readLibrary(user.email).includes(String(id)));
  }, [user, id]);

  if (!ready) return null;
  if (error) return <p className="p-10 text-red-600">{error}</p>;
  if (!book) return null;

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
    const bookId = String(book.id);
    const ids = readLibrary(user.email);
    const next = ids.includes(bookId)
      ? ids.filter((x) => x !== bookId)
      : [...ids, bookId];
    try {
      localStorage.setItem(libraryKey(user.email), JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setSaved(next.includes(bookId));
  };

  const readBtn =
    "flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded bg-[#032b41] text-white hover:opacity-90 min-[480px]:w-[240px]";

  return (
    <main className="mx-auto max-w-[1022px] px-4 pb-20 pt-10 text-[#032b41] md:px-6">
      <div className="flex flex-col-reverse gap-8 md:flex-row md:gap-10">
        <div className="min-w-0 flex-1">
          <h1 className="text-[28px] font-bold leading-tight md:text-[32px]">
            {book.title}
            {book.subscriptionRequired && " (Premium)"}
          </h1>
          <p className="mt-2 text-base font-bold">{book.author}</p>
          <p className="mt-2 text-lg font-light text-[#394547]">{book.subTitle}</p>

          <div className="mt-6 grid max-w-[520px] grid-cols-1 gap-y-4 border-y border-[#e5ebe9] py-5 text-sm font-bold min-[480px]:grid-cols-2">
            <div className="flex items-center gap-2">
              <FiStar className="text-lg" />
              {book.averageRating} ({book.totalRating} ratings)
            </div>
            <div className="flex items-center gap-2">
              <FiClock className="text-lg" />
              <BookDuration audioLink={book.audioLink} />
            </div>
            <div className="flex items-center gap-2 capitalize">
              <FiMic className="text-lg" />
              {type}
            </div>
            <div className="flex items-center gap-2">
              <FiZap className="text-lg" />
              {keyIdeaCount} Key ideas
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 min-[480px]:flex-row min-[480px]:flex-wrap">
            {(type === "text" || type === "audio & text") && (
              <button type="button" onClick={startBook} className={readBtn}>
                <FiBookOpen /> Read
              </button>
            )}
            {(type === "audio" || type === "audio & text") && (
              <button type="button" onClick={startBook} className={readBtn}>
                <FiHeadphones /> Listen
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={toggleLibrary}
            className="mt-5 flex cursor-pointer items-center gap-2 font-bold text-[#0365f2] hover:underline"
          >
            {saved ? <FiCheck /> : <FiBookmark />}
            {saved ? "Remove from My Library" : "Add title to My Library"}
          </button>

          <h2 className="mb-4 mt-10 text-xl font-bold">What&apos;s it about?</h2>
          <div className="flex flex-wrap gap-3">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded bg-[#f1f6f4] px-5 py-3 text-base font-bold"
              >
                {tag}
              </span>
            ))}
          </div>

          <p className="mt-6 text-base leading-relaxed">
            {String(book.bookDescription ?? "")}
          </p>

          <h2 className="mb-4 mt-10 text-xl font-bold">About the author</h2>
          <p className="text-base leading-relaxed">
            {String(book.authorDescription ?? "")}
          </p>

          {keyIdeas.length > 0 && (
            <>
              <h2 className="mb-4 mt-10 text-xl font-bold">Key ideas</h2>
              <ul className="list-disc space-y-2 pl-6 text-base">
                {keyIdeas.map((idea, i) => (
                  <li key={i}>{idea}</li>
                ))}
              </ul>
            </>
          )}
        </div>

        <div className="relative mx-auto h-[340px] w-full max-w-[300px] shrink-0 md:mx-0 md:w-[300px]">
          <div className="absolute bottom-0 left-0 right-0 h-[200px] rounded-t-full bg-[#d7e9ff]" />
          {book.imageLink && !imgFailed ? (
            <img
              src={book.imageLink}
              alt={book.title}
              onError={() => setImgFailed(true)}
              className="absolute left-1/2 top-0 h-[300px] w-[200px] -translate-x-1/2 object-cover shadow-md"
            />
          ) : (
            <div className="absolute left-1/2 top-0 flex h-[300px] w-[200px] -translate-x-1/2 items-center justify-center bg-[#032b41] p-4 text-center font-bold text-white shadow-md">
              {book.title}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}