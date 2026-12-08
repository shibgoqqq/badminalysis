"use client";

import { usePathname } from "next/navigation";
import { ui } from "../style/Ui";

export function LabelingNav({
  onExport,
  onImport,
}: {
  onExport: () => void;
  onImport: (f: File) => void;
}) {
  const pathname = usePathname();
  const isMatchPage = pathname === "/labeling";
  const isFormPage = pathname === "/labeling/form";

  return (
    <header className="sticky top-14 z-10 flex min-h-12 flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2">
      <div>
        <p className="text-sm font-semibold text-slate-900">
          {isMatchPage ? "Match setup" : "Shot labeling"}
        </p>
      </div>
      <div className="ml-auto flex gap-2">
        {isMatchPage && (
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
        )}
        {isFormPage && (
          <button className={ui.btnGhost} onClick={onExport}>
            Export JSON
          </button>
        )}
      </div>
    </header>
  );
}
