"use client";



import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiSearch, FiX } from "react-icons/fi";



const SEARCH_URL =
  "https://us-central1-summaristt.cloudfunctions.net/getBooksByAuthorOrTitle?search=";



type Result = {
  id: string;
  title: string;
  author: string;
  imageLink?: string;
  subscriptionRequired?: boolean;
};



export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);



  useEffect(() => {
    const term = query.trim();
    if (!term) {
      setResults([]);
      setLoading(false);
      setError(false);
      return;
    }
    setLoading(true);
    setError(false);
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(SEARCH_URL + encodeURIComponent(term), { signal: controller.signal })
        .then((res) => {
          if (!res.ok) throw new Error(String(res.status));
          return res.json();
        })
        .then((data) => {
          const list = Array.isArray(data) ? data : Array.isArray(data?.books) ? data.books : [];
          setResults(list);
          setLoading(false);
        })
        .catch((e) => {
          if (e.name === "AbortError") return;
          setError(true);
          setResults([]);
          setLoading(false);
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);



  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);



  const clear = () => {
    setQuery("");
    setResults([]);
    setOpen(false);
  };



  const showPanel = open && query.trim().length > 0;



  return (
    <header className="relative z-40 border-b border-[#f1f6f4]">
      <div className="mx-auto flex max-w-[1022px] justify-end py-5 pl-4 pr-16 md:px-6">
        <div ref={boxRef} className="relative w-full max-w-[340px]">
          <div className="flex h-10 items-center gap-3 rounded bg-[#f1f6f4] px-4 text-[#032b41]">
            <input
              type="text"
              value={query}
              placeholder="Search for books"
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
              style={{ fontFamily: '"Roboto", sans-serif' }}
            />
            <button
              type="button"
              aria-label={query ? "Clear search" : "Search"}
              onClick={query ? clear : undefined}
              className={`flex items-center ${query ? "cursor-pointer" : "cursor-default"}`}
            >
              {query ? <FiX /> : <FiSearch />}
            </button>
          </div>



          {showPanel && (
            <div className="absolute right-0 top-12 z-50 max-h-[400px] w-full overflow-y-auto rounded border border-[#e1e7ea] bg-white shadow-lg">
              {loading && <p className="px-4 py-3 text-sm text-[#394547]">Searching...</p>}
              {!loading && error && (
                <p className="px-4 py-3 text-sm text-red-600">Search failed. Try again.</p>
              )}
              {!loading && !error && results.length === 0 && (
                <p className="px-4 py-3 text-sm text-[#394547]">No books found.</p>
              )}
              {!loading &&
                results.map((book) => (
                  <Link
                    key={book.id}
                    href={`/book/${book.id}`}
                    onClick={clear}
                    className="flex cursor-pointer items-center gap-3 border-b border-[#e1e7ea] px-4 py-3 last:border-b-0 hover:bg-[#f1f6f4]"
                  >
                    {book.imageLink ? (
                      <img src={book.imageLink} alt="" className="h-16 w-16 shrink-0 object-cover" />
                    ) : (
                      <div className="h-16 w-16 shrink-0 bg-[#032b41]" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#032b41]">
                        {book.title}
                        {book.subscriptionRequired && " (Premium)"}
                      </p>
                      <p className="truncate text-sm text-[#6b757b]">{book.author}</p>
                    </div>
                  </Link>
                ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}