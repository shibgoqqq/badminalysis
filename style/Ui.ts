// Shared Tailwind class strings, so the pages stay short.
export const ui = {
  page: "min-h-screen bg-stone-50 text-sm text-stone-900",
  main: "mx-auto grid max-w-6xl gap-5 p-6",
  panel: "grid content-start gap-3 rounded-lg border border-stone-200 bg-white p-4",
  title: "text-base font-semibold",
  hint: "text-xs text-stone-500",
  empty: "rounded-md border border-dashed border-stone-300 p-3 text-center text-stone-500",
  error: "text-xs text-red-700",
  label: "grid gap-1 text-xs text-stone-500",
  input:
    "h-9 rounded-md border border-stone-300 bg-white px-2.5 text-sm text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700",
  btn: "inline-flex h-9 items-center justify-center rounded-md bg-emerald-800 px-4 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2",
  btnGhost:
    "inline-flex h-9 cursor-pointer items-center justify-center rounded-md border border-stone-300 bg-white px-3 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40",
  btnDanger: "rounded px-2 py-1 text-xs text-red-700 hover:bg-red-50",
  item: "flex items-center justify-between gap-2 rounded-md border border-stone-200 bg-white px-3 py-2",
  chip: "h-8 rounded-full border px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700",
  chipOff: "border-stone-300 bg-white text-stone-900 hover:border-emerald-700",
  chipOn: "border-emerald-800 bg-emerald-800 font-semibold text-white",
  tag: "rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800",
};

export const chipClass = (on: boolean) => `${ui.chip} ${on ? ui.chipOn : ui.chipOff}`;
