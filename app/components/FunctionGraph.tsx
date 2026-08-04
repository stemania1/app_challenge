"use client";

import { useMemo } from "react";
import { evaluateAt, type AngleMode } from "../lib/calculator";

interface FunctionGraphProps {
  expression: string;
  angleMode: AngleMode;
  xMin?: number;
  xMax?: number;
}

const SAMPLE_COUNT = 400;
const DEFAULT_X_MIN = -10;
const DEFAULT_X_MAX = 10;

interface Point {
  x: number;
  y: number;
}

function sampleFunction(
  expression: string,
  angleMode: AngleMode,
  xMin: number,
  xMax: number,
): { segments: Point[][]; yMin: number; yMax: number; error: string | null } {
  if (!expression.trim()) {
    return { segments: [], yMin: -10, yMax: 10, error: "Enter a function of x" };
  }

  const segments: Point[][] = [];
  let current: Point[] = [];
  let yMin = Infinity;
  let yMax = -Infinity;
  let error: string | null = null;
  const step = (xMax - xMin) / SAMPLE_COUNT;

  for (let i = 0; i <= SAMPLE_COUNT; i++) {
    const x = xMin + i * step;
    try {
      const y = evaluateAt(expression, x, angleMode);
      if (Math.abs(y) > 1e6) {
        if (current.length > 0) {
          segments.push(current);
          current = [];
        }
        continue;
      }
      if (current.length > 0) {
        const prev = current[current.length - 1];
        if (Math.abs(y - prev.y) > 20) {
          segments.push(current);
          current = [];
        }
      }
      current.push({ x, y });
      yMin = Math.min(yMin, y);
      yMax = Math.max(yMax, y);
    } catch {
      if (current.length > 0) {
        segments.push(current);
        current = [];
      }
      if (i === 0) {
        error = "Invalid function";
      }
    }
  }

  if (current.length > 0) {
    segments.push(current);
  }

  if (!Number.isFinite(yMin) || !Number.isFinite(yMax)) {
    return { segments: [], yMin: -10, yMax: 10, error: error ?? "Invalid function" };
  }

  const yPad = Math.max((yMax - yMin) * 0.1, 1);
  return {
    segments,
    yMin: yMin - yPad,
    yMax: yMax + yPad,
    error,
  };
}
function formatTick(n: number): string {
  if (Math.abs(n) < 0.001 && n !== 0) return n.toExponential(1);
  if (Number.isInteger(n)) return String(n);
  return parseFloat(n.toFixed(1)).toString();
}

export default function FunctionGraph({
  expression,
  angleMode,
  xMin = DEFAULT_X_MIN,
  xMax = DEFAULT_X_MAX,
}: FunctionGraphProps) {
  const width = 560;
  const height = 340;
  const padLeft = 40;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 36;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const { segments, yMin, yMax, error } = useMemo(
    () => sampleFunction(expression, angleMode, xMin, xMax),
    [expression, angleMode, xMin, xMax],
  );

  const toPlotX = (x: number) => padLeft + ((x - xMin) / (xMax - xMin)) * plotWidth;
  const toPlotY = (y: number) => padTop + plotHeight - ((y - yMin) / (yMax - yMin)) * plotHeight;

  const axisX = toPlotX(0);
  const axisY = toPlotY(0);
  const showAxisX = axisX >= padLeft && axisX <= width - padRight;
  const showAxisY = axisY >= padTop && axisY <= height - padBottom;

  const gridLinesX = [];
  const gridLinesY = [];
  const xStep = xMax - xMin <= 20 ? 2 : 5;
  const yRange = yMax - yMin;
  const yStep = yRange <= 20 ? 2 : yRange <= 50 ? 5 : 10;

  for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax; x += xStep) {
    gridLinesX.push(x);
  }
  for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax; y += yStep) {
    gridLinesY.push(y);
  }

  const pathData = segments
    .map((segment) =>
      segment
        .map((p, i) => {
          const sx = toPlotX(p.x);
          const sy = toPlotY(p.y);
          return `${i === 0 ? "M" : "L"} ${sx.toFixed(2)} ${sy.toFixed(2)}`;
        })
        .join(" "),
    )
    .join(" ");

  const xAxisY = showAxisX ? axisY : height - padBottom;
  const yAxisX = showAxisY ? axisX : padLeft;

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full rounded-xl border border-navy-700/50 bg-navy-950"
        role="img"
        aria-label={`Chart of f(x) = ${expression || "empty"}`}
      >
        {gridLinesX.map((x) => (
          <line
            key={`gx-${x}`}
            x1={toPlotX(x)}
            y1={padTop}
            x2={toPlotX(x)}
            y2={height - padBottom}
            className="stroke-navy-800"
            strokeWidth="1"
          />
        ))}
        {gridLinesY.map((y) => (
          <line
            key={`gy-${y}`}
            x1={padLeft}
            y1={toPlotY(y)}
            x2={width - padRight}
            y2={toPlotY(y)}
            className="stroke-navy-800"
            strokeWidth="1"
          />
        ))}

        {showAxisY && (
          <line
            x1={axisX}
            y1={padTop}
            x2={axisX}
            y2={height - padBottom}
            className="stroke-mist-300"
            strokeWidth="1.5"
          />
        )}
        {showAxisX && (
          <line
            x1={padLeft}
            y1={axisY}
            x2={width - padRight}
            y2={axisY}
            className="stroke-mist-300"
            strokeWidth="1.5"
          />
        )}

        {pathData && (
          <path
            d={pathData}
            fill="none"
            className="stroke-brass-400"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {gridLinesX.map((x) => (
          <text
            key={`xl-${x}`}
            x={toPlotX(x)}
            y={height - padBottom + 16}
            textAnchor="middle"
            className="fill-mist-300 text-[11px] font-mono"
          >
            {formatTick(x)}
          </text>
        ))}
        {gridLinesY.map((y) => (
          <text
            key={`yl-${y}`}
            x={padLeft - 6}
            y={toPlotY(y) + 4}
            textAnchor="end"
            className="fill-mist-300 text-[11px] font-mono"
          >
            {formatTick(y)}
          </text>
        ))}

        <text
          x={width - padRight + 2}
          y={xAxisY + 4}
          textAnchor="start"
          className="fill-brass-400 text-sm font-medium italic"
        >
          x
        </text>
        <text
          x={yAxisX - 4}
          y={padTop - 6}
          textAnchor="end"
          className="fill-brass-400 text-sm font-medium italic"
        >
          y
        </text>
      </svg>

      {error && segments.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-navy-950/85">
          <p className="text-sm text-mist-300">{error}</p>
        </div>
      )}
    </div>
  );
}
