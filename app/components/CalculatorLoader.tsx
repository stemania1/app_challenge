"use client";

import dynamic from "next/dynamic";

const ScientificCalculator = dynamic(() => import("./ScientificCalculator"), {
  ssr: false,
  loading: () => (
    <div className="mx-auto w-full max-w-md animate-pulse rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-6 h-12 rounded bg-zinc-100 dark:bg-zinc-800" />
      <div className="mb-4 h-24 rounded-xl bg-zinc-50 dark:bg-zinc-950" />
      <div className="grid grid-cols-5 gap-1.5">
        {Array.from({ length: 35 }).map((_, i) => (
          <div
            key={i}
            className="h-12 rounded-xl bg-zinc-100 dark:bg-zinc-800"
          />
        ))}
      </div>
    </div>
  ),
});

export default function CalculatorLoader() {
  return <ScientificCalculator />;
}
