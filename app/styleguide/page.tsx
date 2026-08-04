import Link from "next/link";

const COLORS = [
  {
    name: "Navy 950",
    token: "--navy-950",
    hex: "#061525",
    role: "Deepest hull / chart plot background",
    swatch: "bg-navy-950",
  },
  {
    name: "Navy 900",
    token: "--navy-900",
    hex: "#0c2340",
    role: "Calculator shell, brand ink",
    swatch: "bg-navy-900",
  },
  {
    name: "Navy 800",
    token: "--navy-800",
    hex: "#143556",
    role: "Function keys, secondary surfaces",
    swatch: "bg-navy-800",
  },
  {
    name: "Navy 700",
    token: "--navy-700",
    hex: "#1e4a6e",
    role: "Borders, wave accents",
    swatch: "bg-navy-700",
  },
  {
    name: "Mist 100",
    token: "--mist-100",
    hex: "#e4eef5",
    role: "Horizon page background",
    swatch: "bg-mist-100",
  },
  {
    name: "Chart",
    token: "--chart",
    hex: "#e8f0f4",
    role: "Display / instrument readout",
    swatch: "bg-chart",
  },
  {
    name: "Foam",
    token: "--foam",
    hex: "#f7fbfd",
    role: "Number keys",
    swatch: "bg-foam",
  },
  {
    name: "Brass 500",
    token: "--brass-500",
    hex: "#c4a35a",
    role: "Equals, operators, chart curve",
    swatch: "bg-brass-500",
  },
  {
    name: "Tide 500",
    token: "--tide-500",
    hex: "#2f7f7b",
    role: "Action keys (clear, mode)",
    swatch: "bg-tide-500",
  },
  {
    name: "Buoy",
    token: "--buoy",
    hex: "#c23b22",
    role: "Errors only",
    swatch: "bg-buoy",
  },
] as const;

const TYPE_SAMPLES = [
  {
    label: "Display — Cormorant Garamond",
    className:
      "font-[family-name:var(--font-cormorant)] text-5xl font-semibold tracking-tight text-navy-900",
    sample: "Mariner",
    usage: "Brand wordmark and section titles",
  },
  {
    label: "UI — Outfit",
    className: "font-sans text-base font-medium text-navy-900",
    sample: "Soundings & bearings · Degrees",
    usage: "Buttons, labels, body copy",
  },
  {
    label: "Instrument — IBM Plex Mono",
    className: "font-mono text-4xl font-medium tracking-tight text-navy-900",
    sample: "3.14159265",
    usage: "Expression, result, graph ticks",
  },
] as const;

const BUTTON_KINDS = [
  {
    label: "7",
    kind: "Number",
    className: "bg-foam text-navy-900 shadow-sm shadow-navy-950/20",
  },
  {
    label: "÷",
    kind: "Operator",
    className:
      "bg-brass-500/20 text-brass-400 border border-brass-500/25",
  },
  {
    label: "sin",
    kind: "Function",
    className: "bg-navy-800 text-mist-200 border border-navy-700/80",
  },
  {
    label: "C",
    kind: "Action",
    className:
      "bg-tide-600/40 text-tide-400 border border-tide-500/30",
  },
  {
    label: "=",
    kind: "Equals",
    className:
      "bg-brass-500 text-navy-950 font-semibold shadow-md shadow-brass-500/25",
  },
] as const;

