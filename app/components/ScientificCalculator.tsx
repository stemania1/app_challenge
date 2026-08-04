"use client";

import { useCallback, useEffect, useState } from "react";
import {
  evaluate,
  formatResult,
  type AngleMode,
} from "../lib/calculator";
import FunctionGraph from "./FunctionGraph";

type ViewMode = "calc" | "graph";
type ButtonKind = "num" | "op" | "fn" | "action" | "equals";

interface CalcButton {
  label: string;
  value: string;
  kind: ButtonKind;
  span?: number;
}

const CALC_BUTTONS: CalcButton[] = [
  { label: "DEG", value: "mode", kind: "action" },
  { label: "(", value: "(", kind: "fn" },
  { label: ")", value: ")", kind: "fn" },
  { label: "⌫", value: "backspace", kind: "action" },
  { label: "C", value: "clear", kind: "action" },

  { label: "sin", value: "sin(", kind: "fn" },
  { label: "cos", value: "cos(", kind: "fn" },
  { label: "tan", value: "tan(", kind: "fn" },
  { label: "π", value: "π", kind: "fn" },
  { label: "e", value: "e", kind: "fn" },

  { label: "x²", value: "^2", kind: "fn" },
  { label: "xʸ", value: "^", kind: "op" },
  { label: "√", value: "sqrt(", kind: "fn" },
  { label: "ln", value: "ln(", kind: "fn" },
  { label: "log", value: "log(", kind: "fn" },

  { label: "7", value: "7", kind: "num" },
  { label: "8", value: "8", kind: "num" },
  { label: "9", value: "9", kind: "num" },
  { label: "÷", value: "÷", kind: "op" },
  { label: "n!", value: "!", kind: "fn" },

  { label: "4", value: "4", kind: "num" },
  { label: "5", value: "5", kind: "num" },
  { label: "6", value: "6", kind: "num" },
  { label: "×", value: "×", kind: "op" },
  { label: "±", value: "negate", kind: "action" },

  { label: "1", value: "1", kind: "num" },
  { label: "2", value: "2", kind: "num" },
  { label: "3", value: "3", kind: "num" },
  { label: "−", value: "-", kind: "op" },
  { label: "%", value: "%", kind: "fn" },

  { label: "0", value: "0", kind: "num", span: 2 },
  { label: ".", value: ".", kind: "num" },
  { label: "=", value: "equals", kind: "equals" },
  { label: "+", value: "+", kind: "op" },
];

const GRAPH_PRESETS = ["sin(x)", "cos(x)", "x^2", "x^3 - 2*x", "sqrt(x)", "1/x"];

const KIND_STYLES: Record<ButtonKind, string> = {
  num: "bg-foam text-navy-900 hover:bg-mist-100 shadow-sm shadow-navy-950/20",
  op: "bg-brass-500/20 text-brass-400 hover:bg-brass-500/30 border border-brass-500/25",
  fn: "bg-navy-800 text-mist-200 hover:bg-navy-700 border border-navy-700/80",
  action: "bg-tide-600/40 text-tide-400 hover:bg-tide-600/55 border border-tide-500/30",
  equals:
    "bg-brass-500 text-navy-950 hover:bg-brass-400 font-semibold shadow-md shadow-brass-500/25",
};

function needsOperatorBefore(value: string): boolean {
  return /^[\d.)%!πex]$/.test(value.slice(-1));
}

function getButtons(viewMode: ViewMode): CalcButton[] {
  if (viewMode === "calc") return CALC_BUTTONS;
  return CALC_BUTTONS.map((btn) =>
    btn.value === "%" ? { ...btn, label: "x", value: "x" } : btn,
  );
}

