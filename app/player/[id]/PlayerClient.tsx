"use client";


import { useEffect, useRef, useState, CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { FiPlay, FiPause } from "react-icons/fi";
import { MdReplay10, MdForward10 } from "react-icons/md";
import { useAuth } from "../../components/AuthContext";
import SearchBar from "../../components/SearchBar";
import { Book, fetchBook } from "../../for-you/api";
import { useFontSize, FONT_SIZES } from "../FontSizeContext";


const finishedKey = (email: string) => `summarist_finished_${email}`;


function markFinished(email: string, bookId: string) {
  try {
    const ids: string[] = JSON.parse(
      localStorage.getItem(finishedKey(email)) || "[]"
    );
    if (!ids.includes(bookId)) {
      ids.push(bookId);
      localStorage.setItem(finishedKey(email), JSON.stringify(ids));
    }
  } catch {
    // ignore storage errors
  }
}


function formatTime(seconds: number) {
  if (!isFinite(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}


function PlayerSkeleton() {
  return (
    <>
      <div
        className="mx-auto max-w-[800px] animate-pulse px-6 pb-[220px] pt-10 lg:pb-[140px]"
        aria-busy="true"
        aria-label="Loading player"
      >
        <div className="mb-10 border-b border-[#e5ebe9] pb-5">
          <div className="h-8 w-2/3 rounded bg-gray-200" />
        </div>
        <div className="mb-3 h-4 w-full rounded bg-gray-200" />
        <div className="mb-3 h-4 w-full rounded bg-gray-200" />
        <div className="mb-3 h-4 w-11/12 rounded bg-gray-200" />
        <div className="mb-3 h-4 w-full rounded bg-gray-200" />
        <div className="mb-3 h-4 w-10/12 rounded bg-gray-200" />
        <div className="mb-3 h-4 w-full rounded bg-gray-200" />
        <div className="mb-3 h-4 w-9/12 rounded bg-gray-200" />
      </div>


      <div className="fixed bottom-0 left-0 right-0 z-[60] box-border grid h-20 animate-pulse grid-cols-[1fr_auto_1fr] items-center bg-[#032b41] px-4 md:px-10">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 bg-[#1f4a63]" />
          <div>
            <div className="mb-2 h-3 w-32 rounded bg-[#1f4a63]" />
            <div className="h-3 w-20 rounded bg-[#1f4a63]" />
          </div>
        </div>
        <div className="flex items-center justify-center gap-6">
          <div className="h-7 w-7 rounded-full bg-[#1f4a63]" />
          <div className="h-10 w-10 rounded-full bg-[#1f4a63]" />
          <div className="h-7 w-7 rounded-full bg-[#1f4a63]" />
        </div>
        <div className="h-3 w-[400px] max-w-full justify-self-end rounded bg-[#1f4a63] xl:mr-[68px]" />
      </div>
    </>
  );
}


const page: CSSProperties = {
  maxWidth: 800,
  margin: "0 auto",
  padding: "40px 24px 140px",
  color: "#032b41",
};


const headerStyle: CSSProperties = {
  paddingBottom: 20,
  borderBottom: "1px solid #e5ebe9",
  marginBottom: 40,
};


const titleStyle: CSSProperties = { fontSize: 24, fontWeight: 700, margin: 0 };


const infoStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  minWidth: 0,
  justifySelf: "start",
};


const coverStyle: CSSProperties = {
  width: 48,
  height: 48,
  objectFit: "cover",
  flexShrink: 0,
};


const barTitleStyle: CSSProperties = {
  fontSize: 14,
  fontWeight: 500,
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
};


const barAuthorStyle: CSSProperties = {
  fontSize: 13,
  color: "#b0bec5",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
};


const controlsStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 24,
};


const timeRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  fontSize: 13,
};


export default function PlayerClient({ id }: { id: string }) {
  const { user, ready, openAuthModal } = useAuth();
  const { index } = useFontSize();
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [audioError, setAudioError] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [coverFailed, setCoverFailed] = useState(false);


  useEffect(() => {
    let cancelled = false;
    setBook(null);
    setError(null);
    setAudioError(false);
    setPlaying(false);
    setCurrent(0);
    setDuration(0);
    setCoverFailed(false);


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


  const blocked =
    !!user && !!book && book.subscriptionRequired && user.plan === "basic";


  useEffect(() => {
    if (blocked) router.replace("/choose-plan");
  }, [blocked, router]);


  const hasAudio = !!book?.audioLink;


  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.readyState >= 1 && isFinite(a.duration)) {
      setDuration(a.duration);
    }
  });


  if (!ready) return <PlayerSkeleton />;


  if (!user) {
    return (
      <section style={{ ...page, textAlign: "center", padding: "128px 40px" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 24 }}>
          Log in to listen
        </h1>
        <button
          type="button"
          onClick={openAuthModal}
          style={{
            height: 40,
            padding: "0 40px",
            borderRadius: 4,
            border: "none",
            background: "#2bd97c",
            color: "#032b41",
            fontSize: 16,
            cursor: "pointer",
          }}
        >
          Login
        </button>
      </section>
    );
  }


  if (error) return <p style={{ padding: 40, color: "#dc2626" }}>{error}</p>;
  if (!book || blocked) return <PlayerSkeleton />;


  const audioUsable = hasAudio && !audioError;


  const togglePlay = () => {
    const a = audioRef.current;
    if (!a || !audioUsable) return;
    if (a.paused) {
      a.play().catch(() => setAudioError(true));
    } else {
      a.pause();
    }
  };


  const skip = (seconds: number) => {
    const a = audioRef.current;
    if (!a || !audioUsable) return;
    const max = isFinite(a.duration) ? a.duration : 0;
    a.currentTime = Math.min(Math.max(a.currentTime + seconds, 0), max);
    setCurrent(a.currentTime);
  };


  const seek = (value: number) => {
    const a = audioRef.current;
    if (a) a.currentTime = value;
    setCurrent(value);
  };


  const buttonBase: CSSProperties = {
    background: "none",
    border: "none",
    padding: 0,
    color: "#fff",
    cursor: audioUsable ? "pointer" : "not-allowed",
    opacity: audioUsable ? 1 : 0.5,
  };


  const iconButton: CSSProperties = {
    ...buttonBase,
    fontSize: 30,
    display: "flex",
    alignItems: "center",
  };


  const playButton: CSSProperties = {
    ...buttonBase,
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: "#fff",
    color: "#032b41",
    fontSize: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    paddingLeft: playing ? 0 : 2,
  };


  const summaryStyle: CSSProperties = {
    fontSize: "calc(18px * var(--reader-scale, 1))",
    lineHeight: 1.5,
    whiteSpace: "pre-line",
    margin: 0,
  };


  return (
    <>
      <SearchBar />
      <main
        className="pb-[220px] lg:pb-[140px]"
        style={{ ...page, paddingBottom: undefined }}
      >
        <div style={headerStyle}>
          <h1 style={titleStyle}>{book.title}</h1>
        </div>
        <p style={summaryStyle}>{book.summary}</p>
      </main>


      {hasAudio && (
        <audio
          key={book.audioLink}
          ref={audioRef}
          src={book.audioLink}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setAudioError(true);
            setPlaying(false);
          }}
          onEnded={() => {
            setPlaying(false);
            markFinished(user.email, String(book.id));
          }}
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onDurationChange={(e) => {
            const d = e.currentTarget.duration;
            if (isFinite(d)) setDuration(d);
          }}
        />
      )}


      <div className="fixed bottom-0 left-0 right-0 z-[60] box-border grid grid-cols-1 items-center gap-3 bg-[#032b41] px-4 py-3 text-white md:px-10 lg:h-20 lg:grid-cols-[1fr_auto_1fr] lg:gap-4 lg:py-0">
        <div style={infoStyle}>
          {book.imageLink && !coverFailed ? (
            <img
              src={book.imageLink}
              alt={book.title}
              onError={() => setCoverFailed(true)}
              style={coverStyle}
            />
          ) : (
            <div style={{ ...coverStyle, background: "#1f4a63" }} />
          )}
          <div style={{ minWidth: 0 }}>
            <div style={barTitleStyle}>{book.title}</div>
            <div style={barAuthorStyle}>
              {!hasAudio
                ? "Audio not available"
                : audioError
                ? "Audio failed to load"
                : book.author}
            </div>
          </div>
        </div>


        <div style={controlsStyle}>
          <button
            type="button"
            aria-label="Back 10 seconds"
            style={iconButton}
            disabled={!audioUsable}
            onClick={() => skip(-10)}
          >
            <MdReplay10 />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            style={playButton}
            disabled={!audioUsable}
            onClick={togglePlay}
          >
            {playing ? <FiPause /> : <FiPlay />}
          </button>
          <button
            type="button"
            aria-label="Forward 10 seconds"
            style={iconButton}
            disabled={!audioUsable}
            onClick={() => skip(10)}
          >
            <MdForward10 />
          </button>
        </div>


        <div
          className="w-full min-w-0 max-w-[400px] justify-self-center lg:justify-self-end xl:mr-[68px]"
          style={timeRowStyle}
        >
          <span style={{ width: 40, textAlign: "right" }}>
            {formatTime(current)}
          </span>
          <input
            type="range"
            aria-label="Seek"
            min={0}
            max={duration || 0}
            step={1}
            value={Math.min(current, duration || 0)}
            disabled={!audioUsable || !duration}
            onChange={(e) => seek(Number(e.target.value))}
            style={{
              flex: 1,
              minWidth: 0,
              accentColor: "#fff",
              cursor: audioUsable && duration ? "pointer" : "not-allowed",
            }}
          />
          <span style={{ width: 40 }}>{formatTime(duration)}</span>
        </div>
      </div>
    </>
  );
}