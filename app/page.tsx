"use client";

import { useMemo, useState } from "react";
import { LabelingNav } from "@/component/LabelingNav";
import { uid, useLabelingDb } from "@/store/Store";
import {
  MATCH_CATEGORIES,
  SIDES,
  type Match,
  type MatchCategory,
  type Player,
  type Side,
} from "@/types/Types";
import { ui } from "@/style/Ui";

const ROUND_SUGGESTIONS = [
  "Group Stage",
  "Round of 32",
  "Round of 16",
  "Quarter-final",
  "Semi-final",
  "Final",
];

export default function MatchLabelingPage() {
  const { db, ready, update, exportJson, importJson } = useLabelingDb();

  // ---- Player form
  const [pName, setPName] = useState("");
  const [pCountry, setPCountry] = useState("");

  // ---- Match form
  const [mTitle, setMTitle] = useState("");
  const [mTournament, setMTournament] = useState("");
  const [mRound, setMRound] = useState("");
  const [mCategory, setMCategory] = useState<MatchCategory>("MS");

  // ---- Match player form
  const [selectedMatchId, setSelectedMatchId] = useState<string>("");
  const [mpPlayerId, setMpPlayerId] = useState("");
  const [mpSide, setMpSide] = useState<Side>("A");
  const [error, setError] = useState("");

  const playerById = useMemo(() => new Map(db.players.map((p) => [p.id, p])), [db.players]);
  const selectedMatch = db.matches.find((m) => m.id === selectedMatchId);
  const matchPlayers = db.matchPlayers.filter((mp) => mp.match_id === selectedMatchId);
  const maxPerSide = selectedMatch && ["MD", "WD", "XD"].includes(selectedMatch.category) ? 2 : 1;

  /* ---------- Player ---------- */
  const addPlayer = () => {
    const name = pName.trim();
    if (!name) return;
    const player: Player = { id: uid(), name, country: pCountry.trim().toUpperCase() };
    update((d) => ({ ...d, players: [...d.players, player] }));
    setPName("");
    setPCountry("");
  };

  const deletePlayer = (id: string) => {
    if (!confirm("Delete this player and every shot/match link that uses them?")) return;
    update((d) => ({
      ...d,
      players: d.players.filter((p) => p.id !== id),
      matchPlayers: d.matchPlayers.filter((mp) => mp.player_id !== id),
      shots: d.shots.filter((sh) => sh.player_id !== id),
    }));
  };

  /* ---------- Match ---------- */
  const addMatch = () => {
    const title = mTitle.trim();
    if (!title) return;
    const match: Match = {
      id: uid(),
      title,
      tournament: mTournament.trim(),
      round: mRound.trim(),
      category: mCategory,
    };
    update((d) => ({ ...d, matches: [...d.matches, match] }));
    setSelectedMatchId(match.id);
    setMTitle("");
  };

  const deleteMatch = (id: string) => {
    if (!confirm("Delete this match with all its games, rallies and shots?")) return;
    update((d) => {
      const gameIds = new Set(d.games.filter((g) => g.match_id === id).map((g) => g.id));
      const rallyIds = new Set(d.rallies.filter((r) => gameIds.has(r.game_id)).map((r) => r.id));
      return {
        ...d,
        matches: d.matches.filter((m) => m.id !== id),
        matchPlayers: d.matchPlayers.filter((mp) => mp.match_id !== id),
        games: d.games.filter((g) => g.match_id !== id),
        rallies: d.rallies.filter((r) => !gameIds.has(r.game_id)),
        shots: d.shots.filter((sh) => !rallyIds.has(sh.rally_id)),
      };
    });
    if (selectedMatchId === id) setSelectedMatchId("");
  };

  /* ---------- Match player ---------- */
  const addMatchPlayer = () => {
    setError("");
    if (!selectedMatchId || !mpPlayerId) return;
    if (matchPlayers.some((mp) => mp.player_id === mpPlayerId)) {
      setError("This player is already in the match.");
      return;
    }
    if (matchPlayers.filter((mp) => mp.side === mpSide).length >= maxPerSide) {
      setError(
        `Side ${mpSide} is full (${maxPerSide} player${maxPerSide > 1 ? "s" : ""} for ${selectedMatch?.category}).`,
      );
      return;
    }
    update((d) => ({
      ...d,
      matchPlayers: [
        ...d.matchPlayers,
        { id: uid(), match_id: selectedMatchId, player_id: mpPlayerId, side: mpSide },
      ],
    }));
    setMpPlayerId("");
  };

  const removeMatchPlayer = (id: string) =>
    update((d) => ({ ...d, matchPlayers: d.matchPlayers.filter((mp) => mp.id !== id) }));

  if (!ready) return <div className={ui.page} />;

  return <div className={ui.page}>dashboard</div>;
}
