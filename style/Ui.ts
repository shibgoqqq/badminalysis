// Shared Tailwind class strings, so the pages stay short.
export const ui = {
  page: "min-h-screen bg-slate-50 text-sm text-slate-900",
  main: "mx-auto grid max-w-6xl gap-5 p-6",
  panel: "grid content-start gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm",
  title: "text-base font-semibold",
  hint: "text-xs text-slate-500",
  empty: "rounded-md border border-dashed border-slate-300 p-3 text-center text-slate-500",
  error: "text-xs text-red-700",
  label: "grid gap-1 text-xs text-slate-500",
  input:
    "h-9 rounded-md border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700",
  btn: "inline-flex h-9 items-center justify-center rounded-md bg-blue-700 px-4 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2",
  btnGhost:
    "inline-flex h-9 cursor-pointer items-center justify-center rounded-md border border-slate-300 bg-white px-3 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40",
  btnDanger: "rounded px-2 py-1 text-xs text-red-700 hover:bg-red-50",
  item: "flex items-center justify-between gap-2 rounded-md border border-slate-200 bg-white px-3 py-2",
  chip: "h-8 rounded-full border px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700",
  chipOff: "border-slate-300 bg-white text-slate-900 hover:border-blue-700",
  chipOn: "border-blue-700 bg-blue-700 font-semibold text-white",
  tag: "rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800",
};

export const chipClass = (on: boolean) => `${ui.chip} ${on ? ui.chipOn : ui.chipOff}`;
