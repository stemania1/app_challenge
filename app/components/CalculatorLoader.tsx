"use client";

import dynamic from "next/dynamic";

const ScientificCalculator = dynamic(() => import("./ScientificCalculator"), {
  ssr: false,
  loading: () => (
    <div className="mx-auto w-full max-w-md animate-pulse rounded-2xl border border-navy-700/40 bg-navy-900 p-4 shadow-xl shadow-navy-950/30">
      <div className="mb-6 h-12 rounded bg-navy-800" />
      <div className="mb-4 h-24 rounded-xl bg-chart/80" />
      <div className="grid grid-cols-5 gap-1.5">
        {Array.from({ length: 35 }).map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-navy-800/80" />
        ))}
      </div>
    </div>
  ),
});

export default function CalculatorLoader() {
  return <ScientificCalculator />;
}
