"use client";

import { useEffect, useState, CSSProperties } from "react";
import Link from "next/link";
import { FiSearch, FiPlay, FiStar } from "react-icons/fi";
import { useAuth } from "../components/AuthContext";
import BookDuration, { loadDuration } from "../components/BookDuration";
import { ForYouSkeleton } from "../components/SkeletonLoading";
import { Book, fetchSelectedBook, fetchBookList, fetchBook } from "./api";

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

const FALLBACK_COVER =
  "https://firebasestorage.googleapis.com/v0/b/summaristt.appspot.com/o/books%2Fimages%2Fthe-lean-startup.png?alt=media&token=087bb342-71d9-4c07-8b0d-4dd1f06a5aa2";

const PRELOAD_TIMEOUT_MS = 4000;

function archColor(id: unknown) {
  const key = String(id ?? "");
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) >>> 0;
  }
  return ARCH_COLORS[h % ARCH_COLORS.length];
}

function preloadImage(src?: string): Promise<void> {
  if (!src) return Promise.resolve();
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

function preloadAssets(books: Book[]): Promise<unknown> {
  const all = Promise.all(
    books.flatMap((b) => [preloadImage(b.imageLink), loadDuration(b.audioLink)])
  );
  const timeout = new Promise((resolve) => setTimeout(resolve, PRELOAD_TIMEOUT_MS));
  return Promise.race([all, timeout]);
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

export default function ForYouPage() {
  const { user, ready, openAuthModal } = useAuth();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Book | null>(null);
  const [recommended, setRecommended] = useState<Book[]>([]);
  const [suggested, setSuggested] = useState<Book[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoaded(false);
    setError(null);

    Promise.all([
      fetchSelectedBook().then(async (s) => {
        try {
          return await fetchBook(String(s.id));
        } catch {
          return s;
        }
      }),
      fetchBookList("recommended"),
      fetchBookList("suggested"),
    ])
      .then(async ([sel, rec, sug]) => {
        await preloadAssets([sel, ...rec, ...sug]);
        if (cancelled) return;
        setSelected(sel);
        setRecommended(rec);
        setSuggested(sug);
        setLoaded(true);
      })
      .catch((e) => {
        console.error(e);
        if (cancelled) return;
        setError("Could not load books. Please try again.");
        setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    setCoverFailed(false);
  }, [selected?.imageLink]);

  if (ready && !user) {
    return (
      <section
        className="px-10 py-32 text-center text-[#032b41]"
        style={{ fontFamily: FONT }}
      >
        <h1 className="mb-6 text-[28px] font-bold">Log in to see your books</h1>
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
    (b.title ?? "").toLowerCase().includes(q) ||
    (b.author ?? "").toLowerCase().includes(q);

  const allBooks = [selected, ...recommended, ...suggested].filter(
    (b, i, arr): b is Book =>
      !!b && arr.findIndex((x) => x && String(x.id) === String(b.id)) === i
  );
  const results = q ? allBooks.filter(matches) : [];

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

  const href = selected ? `/book/${selected.id}` : "/for-you";
  const coverSrc =
    !coverFailed && selected?.imageLink ? selected.imageLink : FALLBACK_COVER;

  const link: CSSProperties = {
    textDecoration: "none",
    color: "#032b41",
    fontFamily: FONT,
    boxSizing: "border-box",
  };

  // Measurements taken from the live Selected box (681 x 188, 24px padding).
  const box: CSSProperties = {
    display: "flex",
    alignItems: "flex-start",
    width: 681,
    maxWidth: "100%",
    height: 188,
    boxSizing: "border-box",
    padding: 24,
    background: "#fdf1d8",
  };
  const subtitle: CSSProperties = {
    ...link,
    display: "block",
    width: 257,
    flexShrink: 0,
    paddingRight: 24,
    textAlign: "left",
    fontSize: 16,
    fontWeight: 400,
    lineHeight: "19px",
  };
  const divider: CSSProperties = {
    width: 1,
    height: 140,
    flexShrink: 0,
    background: "#c4c4c4",
    margin: "0 24px",
  };
  const cover: CSSProperties = {
    position: "relative",
    display: "block",
    width: 140,
    height: 140,
    flexShrink: 0,
    marginRight: 16,
  };
  const arch: CSSProperties = {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 100,
    borderRadius: "100px 100px 0 0",
    background: selected ? archColor(selected.id) : "#d7e9ff",
  };
  const coverImg: CSSProperties = {
    position: "absolute",
    left: "50%",
    top: 0,
    width: 88,
    height: 133,
    transform: "translateX(-50%)",
    objectFit: "cover",
    boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
  };
  const info: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    minWidth: 0,
    flex: 1,
  };
  const title: CSSProperties = {
    ...link,
    display: "block",
    fontSize: 16,
    fontWeight: 700,
    lineHeight: "20px",
    whiteSpace: "nowrap",
  };
  const author: CSSProperties = {
    ...link,
    display: "block",
    marginTop: 5,
    fontSize: 14,
    lineHeight: "20px",
    color: "#394547",
  };
  const row: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    marginTop: 15,
  };
  const playBtn: CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: "#000",
    color: "#fff",
    fontSize: 18,
    flexShrink: 0,
  };
  const duration: CSSProperties = {
    ...link,
    fontSize: 14,
    fontWeight: 700,
    whiteSpace: "nowrap",
  };

  return (
    <div style={{ fontFamily: FONT }}>
      <header className="border-b border-[#f1f6f4]">
        <div className="mx-auto flex max-w-[1022px] justify-end py-5">
          <div className="relative">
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

            {q && (
              <ul className="absolute left-0 top-12 z-20 max-h-[360px] w-[340px] overflow-y-auto rounded border border-[#e1e7ea] bg-white shadow-lg">
                {results.length === 0 ? (
                  <li className="px-4 py-3 text-sm text-[#394547]">No books found</li>
                ) : (
                  results.map((book) => (
                    <li key={String(book.id)}>
                      <Link
                        href={`/book/${book.id}`}
                        onClick={() => setQuery("")}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-[#f1f6f4]"
                      >
                        <img
                          src={book.imageLink}
                          alt={book.title}
                          className="h-14 w-10 shrink-0 object-cover"
                        />
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-sm font-bold">{book.title}</span>
                          <span className="truncate text-xs text-[#394547]">
                            {book.author}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1022px] pb-20 pt-10 text-[#032b41]">
        {error && <p className="mb-6 text-red-600">{error}</p>}

        {showSkeleton && <ForYouSkeleton />}

        {!showSkeleton && selected && (
          <section className="mb-14">
            <h2 className="mb-6 text-2xl font-bold">Selected just for you</h2>
            <div style={box}>
              <Link href={href} style={subtitle}>
                {selected.subTitle}
              </Link>

              <div style={divider} />

              <Link href={href} style={cover}>
                <div style={arch} />
                <img
                  src={coverSrc}
                  alt={selected.title}
                  style={coverImg}
                  onError={() => setCoverFailed(true)}
                />
              </Link>

              <div style={info}>
                <Link href={href} style={title}>
                  {selected.title}
                </Link>
                <Link href={href} style={author}>
                  {selected.author}
                </Link>
                <div style={row}>
                  <Link href={href} aria-label="Play" style={playBtn}>
                    <FiPlay />
                  </Link>
                  <Link href={href} style={duration}>
                    <BookDuration audioLink={selected.audioLink} variant="long" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {!showSkeleton && (
          <>
            <section className="mb-14">
              <h2 className="mb-1 text-2xl font-bold">Recommended For You</h2>
              <p className="mb-6 text-base font-light text-[#394547]">
                We think you&apos;ll like these
              </p>
              <div className="flex gap-10 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {recommended.map(renderCard)}
              </div>
            </section>

            <section className="mb-14">
              <h2 className="mb-1 text-2xl font-bold">Suggested Books</h2>
              <p className="mb-6 text-base font-light text-[#394547]">
                Browse those books
              </p>
              <div className="flex gap-10 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {suggested.map(renderCard)}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}