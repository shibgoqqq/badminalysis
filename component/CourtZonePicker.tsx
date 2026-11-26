"use client";

import { TARGET_ZONES, type TargetZone } from "@/types/Types";

/** Opponent half of the court, net at the top. Click a cell to set target_zone. */
export function CourtZonePicker({
  value,
  onChange,
}: {
  value: TargetZone | null;
  onChange: (z: TargetZone) => void;
}) {
  return (
    <div role="radiogroup" aria-label="Target zone" className="grid gap-1">
      <div className="h-1.5 rounded bg-[repeating-linear-gradient(90deg,#1c1917_0_6px,transparent_6px_10px)]" />
      <div className="grid grid-cols-3 grid-rows-3 border-2 border-t-0 border-emerald-800 bg-emerald-50">
        {TARGET_ZONES.map((z) => (
          <button
            key={z}
            type="button"
            role="radio"
            aria-checked={value === z}
            onClick={() => onChange(z)}
            className={`h-14 border border-emerald-800/30 text-xs capitalize focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-700 ${
              value === z
                ? "bg-emerald-800 font-bold text-white"
                : "text-emerald-800 hover:bg-emerald-800/15"
            }`}
          >
            {z.replace("_", " ")}
          </button>
        ))}
      </div>
      <div className="border-t-2 border-emerald-800 pt-0.5 text-center text-[11px] text-stone-500">
        back line
      </div>
    </div>
  );
}