export default function ScientificCalculator() {
  const [viewMode, setViewMode] = useState<ViewMode>("calc");
  const [expression, setExpression] = useState("");
  const [graphExpression, setGraphExpression] = useState("sin(x)");
  const [display, setDisplay] = useState("0");
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [error, setError] = useState(false);

  const setActiveExpression = viewMode === "calc" ? setExpression : setGraphExpression;

  const compute = useCallback(
    (expr: string) => {
      try {
        const result = evaluate(expr, angleMode);
        setDisplay(formatResult(result));
        setError(false);
        return true;
      } catch {
        setDisplay("Error");
        setError(true);
        return false;
      }
    },
    [angleMode],
  );

  const handleInput = useCallback(
    (value: string) => {
      if (value === "clear") {
        setActiveExpression("");
        if (viewMode === "calc") {
          setDisplay("0");
          setError(false);
        }
        return;
      }

      if (value === "backspace") {
        if (viewMode === "calc" && error) {
          setExpression("");
          setDisplay("0");
          setError(false);
          return;
        }
        setActiveExpression((prev) => {
          const next = prev.slice(0, -1);
          if (viewMode === "calc" && !next) setDisplay("0");
          return next;
        });
        return;
      }

      if (value === "mode") {
        setAngleMode((m) => (m === "deg" ? "rad" : "deg"));
        return;
      }

      if (value === "equals") {
        if (viewMode === "graph") return;
        if (!expression.trim()) return;
        compute(expression);
        return;
      }

      if (viewMode === "calc" && error) {
        setError(false);
        setExpression("");
        setDisplay("0");
      }

      if (value === "negate") {
        setActiveExpression((prev) => {
          const match = prev.match(/(-?\d+\.?\d*)$/);
          if (match) {
            const num = match[1];
            const start = prev.slice(0, -num.length);
            const negated = num.startsWith("-") ? num.slice(1) : `-${num}`;
            return start + negated;
          }
          return prev ? `(-${prev})` : "-";
        });
        return;
      }

      if (value === "^2") {
        setActiveExpression((prev) => (prev ? `${prev}^2` : "0^2"));
        return;
      }

      setActiveExpression((prev) => {
        let next = prev;

        if (["+", "-", "×", "÷", "^"].includes(value)) {
          if (!next) return value === "-" ? "-" : next;
          if (needsOperatorBefore(next)) {
            next += value;
          } else if (value === "-" && /[+\-×÷^]$/.test(next)) {
            next += "-";
          }
          return next;
        }

        if (value === "!" || value === "%") {
          if (next && needsOperatorBefore(next)) {
            return next + value;
          }
          return next;
        }

        if (value === "x") {
          if (next.endsWith("x")) {
            return next;
          }
          if (next && needsOperatorBefore(next)) {
            return next + "*" + value;
          }
          return next + value;
        }

        if (value === ".") {
          const lastNum = next.match(/(\d+\.?\d*)$/);
          if (lastNum && lastNum[1].includes(".")) return next;
        }

        return next + value;
      });

      if (viewMode === "calc" && /^[\d.]$/.test(value)) {
        setDisplay((prev) => (prev === "0" || error ? value : prev + value));
      }
    },
    [angleMode, compute, error, expression, setActiveExpression, viewMode],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key >= "0" && e.key <= "9") handleInput(e.key);
      else if (e.key === ".") handleInput(".");
      else if (e.key === "+") handleInput("+");
      else if (e.key === "-") handleInput("-");
      else if (e.key === "*") handleInput("×");
      else if (e.key === "/") {
        e.preventDefault();
        handleInput("÷");
      } else if (e.key === "^") handleInput("^");
      else if (e.key === "(") handleInput("(");
      else if (e.key === ")") handleInput(")");
      else if (e.key === "Enter" || e.key === "=") handleInput("equals");
      else if (e.key === "Backspace") handleInput("backspace");
      else if (e.key === "Escape") handleInput("clear");
      else if (e.key === "%") handleInput("%");
      else if (e.key === "!") handleInput("!");
      else if (e.key === "x" && viewMode === "graph") handleInput("x");
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleInput, viewMode]);

  const buttons = getButtons(viewMode);

  return (
    <div
      className={`mx-auto w-full mariner-rise ${viewMode === "graph" ? "max-w-2xl" : "max-w-md"}`}
    >
      <div className="mb-6 text-center">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-navy-700/70">
          Soundings &amp; bearings
        </p>
        <h1 className="font-[family-name:var(--font-cormorant)] text-4xl font-semibold tracking-tight text-navy-900 sm:text-5xl">
          Mariner
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          Scientific calculator · {angleMode === "deg" ? "Degrees" : "Radians"}
        </p>
      </div>

      <div className="mariner-rise-delay mb-4 flex rounded-xl border border-navy-800/15 bg-navy-900/8 p-1 backdrop-blur-sm">
        {(["calc", "graph"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setViewMode(mode)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
              viewMode === mode
                ? "bg-navy-900 text-foam shadow-sm shadow-navy-950/20"
                : "text-ink-muted hover:text-navy-900"
            }`}
          >
            {mode === "calc" ? "Calculate" : "Chart"}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-navy-700/50 bg-navy-900 p-4 shadow-2xl shadow-navy-950/40 ring-1 ring-brass-500/15">
        {viewMode === "graph" && (
          <div className="mb-4 space-y-3">
            <div className="rounded-xl border border-navy-700/40 bg-chart px-4 py-3">
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                f(x) =
              </label>
              <input
                type="text"
                value={graphExpression}
                onChange={(e) => setGraphExpression(e.target.value)}
                className="w-full bg-transparent font-mono text-lg text-navy-900 outline-none"
                placeholder="sin(x)"
                spellCheck={false}
              />
            </div>

            <FunctionGraph expression={graphExpression} angleMode={angleMode} />

            <div className="flex flex-wrap gap-1.5">
              {GRAPH_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setGraphExpression(preset)}
                  className="rounded-lg border border-navy-700/60 bg-navy-800 px-2.5 py-1 font-mono text-xs text-mist-200 transition-colors hover:border-brass-500/40 hover:text-brass-400"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        )}

        {viewMode === "calc" && (
          <div className="mb-4 rounded-xl border border-navy-700/30 bg-chart px-4 py-5 text-right shadow-inner">
            <div className="h-5 truncate font-mono text-sm text-ink-muted">
              {expression || "\u00A0"}
            </div>
            <div
              className={`mt-1 truncate font-mono text-4xl font-medium tracking-tight ${
                error ? "text-buoy" : "text-navy-900"
              }`}
            >
              {display}
            </div>
          </div>
        )}

        <div className="grid grid-cols-5 gap-1.5">
          {buttons.map((btn) => (
            <button
              key={btn.label + btn.value + viewMode}
              type="button"
              onClick={() => handleInput(btn.value)}
              className={`flex h-12 items-center justify-center rounded-xl text-sm font-medium transition-all active:scale-95 ${KIND_STYLES[btn.kind]} ${
                btn.span === 2 ? "col-span-2" : ""
              } ${
                btn.value === "mode" && angleMode === "rad"
                  ? "mariner-mode-active ring-2 ring-brass-500/50"
                  : ""
              }`}
            >
              {btn.value === "mode" ? angleMode.toUpperCase() : btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
