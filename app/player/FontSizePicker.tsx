"use client";

import { useFontSize } from "./FontSizeContext";

const SIZES = [14, 18, 22, 26];

export default function FontSizePicker() {
  const { index, setIndex } = useFontSize();
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 16, padding: "24px 20px" }}>
      {SIZES.map((s, i) => (
        <button
          key={s}
          type="button"
          aria-label={`Text size ${i + 1}`}
          onClick={() => setIndex(i)}
          style={{
            background: "none",
            border: "none",
            borderBottom: i === index ? "3px solid #2bd97c" : "3px solid transparent",
            color: "#032b41",
            fontSize: s,
            cursor: "pointer",
            padding: "0 0 2px",
          }}
        >
          Aa
        </button>
      ))}
    </div>
  );
}