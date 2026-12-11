"use client";

import { createContext, useContext, useState, ReactNode } from "react";

export const FONT_SIZES = [15, 17, 20, 24];

const Ctx = createContext<{ index: number; setIndex: (i: number) => void }>({
  index: 0,
  setIndex: () => {},
});

export function FontSizeProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  return <Ctx.Provider value={{ index, setIndex }}>{children}</Ctx.Provider>;
}

export const useFontSize = () => useContext(Ctx);