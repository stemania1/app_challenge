import Link from "next/link";
import CalculatorLoader from "./components/CalculatorLoader";

export default function Home() {
  return (
    <main className="mariner-horizon relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden p-4 sm:p-8">
      <div
        className="mariner-waves pointer-events-none absolute inset-x-0 bottom-0 h-32 opacity-80"
        aria-hidden
      />
      <div className="relative z-10 w-full">
        <CalculatorLoader />
      </div>
      <Link
        href="/styleguide"
        className="relative z-10 mt-8 text-sm font-medium tracking-wide text-navy-700/70 transition-colors hover:text-navy-900"
      >
        Style guide →
      </Link>
    </main>
  );
}
