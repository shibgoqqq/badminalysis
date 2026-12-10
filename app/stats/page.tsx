"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Activity, ArrowUpRight, BarChart3, Crosshair, Filter } from "lucide-react";
import MainContainer from "@/component/Container";
import { useLabelingDb } from "@/store/Store";
import { SHOT_TYPES, STROKE_SIDES, TARGET_ZONES, type Shot, type Side } from "@/types/Types";

type DistributionMode = "shot_type" | "stroke_side";

const ZONE_LABELS: Record<(typeof TARGET_ZONES)[number], string> = {
  front_left: "Front left",
  front_center: "Front center",
  front_right: "Front right",
  mid_left: "Mid left",
  mid_center: "Mid center",
  mid_right: "Mid right",
  back_left: "Back left",
  back_center: "Back center",
  back_right: "Back right",
};

function pretty(value: string) {
  return value.replace(/_/g, " ");
}

function SelectFilter({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-1 text-xs font-medium text-slate-600">
      {label}
      <select
        className="h-10 min-w-36 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {children}
      </select>
    </label>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon,
  accent,
}: {
  label: string;
  value: string | number;
  detail?: string;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{value}</p>
          {detail && <p className="mt-1 text-xs text-slate-500">{detail}</p>}
        </div>
        <span className={`rounded-lg p-2 ${accent}`}>{icon}</span>
      </div>
    </article>
  );
}

