"use client";

import { useEffect, useMemo, useState } from "react";
import { CourtZonePicker } from "@/component/CourtZonePicker";
import { LabelingNav } from "@/component/LabelingNav";
import { uid, useLabelingDb } from "@/store/Store";
import {
  DIRECTIONS,
  SHOT_RESULTS,
  SHOT_TYPES,
  STROKE_SIDES,
  type Direction,
  type ShotResult,
  type ShotType,
  type StrokeSide,
  type TargetZone,
} from "@/types/Types";
import { chipClass, ui } from "@/style/Ui";

const pretty = (v: string) => v.replace(/_/g, " ");

function Chips<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div className={ui.label}>
      <span>{label}</span>
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={value === o}
            className={chipClass(value === o)}
            onClick={() => onChange(o)}
          >
            {pretty(o)}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ShotLabelingPage() {
  const { db, ready, update, exportJson, importJson } = useLabelingDb();

  const [matchId, setMatchId] = useState("");
  const [gameId, setGameId] = useState("");
  const [rallyId, setRallyId] = useState("");

  // shot form
  const [playerId, setPlayerId] = useState("");
  const [shotType, setShotType] = useState<ShotType | null>(null);
  const [strokeSide, setStrokeSide] = useState<StrokeSide | null>(null);
  const [direction, setDirection] = useState<Direction | null>(null);
  const [zone, setZone] = useState<TargetZone | null>(null);
  const [result, setResult] = useState<ShotResult>("returned");

  const playerById = useMemo(() => new Map(db.players.map((p) => [p.id, p])), [db.players]);
  const matchPlayers = db.matchPlayers.filter((mp) => mp.match_id === matchId);
  const games = db.games
    .filter((g) => g.match_id === matchId)
    .sort((a, b) => a.game_number - b.game_number);
  const rallies = db.rallies
    .filter((r) => r.game_id === gameId)
    .sort((a, b) => a.rally_number - b.rally_number);
  const shots = db.shots
    .filter((x) => x.rally_id === rallyId)
    .sort((a, b) => a.shot_number - b.shot_number);
  const rally = db.rallies.find((r) => r.id === rallyId);
  const lastShot = shots[shots.length - 1];
  const rallyEnded = !!lastShot && lastShot.shot_result !== "returned";

  // reset downstream selections when parent changes
  useEffect(() => {
    setGameId("");
    setRallyId("");
    setPlayerId("");
  }, [matchId]);
  useEffect(() => {
    setRallyId("");
  }, [gameId]);

  // suggest the other side's player after each shot (rallies alternate)
  useEffect(() => {
    if (!lastShot) return;
    const lastSide = matchPlayers.find((mp) => mp.player_id === lastShot.player_id)?.side;
    const next = matchPlayers.find((mp) => mp.side !== lastSide);
    if (next) {
      setPlayerId(next.player_id);
    }
  }, [lastShot?.id]);

  /* current score of the selected game, derived from finished rallies */
  const sideOf = (pid: string) =>
    db.matchPlayers.find((mp) => mp.match_id === matchId && mp.player_id === pid)?.side;
  const gameScore = useMemo(() => {
    let a = 0,
      b = 0;
    for (const r of rallies) {
      const rs = db.shots
        .filter((x) => x.rally_id === r.id)
        .sort((x, y) => x.shot_number - y.shot_number);
      const last = rs[rs.length - 1];
      if (!last || last.shot_result === "returned") continue;
      const shooter = sideOf(last.player_id);
      if (!shooter) continue;
      const shooterWins = last.shot_result === "winner";
      const pointTo = shooterWins ? shooter : shooter === "A" ? "B" : "A";
      if (pointTo === "A") a++;
      else b++;
    }
    return `${a}-${b}`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rallies, db.shots, db.matchPlayers, matchId]);

  const addGame = () => {
    if (!matchId) return;
    const game = { id: uid(), match_id: matchId, game_number: games.length + 1 };
    update((d) => ({ ...d, games: [...d.games, game] }));
    setGameId(game.id);
  };

  const addRally = () => {
    if (!gameId) return;
    const r = {
      id: uid(),
      game_id: gameId,
      rally_number: rallies.length + 1,
      score_before: gameScore,
    };
    update((d) => ({ ...d, rallies: [...d.rallies, r] }));
    setRallyId(r.id);
    setShotType(null);
    setStrokeSide(null);
    setDirection(null);
    setZone(null);
    setResult("returned");
    // first shot of a rally is a serve
    setShotType("serve");
  };

  const formComplete =
    rallyId && playerId && shotType && strokeSide && direction && zone && !rallyEnded;

  const saveShot = () => {
    if (!formComplete) return;
    update((d) => ({
      ...d,
      shots: [
        ...d.shots,
        {
          id: uid(),
          player_id: playerId,
          rally_id: rallyId,
          shot_number: shots.length + 1,
          shot_type: shotType!,
          stroke_side: strokeSide!,
          direction: direction!,
          target_zone: zone!,
          shot_result: result,
        },
      ],
    }));
    // keep the form mostly sticky, only clear what changes every shot
    setShotType(null);
    setZone(null);
    setResult("returned");
  };

  const undoLast = () => {
    if (!lastShot) return;
    update((d) => ({ ...d, shots: d.shots.filter((x) => x.id !== lastShot.id) }));
  };

  const deleteShot = (id: string) => {
    // delete and re-number so shot_number stays contiguous
    update((d) => {
      const kept = d.shots.filter((x) => x.id !== id);
      const inRally = kept
        .filter((x) => x.rally_id === rallyId)
        .sort((a, b) => a.shot_number - b.shot_number);
      const renum = new Map(inRally.map((x, i) => [x.id, i + 1]));
      return {
        ...d,
        shots: kept.map((x) => (renum.has(x.id) ? { ...x, shot_number: renum.get(x.id)! } : x)),
      };
    });
  };

  if (!ready) return <div className={ui.page} />;

  return (
    <div className={ui.page}>
      <LabelingNav onExport={exportJson} onImport={importJson} />
      <main className={ui.main}>
        {/* ---------- context picker: match > game > rally ---------- */}
        <section className={ui.panel}>
          <div className="grid gap-5 md:grid-cols-3">
            <label className={ui.label}>
              <span>Match</span>
              <select
                className={ui.input}
                value={matchId}
                onChange={(e) => setMatchId(e.target.value)}
              >
                <option value="">Choose match</option>
                {db.matches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.category})
                  </option>
                ))}
              </select>
            </label>

            <div className={ui.label}>
              <span>Game</span>
              <div className="flex flex-wrap gap-1.5">
                {games.map((g) => (
                  <button
                    key={g.id}
                    className={chipClass(g.id === gameId)}
                    onClick={() => setGameId(g.id)}
                  >
                    Game {g.game_number}
                  </button>
                ))}
                <button className={`${ui.btnGhost} !h-8`} onClick={addGame} disabled={!matchId}>
                  + Game
                </button>
              </div>
            </div>

            <div className={ui.label}>
              <span>Rally {gameId && <>(score now {gameScore})</>}</span>
              <div className="flex flex-wrap gap-1.5">
                {rallies.map((r) => (
                  <button
                    key={r.id}
                    className={chipClass(r.id === rallyId)}
                    onClick={() => setRallyId(r.id)}
                  >
                    {r.rally_number}
                  </button>
                ))}
                <button className={`${ui.btnGhost} !h-8`} onClick={addRally} disabled={!gameId}>
                  + Rally
                </button>
              </div>
            </div>
          </div>
          {matchId && matchPlayers.length === 0 && (
            <p className={ui.error}>
              This match has no players yet. Add them on the Match &amp; players page first.
            </p>
          )}
        </section>

        {/* ---------- shot form + shot list ---------- */}
        {rally ? (
          <div className="grid items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
            <section className={ui.panel}>
              <h2 className={ui.title}>
                Shot {shots.length + 1}{" "}
                <span className="text-xs font-normal text-stone-500">
                  score before rally {rally.score_before}
                </span>
              </h2>

              {rallyEnded ? (
                <>
                  <p className={ui.hint}>
                    This rally ended with a {pretty(lastShot.shot_result)}. Start the next rally to
                    keep labeling.
                  </p>
                  <button className={ui.btn} onClick={addRally}>
                    Start rally {rallies.length + 1}
                  </button>
                </>
              ) : (
                <>
                  <div className={ui.label}>
                    <span>Player</span>
                    <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Player">
                      {matchPlayers.map((mp) => (
                        <button
                          key={mp.id}
                          type="button"
                          role="radio"
                          aria-checked={playerId === mp.player_id}
                          className={chipClass(playerId === mp.player_id)}
                          onClick={() => setPlayerId(mp.player_id)}
                        >
                          {playerById.get(mp.player_id)?.name ?? "?"} ({mp.side})
                        </button>
                      ))}
                    </div>
                  </div>
                  <Chips
                    label="Shot type"
                    options={SHOT_TYPES}
                    value={shotType}
                    onChange={setShotType}
                  />
                  <Chips
                    label="Stroke side"
                    options={STROKE_SIDES}
                    value={strokeSide}
                    onChange={setStrokeSide}
                  />
                  <Chips
                    label="Direction"
                    options={DIRECTIONS}
                    value={direction}
                    onChange={setDirection}
                  />
                  <div className={ui.label}>
                    <span>Target zone (opponent half)</span>
                    <CourtZonePicker value={zone} onChange={setZone} />
                  </div>
                  <Chips
                    label="Result"
                    options={SHOT_RESULTS}
                    value={result}
                    onChange={setResult}
                  />
                  <button className={ui.btn} onClick={saveShot} disabled={!formComplete}>
                    Save shot
                  </button>
                </>
              )}
            </section>

            <section className={ui.panel}>
              <h2 className={ui.title}>
                Rally {rally.rally_number}: {shots.length} shot{shots.length === 1 ? "" : "s"}
              </h2>
              {shots.length === 0 ? (
                <p className={ui.empty}>No shots yet. Label the serve first.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-[13px] [&_td]:whitespace-nowrap [&_td]:border-b [&_td]:border-stone-200 [&_td]:px-2 [&_td]:py-1.5 [&_th]:whitespace-nowrap [&_th]:border-b [&_th]:border-stone-200 [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:font-semibold [&_th]:text-stone-500">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Player</th>
                        <th>Type</th>
                        <th>Stroke</th>
                        <th>Dir</th>
                        <th>Zone</th>
                        <th>Result</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {shots.map((x) => (
                        <tr key={x.id}>
                          <td>{x.shot_number}</td>
                          <td>{playerById.get(x.player_id)?.name}</td>
                          <td>{pretty(x.shot_type)}</td>
                          <td>{pretty(x.stroke_side)}</td>
                          <td>{x.direction}</td>
                          <td>{pretty(x.target_zone)}</td>
                          <td>{pretty(x.shot_result)}</td>
                          <td>
                            <button className={ui.btnDanger} onClick={() => deleteShot(x.id)}>
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {lastShot && (
                <button className={ui.btnGhost} onClick={undoLast}>
                  Undo last shot
                </button>
              )}
            </section>
          </div>
        ) : (
          <p className={ui.empty}>Choose a match, add a game, then start a rally to label shots.</p>
        )}
      </main>
    </div>
  );
}
