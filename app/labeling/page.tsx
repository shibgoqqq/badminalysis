"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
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
import MainContainer from "@/component/Container";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogPopup,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogViewport,
} from "@/components/ui/alert-dialog";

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
  const [confirmation, setConfirmation] = useState<{
    title: string;
    description: string;
    actionLabel: string;
    onConfirm: () => void;
  } | null>(null);

  const playerById = useMemo(() => new Map(db.players.map((p) => [p.id, p])), [db.players]);
  const selectedMatch = db.matches.find((m) => m.id === selectedMatchId);
  const matchPlayers = db.matchPlayers.filter((mp) => mp.match_id === selectedMatchId);
  const maxPerSide = selectedMatch && ["MD", "WD", "XD"].includes(selectedMatch.category) ? 2 : 1;
  const sidesComplete =
    !!selectedMatch &&
    !!maxPerSide &&
    ["A", "B"].every(
      (side) =>
        matchPlayers.filter((mp) => mp.side === side).length === maxPerSide,
    );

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
    setConfirmation({
      title: "Delete player?",
      description: "This also removes the player from every match and shot record.",
      actionLabel: "Delete player",
      onConfirm: () =>
        update((d) => ({
          ...d,
          players: d.players.filter((p) => p.id !== id),
          matchPlayers: d.matchPlayers.filter((mp) => mp.player_id !== id),
          shots: d.shots.filter((sh) => sh.player_id !== id),
        })),
    });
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
    setConfirmation({
      title: "Delete match?",
      description: "This removes the match and all of its games, rallies, and shots.",
      actionLabel: "Delete match",
      onConfirm: () => {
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
      },
    });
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

  return (
    <MainContainer>
      <LabelingNav onExport={exportJson} onImport={importJson} />
      <div className="mt-5 grid gap-5">
        <div className="grid gap-5 md:grid-cols-2">
          {/* ---------------- PLAYER ---------------- */}
          <section className={ui.panel}>
            <h2 className={ui.title}>Players</h2>
            <div className="grid grid-cols-2 gap-2.5">
              <label className={ui.label}>
                <span>Name</span>
                <input
                  className={ui.input}
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addPlayer()}
                  placeholder="Viktor Axelsen"
                />
              </label>
              <label className={ui.label}>
                <span>Country</span>
                <input
                  className={ui.input}
                  value={pCountry}
                  onChange={(e) => setPCountry(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addPlayer()}
                  placeholder="DEN"
                  maxLength={3}
                />
              </label>
            </div>
            <button className={ui.btn} onClick={addPlayer} disabled={!pName.trim()}>
              Add player
            </button>

            {db.players.length === 0 ? (
              <p className={ui.empty}>No players yet. Add the players you want to label.</p>
            ) : (
              <ul className="grid max-h-80 gap-1.5 overflow-auto">
                {db.players.map((p) => (
                  <li key={p.id} className={ui.item}>
                    <span>
                      {p.name}{" "}
                      {p.country && <span className="text-xs text-stone-500">{p.country}</span>}
                    </span>
                    <button className={ui.btnDanger} onClick={() => deletePlayer(p.id)}>
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* ---------------- MATCH ---------------- */}
          <section className={ui.panel}>
            <h2 className={ui.title}>Matches</h2>
            <label className={ui.label}>
              <span>Title</span>
              <input
                className={ui.input}
                value={mTitle}
                onChange={(e) => setMTitle(e.target.value)}
                placeholder="Axelsen vs Shi Yuqi"
              />
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className={ui.label}>
                <span>Tournament</span>
                <input
                  className={ui.input}
                  value={mTournament}
                  onChange={(e) => setMTournament(e.target.value)}
                  placeholder="All England 2026"
                />
              </label>
              <label className={ui.label}>
                <span>Round</span>
                <input
                  className={ui.input}
                  value={mRound}
                  onChange={(e) => setMRound(e.target.value)}
                  list="round-list"
                  placeholder="Final"
                />
                <datalist id="round-list">
                  {ROUND_SUGGESTIONS.map((r) => (
                    <option key={r} value={r} />
                  ))}
                </datalist>
              </label>
            </div>
            <label className={ui.label}>
              <span>Category</span>
              <select
                className={ui.input}
                value={mCategory}
                onChange={(e) => setMCategory(e.target.value as MatchCategory)}
              >
                {MATCH_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <button className={ui.btn} onClick={addMatch} disabled={!mTitle.trim()}>
              Add match
            </button>

            {db.matches.length === 0 ? (
              <p className={ui.empty}>No matches yet.</p>
            ) : (
              <ul className="grid max-h-80 gap-1.5 overflow-auto">
                {db.matches.map((m) => (
                  <li
                    key={m.id}
                    className={`${ui.item} ${m.id === selectedMatchId ? "border-emerald-800 bg-emerald-50" : ""}`}
                  >
                    <button className="flex-1 text-left" onClick={() => setSelectedMatchId(m.id)}>
                      <div>{m.title}</div>
                      <div className="text-xs text-stone-500">
                        {[m.tournament, m.round].filter(Boolean).join(", ")}
                      </div>
                    </button>
                    <span className={ui.tag}>{m.category}</span>
                    <button className={ui.btnDanger} onClick={() => deleteMatch(m.id)}>
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* ---------------- MATCH PLAYER ---------------- */}
        <section className={ui.panel}>
          <h2 className={ui.title}>
            Players in match{selectedMatch ? `: ${selectedMatch.title}` : ""}
          </h2>
          {!selectedMatch ? (
            <p className={ui.empty}>Select a match above to assign players to side A or B.</p>
          ) : (
            <>
              <p className={ui.hint}>
                {selectedMatch.category} needs {maxPerSide} player{maxPerSide > 1 ? "s" : ""} per
                side.
              </p>
              <div className="grid grid-cols-[2fr_1fr_auto] items-end gap-2.5">
                <label className={ui.label}>
                  <span>Player</span>
                  <select
                    className={ui.input}
                    value={mpPlayerId}
                    onChange={(e) => setMpPlayerId(e.target.value)}
                  >
                    <option value="">Choose player</option>
                    {db.players
                      .filter((p) => !matchPlayers.some((mp) => mp.player_id === p.id))
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                </label>
                <label className={ui.label}>
                  <span>Side</span>
                  <select
                    className={ui.input}
                    value={mpSide}
                    onChange={(e) => setMpSide(e.target.value as Side)}
                  >
                    {SIDES.map((x) => (
                      <option key={x} value={x}>
                        {x}
                      </option>
                    ))}
                  </select>
                </label>
                <button className={ui.btn} onClick={addMatchPlayer} disabled={!mpPlayerId}>
                  Add to match
                </button>
              </div>
              {error && (
                <p className={ui.error} role="alert">
                  {error}
                </p>
              )}

              <div className="grid gap-5 md:grid-cols-2">
                {SIDES.map((side) => (
                  <div key={side}>
                    <div className="mb-1.5 text-xs text-stone-500">Side {side}</div>
                    <ul className="grid max-h-80 gap-1.5 overflow-auto">
                      {matchPlayers
                        .filter((mp) => mp.side === side)
                        .map((mp) => (
                          <li key={mp.id} className={ui.item}>
                            <span>{playerById.get(mp.player_id)?.name ?? "Unknown player"}</span>
                            <button
                              className={ui.btnDanger}
                              onClick={() => removeMatchPlayer(mp.id)}
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      {matchPlayers.filter((mp) => mp.side === side).length === 0 && (
                        <li className={ui.empty}>Empty</li>
                      )}
                    </ul>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {sidesComplete && (
          <div className="flex justify-end">
            <Link className={ui.btn} href="/labeling/form">
              Go to labeling
            </Link>
          </div>
        )}
      </div>

      <AlertDialog
        open={!!confirmation}
        onOpenChange={(open) => {
          if (!open) setConfirmation(null);
        }}
      >
        <AlertDialogPortal>
          <AlertDialogBackdrop />
          <AlertDialogViewport>
            <AlertDialogPopup>
              <AlertDialogTitle>{confirmation?.title}</AlertDialogTitle>
              <AlertDialogDescription>{confirmation?.description}</AlertDialogDescription>
              <div className="mt-5 flex justify-end gap-2">
                <AlertDialogClose>Cancel</AlertDialogClose>
                <button
                  type="button"
                  className="inline-flex h-9 items-center justify-center rounded-md bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
                  onClick={() => {
                    confirmation?.onConfirm();
                    setConfirmation(null);
                  }}
                >
                  {confirmation?.actionLabel}
                </button>
              </div>
            </AlertDialogPopup>
          </AlertDialogViewport>
        </AlertDialogPortal>
      </AlertDialog>
    </MainContainer>
  );
}
