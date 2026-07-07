"use client";

import { useCallback, useEffect, useState } from "react";
import {
  evaluate,
  formatResult,
  type AngleMode,
} from "../lib/calculator";

type ButtonKind = "num" | "op" | "fn" | "action" | "equals";

interface CalcButton {
  label: string;
  value: string;
  kind: ButtonKind;
  span?: number;
}

const BUTTONS: CalcButton[] = [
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

const KIND_STYLES: Record<ButtonKind, string> = {
  num: "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700",
  op: "bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:bg-amber-400/15 dark:text-amber-300 dark:hover:bg-amber-400/25",
  fn: "bg-zinc-200/80 text-zinc-700 hover:bg-zinc-300/80 dark:bg-zinc-700/80 dark:text-zinc-300 dark:hover:bg-zinc-600/80",
  action: "bg-zinc-300/60 text-zinc-600 hover:bg-zinc-400/60 dark:bg-zinc-600/60 dark:text-zinc-400 dark:hover:bg-zinc-500/60",
  equals:
    "bg-amber-500 text-white hover:bg-amber-600 dark:bg-amber-500 dark:hover:bg-amber-400 font-semibold",
};

function needsOperatorBefore(value: string): boolean {
  return /^[\d.)%!πe]$/.test(value.slice(-1));
}

export default function ScientificCalculator() {
  const [expression, setExpression] = useState("");
  const [display, setDisplay] = useState("0");
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [error, setError] = useState(false);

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
        setExpression("");
        setDisplay("0");
        setError(false);
        return;
      }

      if (value === "backspace") {
        if (error) {
          setExpression("");
          setDisplay("0");
          setError(false);
          return;
        }
        setExpression((prev) => {
          const next = prev.slice(0, -1);
          if (!next) setDisplay("0");
          return next;
        });
        return;
      }

      if (value === "mode") {
        setAngleMode((m) => (m === "deg" ? "rad" : "deg"));
        return;
      }

      if (value === "equals") {
        if (!expression.trim()) return;
        compute(expression);
        return;
      }

      if (error) {
        setError(false);
        setExpression("");
        setDisplay("0");
      }

      if (value === "negate") {
        setExpression((prev) => {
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
        setExpression((prev) => (prev ? `${prev}^2` : "0^2"));
        return;
      }

      setExpression((prev) => {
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

        if (value === ".") {
          const lastNum = next.match(/(\d+\.?\d*)$/);
          if (lastNum && lastNum[1].includes(".")) return next;
        }

        return next + value;
      });

      if (/^[\d.]$/.test(value)) {
        setDisplay((prev) => (prev === "0" || error ? value : prev + value));
      }
    },
    [angleMode, compute, error, expression],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleInput]);

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="mb-6 text-center">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Scientific Calculator
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          {angleMode === "deg" ? "Degrees" : "Radians"}
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mb-4 rounded-xl bg-zinc-50 px-4 py-5 text-right dark:bg-zinc-950">
          <div className="h-5 truncate font-mono text-sm text-zinc-400 dark:text-zinc-500">
            {expression || "\u00A0"}
          </div>
          <div
            className={`mt-1 truncate font-mono text-4xl font-light tracking-tight ${
              error ? "text-red-500" : "text-zinc-900 dark:text-zinc-50"
            }`}
          >
            {display}
          </div>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {BUTTONS.map((btn) => (
            <button
              key={btn.label + btn.value}
              type="button"
              onClick={() => handleInput(btn.value)}
              className={`flex h-12 items-center justify-center rounded-xl text-sm font-medium transition-colors active:scale-95 ${KIND_STYLES[btn.kind]} ${
                btn.span === 2 ? "col-span-2" : ""
              } ${btn.value === "mode" ? (angleMode === "rad" ? "ring-2 ring-amber-500/50" : "") : ""}`}
            >
              {btn.value === "mode" ? angleMode.toUpperCase() : btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
