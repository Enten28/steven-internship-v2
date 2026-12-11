"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiSearch } from "react-icons/fi";

export default function PlayerHeader() {
  const router = useRouter();
  const [q, setQ] = useState("");

  return (
    <header
      style={{
        height: 80,
        borderBottom: "1px solid #e5ebe9",
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        padding: "0 165px 0 40px",
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
        }}
        style={{
          display: "flex",
          width: 340,
          height: 40,
          border: "1px solid #e1e7ea",
          borderRadius: 4,
          background: "#f1f6f4",
          overflow: "hidden",
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search for books"
          style={{ flex: 1, border: "none", background: "transparent", padding: "0 16px", fontSize: 14, outline: "none" }}
        />
        <button
          type="submit"
          aria-label="Search"
          style={{ width: 42, border: "none", borderLeft: "1px solid #e1e7ea", background: "transparent", cursor: "pointer", fontSize: 20, color: "#032b41" }}
        >
          <FiSearch />
        </button>
      </form>
    </header>
  );
}