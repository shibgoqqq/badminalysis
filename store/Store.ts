"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LabelingDb } from "@/types/Types";

/**
 * Persistence layer. Right now: localStorage, so you can label without a backend.
 * To move to a real API/DB, replace `loadDb` / `saveDb` only — pages don't care.
 */
const KEY = "badminton-labeling-db-v1";

const EMPTY: LabelingDb = {
  players: [],
  matches: [],
  matchPlayers: [],
  games: [],
  rallies: [],
  shots: [],
};

function loadDb(): LabelingDb {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function saveDb(db: LabelingDb) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* storage full / blocked: ignore */
  }
}

export const uid = () => crypto.randomUUID();

export function useLabelingDb() {
  const [db, setDb] = useState<LabelingDb>(EMPTY);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    setDb(loadDb());
    loaded.current = true;
    setReady(true);
  }, []);

  const update = useCallback((fn: (prev: LabelingDb) => LabelingDb) => {
    setDb((prev) => {
      const next = fn(prev);
      if (loaded.current) saveDb(next);
      return next;
    });
  }, []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "badminton-labels.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }, [db]);

  const importJson = useCallback(
    async (file: File) => {
      const parsed = JSON.parse(await file.text());
      update(() => ({ ...EMPTY, ...parsed }));
    },
    [update],
  );

  return { db, ready, update, exportJson, importJson };
}