function DistributionBars({
  series,
}: {
  series: {
    id: string;
    name: string;
    total: number;
    items: { category: string; count: number; percentage: number }[];
  }[];
}) {
  return (
    <div className={`grid gap-4 ${series.length > 1 ? "md:grid-cols-2" : ""}`}>
      {series.map((player) => (
        <section key={player.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-semibold text-slate-900">{player.name}</h3>
            <span className="text-xs tabular-nums text-slate-500">{player.total} shots</span>
          </div>
          <div className="space-y-3">
            {player.items.map((item) => (
              <div key={item.category}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                  <span className="capitalize text-slate-700">{pretty(item.category)}</span>
                  <span className="shrink-0 tabular-nums text-slate-600">
                    {item.count}{" "}
                    <span className="text-slate-400">({item.percentage.toFixed(0)}%)</span>
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${pretty(item.category)}: ${item.count} shots, ${item.percentage.toFixed(0)}%`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={item.percentage}
                  aria-valuetext={`${item.count} shots (${item.percentage.toFixed(0)}%)`}
                  className="h-2.5 overflow-hidden rounded-full bg-slate-200"
                >
                  <div
                    className="h-full rounded-full bg-blue-600 transition-[width]"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function StatsPage() {
  const { db, ready } = useLabelingDb();
  const [matchId, setMatchId] = useState("");
  const [gameId, setGameId] = useState("all");
  const [playerId, setPlayerId] = useState("all");
  const [distributionMode, setDistributionMode] = useState<DistributionMode>("shot_type");
  const [overviewSide, setOverviewSide] = useState<"all" | Side>("all");
  const [heatmapSide, setHeatmapSide] = useState<"all" | Side>("all");
  const [heatmapShotType, setHeatmapShotType] = useState("all");

  const activeMatchId = matchId || db.matches[0]?.id || "";
  const match = db.matches.find((item) => item.id === activeMatchId);
  const matchPlayers = db.matchPlayers.filter((item) => item.match_id === activeMatchId);
  const gameOptions = db.games
    .filter((item) => item.match_id === activeMatchId)
    .sort((a, b) => a.game_number - b.game_number);
  const playerOptions = matchPlayers
    .map((item) => db.players.find((player) => player.id === item.player_id))
    .filter((player): player is NonNullable<typeof player> => !!player);

  const gamesById = useMemo(() => new Map(db.games.map((game) => [game.id, game])), [db.games]);
  const ralliesById = useMemo(
    () => new Map(db.rallies.map((rally) => [rally.id, rally])),
    [db.rallies],
  );
  const playerById = useMemo(
    () => new Map(db.players.map((player) => [player.id, player])),
    [db.players],
  );
  const matchPlayerById = useMemo(
    () =>
      new Map(
        db.matchPlayers
          .filter((item) => item.match_id === activeMatchId)
          .map((item) => [item.player_id, item]),
      ),
    [activeMatchId, db.matchPlayers],
  );

  const scopedRallies = useMemo(() => {
    const matchGameIds = new Set(
      db.games
        .filter(
          (game) => game.match_id === activeMatchId && (gameId === "all" || game.id === gameId),
        )
        .map((game) => game.id),
    );
    const playerRallyIds =
      playerId === "all"
        ? null
        : new Set(
            db.shots.filter((shot) => shot.player_id === playerId).map((shot) => shot.rally_id),
          );
    return db.rallies.filter(
      (rally) =>
        matchGameIds.has(rally.game_id) && (!playerRallyIds || playerRallyIds.has(rally.id)),
    );
  }, [activeMatchId, db.games, db.rallies, db.shots, gameId, playerId]);

  const rallyIds = useMemo(() => new Set(scopedRallies.map((rally) => rally.id)), [scopedRallies]);
  const scopedShots = useMemo(
    () =>
      db.shots.filter(
        (shot) =>
          rallyIds.has(shot.rally_id) && (playerId === "all" || shot.player_id === playerId),
      ),
    [db.shots, playerId, rallyIds],
  );
  const shotsByRally = useMemo(() => {
    const grouped = new Map<string, Shot[]>();
    for (const shot of db.shots) {
      if (!rallyIds.has(shot.rally_id)) continue;
      const current = grouped.get(shot.rally_id) ?? [];
      current.push(shot);
      grouped.set(shot.rally_id, current);
    }
    for (const shots of grouped.values()) shots.sort((a, b) => a.shot_number - b.shot_number);
    return grouped;
  }, [db.shots, rallyIds]);

  const { teamStats, playerStats } = useMemo(() => {
    const stats: Record<Side, { points: number; errors: number }> = {
      A: { points: 0, errors: 0 },
      B: { points: 0, errors: 0 },
    };
    const players = new Map<string, { points: number; errors: number }>();
    const statsForPlayer = (id: string) => {
      let playerStats = players.get(id);
      if (!playerStats) {
        playerStats = { points: 0, errors: 0 };
        players.set(id, playerStats);
      }
      return playerStats;
    };

    for (const shots of shotsByRally.values()) {
      const last = shots[shots.length - 1];
      const previous = shots[shots.length - 2];
      if (!last) continue;
      const shooterSide = matchPlayerById.get(last.player_id)?.side;
      if (!shooterSide) continue;
      //winner +1 point
      if (last.shot_result === "winner") {
        stats[shooterSide].points += 1;
        statsForPlayer(last.player_id).points += 1;
      }
      //unforced error or fault +1 error for shooter, unless previous shot was a forced error, then +1 point for opponent
      if (last.shot_result === "unforced_error" || last.shot_result === "fault") {
        const previousSide = previous ? matchPlayerById.get(previous.player_id)?.side : undefined;

        const wasForcedByOpponent =
          previous?.shot_result === "forced_error" && previousSide && previousSide !== shooterSide;

        if (wasForcedByOpponent) {
          const opponentSide = shooterSide === "A" ? "B" : "A";
          stats[opponentSide].points += 1;
          if (previous) statsForPlayer(previous.player_id).points += 1;
        } else {
          stats[shooterSide].errors += 1;
          statsForPlayer(last.player_id).errors += 1;
        }
      }
    }
    return { teamStats: stats, playerStats: players };
  }, [matchPlayerById, shotsByRally]);

  const totalShots = scopedShots.length;
  const averageShots = scopedRallies.length ? totalShots / scopedRallies.length : 0;
  const selectedPlayerStats = playerId === "all" ? undefined : playerStats.get(playerId);
  const selectedPlayerSide = playerId === "all" ? undefined : matchPlayerById.get(playerId)?.side;
  const selectedTeamMatchesPlayer = overviewSide === "all" || selectedPlayerSide === overviewSide;
  const overviewPoints =
    playerId === "all"
      ? overviewSide === "all"
        ? teamStats.A.points + teamStats.B.points
        : teamStats[overviewSide].points
      : selectedTeamMatchesPlayer
        ? (selectedPlayerStats?.points ?? 0)
        : 0;
  const overviewErrors =
    playerId === "all"
      ? overviewSide === "all"
        ? teamStats.A.errors + teamStats.B.errors
        : teamStats[overviewSide].errors
      : selectedTeamMatchesPlayer
        ? (selectedPlayerStats?.errors ?? 0)
        : 0;

  const longestRally = scopedRallies.reduce<{ rallyId: string; shots: Shot[] } | null>(
    (longest, rally) => {
      const shots = shotsByRally.get(rally.id) ?? [];
      return shots.length > (longest?.shots.length ?? 0) ? { rallyId: rally.id, shots } : longest;
    },
    null,
  );
  const longestRallyData = longestRally ? ralliesById.get(longestRally.rallyId) : undefined;
  const longestGame = longestRallyData ? gamesById.get(longestRallyData.game_id) : undefined;

  const distributionCategories =
    distributionMode === "shot_type"
      ? [...SHOT_TYPES]
      : [...STROKE_SIDES].filter((side) => side !== "unknown");
  const distributionPlayers =
    playerId === "all"
      ? matchPlayers
          .map((item) => playerById.get(item.player_id))
          .filter((player): player is NonNullable<typeof player> => !!player)
      : playerOptions.filter((player) => player.id === playerId);
  const distributionSeries = distributionPlayers
    .map((player) => {
      const playerShots = scopedShots.filter((shot) => shot.player_id === player.id);
      const denominator =
        distributionMode === "shot_type"
          ? playerShots.length
          : playerShots.filter((shot) => shot.stroke_side !== "unknown").length;
      const items = distributionCategories
        .map((category) => {
          const count = playerShots.filter((shot) =>
            distributionMode === "shot_type"
              ? shot.shot_type === category
              : shot.stroke_side === category,
          ).length;
          return {
            category,
            count,
            percentage: denominator ? (count / denominator) * 100 : 0,
          };
        })
        .filter((item) => item.count > 0)
        .sort((a, b) => b.count - a.count);

      return {
        id: player.id,
        name: player.name,
        total: denominator,
        items,
      };
    })
    .filter((player) => player.total > 0);

  const heatmapShots = scopedShots.filter((shot) => {
    const side = matchPlayerById.get(shot.player_id)?.side;
    return (
      (heatmapSide === "all" || side === heatmapSide) &&
      (heatmapShotType === "all" || shot.shot_type === heatmapShotType)
    );
  });
  const zoneCounts = TARGET_ZONES.map((zone) => ({
    zone,
    count: heatmapShots.filter((shot) => shot.target_zone === zone).length,
  }));
  const maxZoneCount = Math.max(1, ...zoneCounts.map((zone) => zone.count));

  const sideName = (side: Side) => {
    const names = matchPlayers
      .filter((item) => item.side === side)
      .map((item) => playerById.get(item.player_id)?.name)
      .filter((name): name is string => !!name);
    return names.length ? names.join(" & ") : `Team ${side}`;
  };

  const gameScores = useMemo(() => {
    const matchGameIds = new Set(
      db.games.filter((game) => game.match_id === activeMatchId).map((game) => game.id),
    );
    const shotsForRally = new Map<string, Shot[]>();
    for (const shot of db.shots) {
      const current = shotsForRally.get(shot.rally_id) ?? [];
      current.push(shot);
      shotsForRally.set(shot.rally_id, current);
    }

    const scores = new Map<string, Record<Side, number>>();
    for (const rally of db.rallies) {
      if (!matchGameIds.has(rally.game_id)) continue;
      const shots = shotsForRally.get(rally.id) ?? [];
      shots.sort((a, b) => a.shot_number - b.shot_number);
      const last = shots[shots.length - 1];
      if (!last || last.shot_result === "returned" || last.shot_result === "forced_error") {
        continue;
      }

      const shooterSide = matchPlayerById.get(last.player_id)?.side;
      if (!shooterSide) continue;
      const pointSide =
        last.shot_result === "winner" ? shooterSide : shooterSide === "A" ? "B" : "A";
      const score = scores.get(rally.game_id) ?? { A: 0, B: 0 };
      score[pointSide] += 1;
      scores.set(rally.game_id, score);
    }
    return scores;
  }, [activeMatchId, db.games, db.rallies, db.shots, matchPlayerById]);

  const scoreGames = gameOptions.filter((game) => gameId === "all" || game.id === gameId);

  if (!ready) {
    return (
      <MainContainer>
        <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-8 text-sm text-slate-400">
          Loading match statistics…
        </div>
      </MainContainer>
    );
  }

  if (db.matches.length === 0) {
    return (
      <MainContainer>
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <BarChart3 className="h-6 w-6" />
          </span>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-slate-950">
            Match statistics
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Add a match and label its rallies to see the overview, player shot distributions, and
            court heatmap.
          </p>
          <Link
            href="/labeling"
            className="mt-6 inline-flex h-10 items-center gap-2 rounded-md bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Set up a match <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </MainContainer>
    );
  }

  return (
    <MainContainer>
      <div className="space-y-6">
        <section className="flex flex-wrap items-end justify-between gap-4">
          <div>
            {/* <p className="text-sm font-medium text-blue-700">Match insights</p> */}
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
              Match Statistics
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Explore match outcomes, player shot choices, and target-zone patterns.
            </p>
          </div>
          <Link
            href="/labeling/form"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Label more shots <ArrowUpRight className="h-4 w-4" />
          </Link>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
            <Filter className="h-4 w-4 text-blue-700" />
            Filters
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <SelectFilter
              label="Match"
              value={activeMatchId}
              onChange={(value) => {
                setMatchId(value);
                setGameId("all");
                setPlayerId("all");
              }}
            >
              {db.matches.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </SelectFilter>
            <SelectFilter label="Game" value={gameId} onChange={setGameId}>
              <option value="all">All games</option>
              {gameOptions.map((game) => (
                <option key={game.id} value={game.id}>
                  Game {game.game_number}
                </option>
              ))}
            </SelectFilter>
            <SelectFilter label="Player" value={playerId} onChange={setPlayerId}>
              <option value="all">All players</option>
              {playerOptions.map((player) => (
                <option key={player.id} value={player.id}>
                  {player.name}
                </option>
              ))}
            </SelectFilter>
          </div>
          {match && (
            <p className="mt-3 text-xs text-slate-500">
              {match.tournament ? `${match.tournament} · ` : ""}
              {match.category}
              {match.round ? ` · ${match.round}` : ""}
            </p>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Match overview</h2>
              <p className="text-sm text-slate-500">
                {scoreGames.length > 0 && (
                  <span>
                    {sideName("A")}{" "}
                    {scoreGames
                      .map((game) => {
                        const score = gameScores.get(game.id) ?? { A: 0, B: 0 };
                        return `${score.A}-${score.B}`;
                      })
                      .join(" ")}{" "}
                    {sideName("B")}
                  </span>
                )}
              </p>
            </div>
            <SelectFilter
              label="Team"
              value={overviewSide}
              onChange={(value) =>
                setOverviewSide(value === "all" ? "all" : value === "B" ? "B" : "A")
              }
            >
              <option value="all">All teams</option>
              <option value="A">{sideName("A")}</option>
              <option value="B">{sideName("B")}</option>
            </SelectFilter>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-lg font-medium text-blue-700">
              {playerById.get(playerId)?.name ?? playerById.get(playerId)?.name}
            </p>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <MetricCard
                label="Points"
                value={overviewPoints}
                icon={<Activity className="h-4 w-4" />}
                accent="bg-blue-50 text-blue-700"
              />
              <MetricCard
                label="Errors"
                value={overviewErrors}
                icon={<Crosshair className="h-4 w-4" />}
                accent="bg-orange-50 text-orange-700"
              />
              <MetricCard
                label="Total Shots"
                value={totalShots}
                detail={
                  playerId === "all" ? "All shots in matching rallies" : "Shots by selected player"
                }
                icon={<BarChart3 className="h-4 w-4" />}
                accent="bg-violet-50 text-violet-700"
              />
              <MetricCard
                label="Avg. shots per rally"
                value={averageShots.toFixed(1)}
                detail={
                  playerId === "all"
                    ? "Average across matching rallies"
                    : "Selected player's shots per rally"
                }
                icon={<Activity className="h-4 w-4" />}
                accent="bg-emerald-50 text-emerald-700"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm">
            {/* <span className="font-semibold text-blue-950">Rally fun fact</span> */}
            {longestRally && longestRallyData ? (
              <span className="text-blue-900">
                Longest Rally is <strong>{longestRally.shots.length} shots</strong>
                {longestGame
                  ? ` in  Score ${longestRallyData.score_before} Game ${longestGame.game_number}`
                  : ""}
              </span>
            ) : (
              <span className="text-blue-800">
                No rallies with labeled shots match these filters yet.
              </span>
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Shot distribution</h2>
              <p className="mt-1 text-sm text-slate-500">
                Percentage of each player&apos;s shots by type or stroke side.
              </p>
            </div>
            <div
              className="flex rounded-lg bg-slate-100 p-1"
              role="tablist"
              aria-label="Distribution category"
            >
              {(["shot_type", "stroke_side"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  role="tab"
                  aria-selected={distributionMode === mode}
                  onClick={() => setDistributionMode(mode)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    distributionMode === mode
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {mode === "shot_type" ? "Shot type" : "Stroke side"}
                </button>
              ))}
            </div>
          </div>
          {distributionSeries.length === 0 ? (
            <p className="mt-5 rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              {scopedShots.length === 0
                ? "No labeled shots match these filters."
                : "No forehand or backhand shots are labeled for this selection yet."}
            </p>
          ) : (
            <>
              <div className="mt-4">
                <DistributionBars series={distributionSeries} />
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {distributionMode === "stroke_side"
                  ? "Stroke-side percentages use only shots labeled forehand or backhand."
                  : "Percentages are calculated from each player’s total labeled shots."}
              </p>
            </>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Court heatmap</h2>
              <p className="mt-1 text-sm text-slate-500">
                Target zones for the shots matching your filters.
              </p>
            </div>
            <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-2">
              <SelectFilter
                label="Team"
                value={heatmapSide}
                onChange={(value) =>
                  setHeatmapSide(value === "all" ? "all" : value === "B" ? "B" : "A")
                }
              >
                <option value="all">All teams</option>
                <option value="A">{sideName("A")}</option>
                <option value="B">{sideName("B")}</option>
              </SelectFilter>
              <SelectFilter label="Shot type" value={heatmapShotType} onChange={setHeatmapShotType}>
                <option value="all">All shot types</option>
                {SHOT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {pretty(type)}
                  </option>
                ))}
              </SelectFilter>
            </div>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(220px,0.85fr)]">
            <div>
              <div className="mb-1.5 flex items-center justify-between px-1 text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
                <span>Opponent court</span>
                <span>Net</span>
              </div>
              <div className="h-1.5 rounded-t bg-[repeating-linear-gradient(90deg,#1e293b_0_7px,transparent_7px_12px)]" />
              <div className="grid grid-cols-3 border-2 border-t-0 border-emerald-800 bg-emerald-50">
                {zoneCounts.map(({ zone, count }) => {
                  const percentage = heatmapShots.length ? (count / heatmapShots.length) * 100 : 0;
                  const opacity = count ? 0.12 + (count / maxZoneCount) * 0.72 : 0.04;
                  return (
                    <div
                      key={zone}
                      className="flex min-h-24 flex-col items-center justify-center gap-1 border border-emerald-900/35 p-2 text-center"
                      style={{ backgroundColor: `rgba(37, 99, 235, ${opacity})` }}
                      aria-label={`${ZONE_LABELS[zone]}: ${count} shots, ${percentage.toFixed(1)} percent`}
                    >
                      <span className="text-[11px] font-medium capitalize text-slate-800">
                        {ZONE_LABELS[zone]}
                      </span>
                      <span className="text-lg font-semibold tabular-nums text-slate-950">
                        {percentage.toFixed(0)}%
                      </span>
                      <span className="text-[10px] text-slate-600">{count} shots</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-1 border-t-2 border-emerald-800 pt-1 text-center text-[10px] uppercase tracking-[0.16em] text-slate-400">
                Back line
              </div>
            </div>
            <aside className="flex flex-col justify-center rounded-lg bg-slate-50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Crosshair className="h-4 w-4 text-blue-700" />
                Zone summary
              </div>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                {heatmapShots.length}
              </p>
              <p className="text-sm text-slate-500">shots in the current heatmap selection</p>
              <div className="mt-4 border-t border-slate-200 pt-3">
                {heatmapShots.length ? (
                  <p className="text-sm leading-6 text-slate-600">
                    Most targeted:{" "}
                    <strong className="capitalize text-slate-900">
                      {
                        ZONE_LABELS[
                          zoneCounts.reduce((top, item) => (item.count > top.count ? item : top))
                            .zone
                        ]
                      }
                    </strong>{" "}
                    ({Math.max(...zoneCounts.map((zone) => zone.count))} shots)
                  </p>
                ) : (
                  <p className="text-sm text-slate-500">
                    No shots match these team and shot-type filters.
                  </p>
                )}
              </div>
            </aside>
          </div>
        </section>
      </div>
    </MainContainer>
  );
}