export default function StyleGuidePage() {
  return (
    <main className="mariner-horizon min-h-screen">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="mariner-rise mb-14">
          <Link
            href="/"
            className="mb-8 inline-block text-sm font-medium text-navy-700/70 transition-colors hover:text-navy-900"
          >
            ← Back to calculator
          </Link>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-navy-700/70">
            Design system
          </p>
          <h1 className="font-[family-name:var(--font-cormorant)] text-5xl font-semibold tracking-tight text-navy-900 sm:text-6xl">
            Mariner Style Guide
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-ink-muted">
            Visual language for a chartroom calculator: deep navy hull, brass
            instrument accents, cool mist atmosphere, and type that feels like
            a ship&apos;s log beside a modern panel.
          </p>
        </header>

        <section className="mariner-rise-delay mb-16">
          <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-navy-900">
            Principles
          </h2>
          <ul className="mt-6 space-y-4 text-ink-muted">
            <li>
              <span className="font-semibold text-navy-900">Hull &amp; horizon.</span>{" "}
              The calculator is a solid navy instrument; the page is open sky and
              water mist — never a flat gray slab.
            </li>
            <li>
              <span className="font-semibold text-navy-900">Brass sparingly.</span>{" "}
              Gold is for confirmation and operators (=, ÷, ×). Don&apos;t flood
              the panel with it.
            </li>
            <li>
              <span className="font-semibold text-navy-900">Chart paper readout.</span>{" "}
              Cool blue-white display only — no warm parchment or terracotta.
            </li>
            <li>
              <span className="font-semibold text-navy-900">Motion with purpose.</span>{" "}
              Soft rise on load, drifting waves in the horizon, brass pulse on
              active mode — presence, not noise.
            </li>
          </ul>
        </section>

        <section className="mb-16">
          <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-navy-900">
            Color
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Tokens live in <code className="font-mono text-navy-800">app/globals.css</code>{" "}
            and map to Tailwind via <code className="font-mono text-navy-800">@theme</code>.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {COLORS.map((c) => (
              <div
                key={c.token}
                className="flex overflow-hidden rounded-xl border border-navy-800/10 bg-foam/60 shadow-sm"
              >
                <div className={`w-20 shrink-0 ${c.swatch}`} />
                <div className="px-3 py-2.5">
                  <p className="text-sm font-semibold text-navy-900">{c.name}</p>
                  <p className="font-mono text-xs text-ink-muted">
                    {c.hex} · {c.token}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted">{c.role}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-navy-900">
            Typography
          </h2>
          <div className="mt-6 space-y-6">
            {TYPE_SAMPLES.map((t) => (
              <div
                key={t.label}
                className="rounded-xl border border-navy-800/10 bg-foam/70 px-5 py-5"
              >
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                  {t.label}
                </p>
                <p className={t.className}>{t.sample}</p>
                <p className="mt-2 text-sm text-ink-muted">{t.usage}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-navy-900">
            Buttons
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Five kinds on the navy shell. Radius: <code className="font-mono">rounded-xl</code>.
            Height: 48px. Active press: slight scale.
          </p>
          <div className="mt-6 rounded-2xl border border-navy-700/50 bg-navy-900 p-5 shadow-xl shadow-navy-950/30">
            <div className="flex flex-wrap gap-2">
              {BUTTON_KINDS.map((b) => (
                <div key={b.kind} className="text-center">
                  <div
                    className={`flex h-12 w-14 items-center justify-center rounded-xl text-sm font-medium ${b.className}`}
                  >
                    {b.label}
                  </div>
                  <p className="mt-2 text-[11px] font-medium text-mist-300">
                    {b.kind}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mb-16">
          <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-navy-900">
            Surfaces
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-navy-700/50 bg-navy-900 p-5 text-mist-200 shadow-xl shadow-navy-950/30 ring-1 ring-brass-500/15">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brass-400">
                Shell
              </p>
              <p className="mt-2 text-sm">
                Navy 900 body, navy 700 border, faint brass ring. Holds keys and
                display.
              </p>
            </div>
            <div className="rounded-2xl border border-navy-700/30 bg-chart p-5 text-navy-900 shadow-inner">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Display
              </p>
              <p className="mt-2 font-mono text-3xl font-medium">42.0</p>
              <p className="mt-2 text-sm text-ink-muted">
                Chart paper inset for expressions and results.
              </p>
            </div>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-navy-900">
            Do / Don&apos;t
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-tide-500/30 bg-tide-500/10 px-4 py-4">
              <p className="text-sm font-semibold text-tide-600">Do</p>
              <ul className="mt-2 space-y-1.5 text-sm text-navy-800">
                <li>Lead with the Mariner wordmark</li>
                <li>Keep number keys foam on navy</li>
                <li>Use buoy red only for errors</li>
                <li>Prefer cool mist over flat white</li>
              </ul>
            </div>
            <div className="rounded-xl border border-buoy/25 bg-buoy/10 px-4 py-4">
              <p className="text-sm font-semibold text-buoy">Don&apos;t</p>
              <ul className="mt-2 space-y-1.5 text-sm text-navy-800">
                <li>Swap in purple gradients or neon glow</li>
                <li>Warm cream / terracotta chart paper</li>
                <li>Default system fonts for brand type</li>
                <li>Card-stack the first viewport</li>
              </ul>
            </div>
          </div>
        </section>

        <footer className="border-t border-navy-800/10 pt-8 text-sm text-ink-muted">
          Tokens: <code className="font-mono text-navy-800">app/globals.css</code>
          {" · "}
          Fonts: <code className="font-mono text-navy-800">app/layout.tsx</code>
        </footer>
      </div>
    </main>
  );
}
