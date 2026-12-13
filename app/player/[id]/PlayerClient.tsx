"use client";

import { useEffect, useRef, useState, CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { FiPlay, FiPause } from "react-icons/fi";
import { MdReplay10, MdForward10 } from "react-icons/md";
import { useAuth } from "../../components/AuthContext";
import { Book, fetchBook } from "../../for-you/api";
import { useFontSize, FONT_SIZES } from "../FontSizeContext";

function formatTime(seconds: number) {
  if (!isFinite(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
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

const barStyle: CSSProperties = {
  position: "fixed",
  left: 0,
  right: 0,
  bottom: 0,
  height: 80,
  zIndex: 40,
  background: "#032b41",
  color: "#fff",
  display: "grid",
  gridTemplateColumns: "1fr auto 1fr",
  alignItems: "center",
  padding: "0 40px",
  boxSizing: "border-box",
};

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

const iconButton: CSSProperties = {
  background: "none",
  border: "none",
  cursor: "pointer",
  color: "#fff",
  fontSize: 30,
  padding: 0,
  display: "flex",
  alignItems: "center",
};

const playButton: CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: "50%",
  border: "none",
  cursor: "pointer",
  background: "#fff",
  color: "#032b41",
  fontSize: 18,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  paddingLeft: 2,
};

const timeRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 12,
  width: 400,
  justifySelf: "end",
  marginRight: 68,
  fontSize: 13,
};

export default function PlayerClient({ id }: { id: string }) {
  const { user, ready, openAuthModal } = useAuth();
  const { index } = useFontSize();
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    fetchBook(id)
      .then(setBook)
      .catch((e) => setError(`Could not load this book. (${e.message})`));
  }, [id]);

  const blocked =
    !!user && !!book && book.subscriptionRequired && user.plan === "basic";

  useEffect(() => {
    if (blocked) router.replace("/choose-plan");
  }, [blocked, router]);

  if (!ready) return <p style={{ padding: 40 }}>Loading...</p>;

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
  if (!book) return <p style={{ padding: 40 }}>Loading...</p>;
  if (blocked) return <p style={{ padding: 40 }}>Redirecting...</p>;

  const togglePlay = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  };

  const skip = (seconds: number) => {
    const a = audioRef.current;
    if (!a) return;
    const max = a.duration || 0;
    a.currentTime = Math.min(Math.max(a.currentTime + seconds, 0), max);
  };

  const seek = (value: number) => {
    const a = audioRef.current;
    if (a) a.currentTime = value;
    setCurrent(value);
  };

  const summaryStyle: CSSProperties = {
    fontSize: FONT_SIZES[index],
    lineHeight: 1.5,
    whiteSpace: "pre-line",
    margin: 0,
  };

  return (
    <>
      <main style={page}>
        <div style={headerStyle}>
          <h1 style={titleStyle}>{book.title}</h1>
        </div>
        <p style={summaryStyle}>{book.summary}</p>
      </main>

      {book.audioLink && (
        <audio
          ref={audioRef}
          src={book.audioLink}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        />
      )}

      <div style={barStyle}>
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
            <div style={barAuthorStyle}>{book.author}</div>
          </div>
        </div>

        <div style={controlsStyle}>
          <button
            type="button"
            aria-label="Back 10 seconds"
            style={iconButton}
            onClick={() => skip(-10)}
          >
            <MdReplay10 />
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            style={playButton}
            onClick={togglePlay}
          >
            {playing ? <FiPause /> : <FiPlay />}
          </button>
          <button
            type="button"
            aria-label="Forward 10 seconds"
            style={iconButton}
            onClick={() => skip(10)}
          >
            <MdForward10 />
          </button>
        </div>

        <div style={timeRowStyle}>
          <span style={{ width: 40, textAlign: "right" }}>
            {formatTime(current)}
          </span>
          <input
            type="range"
            aria-label="Seek"
            min={0}
            max={duration || 0}
            step={1}
            value={current}
            disabled={!duration}
            onChange={(e) => seek(Number(e.target.value))}
            style={{ flex: 1, accentColor: "#fff" }}
          />
          <span style={{ width: 40 }}>{formatTime(duration)}</span>
        </div>
      </div>
    </>
  );
}