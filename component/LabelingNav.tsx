"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ui } from "../style/Ui";

const LINKS = [
  { href: "/labeling/match", label: "Match & players" },
  { href: "/labeling/shot", label: "Shots" },
];

export function LabelingNav({
  onExport,
  onImport,
}: {
  onExport: () => void;
  onImport: (f: File) => void;
}) {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-10 flex flex-row-reverse flex-wrap items-center gap-6 border-b border-stone-200 bg-white px-6 py-2.5">
      {/* <strong className="text-base">Rally Labeler</strong>
      <nav className="flex flex-1 gap-1">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`rounded-md px-3 py-1.5 ${
              path === l.href
                ? "bg-emerald-100 font-semibold text-emerald-800"
                : "text-stone-500 hover:bg-stone-100"
            }`}
          >
            {l.label}
          </Link>
        ))}
      </nav> */}
      <div className="flex gap-2">
        <label className={ui.btnGhost}>
          Import JSON
          <input
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImport(f);
              e.target.value = "";
            }}
          />
        </label>
        <button className={ui.btnGhost} onClick={onExport}>
          Export JSON
        </button>
      </div>
    </header>
  );
}
