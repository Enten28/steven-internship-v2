"use client";

import { useEffect, useState } from "react";

type Props = {
  headings: string[];
  reverse?: boolean;
  interval?: number;
  className?: string;
};

export default function RotatingHeadings({
  headings,
  reverse = false,
  interval = 3000,
  className = "",
}: Props) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % headings.length);
    }, interval);
    return () => clearInterval(id);
  }, [headings.length, interval]);

  const order = reverse ? [...headings].reverse() : headings;
  const activeIndex = reverse ? headings.length - 1 - active : active;

  return (
    <div className={className}>
      {order.map((text, i) => (
        <div
          key={text}
          className={`statistics__heading ${
            i === activeIndex ? "statistics__heading--active" : ""
          }`}
          style={{ transition: "color 300ms" }}
        >
          {text}
        </div>
      ))}
    </div>
  );
}