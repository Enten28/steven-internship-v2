"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiSearch, FiStar } from "react-icons/fi";
import { useAuth } from "../components/AuthContext";
import BookDuration from "../components/BookDuration";
import { ForYouSkeleton } from "../components/SkeletonLoading";
import { Book, fetchBook } from "../for-you/api";

const FONT = '"Roboto", sans-serif';

const ARCH_COLORS = [
  "#e8534f",
  "#c9a46a",
  "#d4c27a",
  "#ecb98c",
  "#f2c94c",
  "#8fb8d9",
  "#6b9bd1",
  "#d9a441",
];

const savedKey = (email: string) => `summarist_library_${email}`;
const finishedKey = (email: string) => `summarist_finished_${email}`;

function archColor(id: unknown) {
  const key = String(id ?? "");
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) >>> 0;
  }
  return ARCH_COLORS[h % ARCH_COLORS.length];
}

function readIds(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
}

async function loadBooks(ids: string[]): Promise<Book[]> {
  const results = await Promise.all(
    ids.map((id) => fetchBook(id).catch(() => null))
  );
  return results.filter((b): b is Book => b !== null);
}

function CardCover({ book }: { book: Book }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [book.imageLink]);

  return (
    <div className="relative h-[204px] w-[172px] shrink-0">
      <div
        className="absolute bottom-0 left-0 right-0 h-[132px] rounded-t-full"
        style={{ backgroundColor: archColor(book.id) }}
      />
      {book.imageLink && !failed ? (
        <img
          src={book.imageLink}
          alt={book.title}
          onError={() => setFailed(true)}
          className="absolute left-1/2 top-8 h-[164px] w-[106px] -translate-x-1/2 object-cover shadow-md"
        />
      ) : (
        <div className="absolute left-1/2 top-8 flex h-[164px] w-[106px] -translate-x-1/2 items-center justify-center bg-[#032b41] p-2 text-center text-[12px] font-bold text-white">
          {book.title}
        </div>
      )}
      {book.subscriptionRequired && (
        <span className="absolute right-0 top-0 rounded-full bg-[#032b41] px-3 py-0.5 text-xs text-white">
          Premium
        </span>
      )}
    </div>
  );
}

const renderCard = (book: Book) => (
  <Link
    key={String(book.id)}
    href={`/book/${book.id}`}
    className="flex w-[172px] shrink-0 flex-col items-start"
  >
    <CardCover book={book} />
    <span className="mt-1 text-base font-bold leading-tight">{book.title}</span>
    <span className="mt-1 text-sm text-[#394547]">{book.author}</span>
    <span className="mt-1 text-sm font-light leading-snug text-[#394547]">
      {book.subTitle}
    </span>
    <div className="mt-2 flex items-center gap-4">
      <BookDuration audioLink={book.audioLink} />
      <span className="flex items-center gap-1 text-[13px] text-[#394547]">
        <FiStar /> {book.averageRating}
      </span>
    </div>
  </Link>
);

export default function LibraryPage() {
  const { user, ready, openAuthModal } = useAuth();
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<Book[]>([]);
  const [finished, setFinished] = useState<Book[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoaded(false);

    Promise.all([
      loadBooks(readIds(savedKey(user.email))),
      loadBooks(readIds(finishedKey(user.email))),
    ]).then(([s, f]) => {
      if (cancelled) return;
      setSaved(s);
      setFinished(f);
      setLoaded(true);
    });

    return () => {
      cancelled = true;
    };
  }, [user]);

  if (ready && !user) {
    return (
      <section
        className="px-10 py-32 text-center text-[#032b41]"
        style={{ fontFamily: FONT }}
      >
        <h1 className="mb-6 text-[28px] font-bold">Log in to see your library</h1>
        <button
          type="button"
          onClick={openAuthModal}
          className="mx-auto block cursor-pointer rounded bg-[#2bd97c] px-10 py-2 text-[#032b41] hover:bg-[#20ba68]"
        >
          Login
        </button>
      </section>
    );
  }

  const showSkeleton = !ready || !loaded;

  const q = query.trim().toLowerCase();
  const matches = (b: Book) =>
    !q ||
    (b.title ?? "").toLowerCase().includes(q) ||
    (b.author ?? "").toLowerCase().includes(q);

  const savedShown = saved.filter(matches);
  const finishedShown = finished.filter(matches);

  return (
    <div style={{ fontFamily: FONT }}>
      <header className="border-b border-[#f1f6f4]">
        <div className="mx-auto flex max-w-[1022px] justify-end py-5">
          <div className="flex h-10 w-[340px] items-center gap-3 rounded bg-[#f1f6f4] px-4 text-[#032b41]">
            <input
              placeholder="Search for books"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 bg-transparent text-sm outline-none"
              style={{ fontFamily: FONT }}
            />
            <FiSearch />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1022px] pb-20 pt-10 text-[#032b41]">
        {showSkeleton && <ForYouSkeleton />}

        {!showSkeleton && (
          <>
            <section className="mb-14">
              <h2 className="mb-1 text-2xl font-bold">Saved Books</h2>
              <p className="mb-6 text-base font-light text-[#394547]">
                {savedShown.length} {savedShown.length === 1 ? "item" : "items"}
              </p>
              {savedShown.length === 0 ? (
                <div>
                  <h3 className="mb-2 text-xl font-bold">
                    {q ? "No saved books match your search" : "Save your favorite books!"}
                  </h3>
                  {!q && (
                    <p className="text-base font-light text-[#394547]">
                      When you save a book, it will appear here.
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex gap-10 overflow-x-auto pb-4">
                  {savedShown.map(renderCard)}
                </div>
              )}
            </section>

            <section className="mb-14">
              <h2 className="mb-1 text-2xl font-bold">Finished</h2>
              <p className="mb-6 text-base font-light text-[#394547]">
                {finishedShown.length} {finishedShown.length === 1 ? "item" : "items"}
              </p>
              {finishedShown.length === 0 ? (
                <div>
                  <h3 className="mb-2 text-xl font-bold">
                    {q ? "No finished books match your search" : "Done and dusted!"}
                  </h3>
                  {!q && (
                    <p className="text-base font-light text-[#394547]">
                      When you finish a book, you can find it here later.
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex gap-10 overflow-x-auto pb-4">
                  {finishedShown.map(renderCard)}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}