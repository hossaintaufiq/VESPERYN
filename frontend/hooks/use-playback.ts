"use client";

import { useEffect, useState } from "react";

/** Reveals `total` steps one at a time. */
export function usePlayback(total: number, interval = 900) {
  const [count, setCount] = useState(1);
  const [playing, setPlaying] = useState(true);
  const done = count >= total;

  useEffect(() => {
    if (!playing || done) return;
    const timer = setTimeout(() => setCount((c) => c + 1), interval);
    return () => clearTimeout(timer);
  }, [count, playing, done, interval]);

  return {
    count,
    done,
    playing: playing && !done,
    toggle: () => setPlaying((p) => !p),
    skip: () => setCount(total),
    replay: () => {
      setCount(1);
      setPlaying(true);
    },
  };
}
