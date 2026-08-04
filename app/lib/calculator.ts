export type AngleMode = "deg" | "rad";

const CONSTANTS: Record<string, number> = {
  π: Math.PI,
  pi: Math.PI,
  e: Math.E,
};

function toRadians(value: number, mode: AngleMode): number {
  return mode === "deg" ? (value * Math.PI) / 180 : value;
}

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) {
    throw new Error("Invalid factorial");
  }
  if (n > 170) {
    throw new Error("Overflow");
  }
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

type Token =
  | { type: "number"; value: number }
  | { type: "operator"; value: string }
  | { type: "function"; value: string }
  | { type: "lparen" }
  | { type: "rparen" }
  | { type: "constant"; value: string }
  | { type: "variable"; value: string }
  | { type: "percent" };

export function preprocessExpression(expression: string): string {
  return expression
    .replace(/(\d)(x)/gi, "$1*$2")
    .replace(/(\))(x)/gi, "$1*$2")
    .replace(/(x)(\()/gi, "$1*$2")
    .replace(/(\d)(\()/g, "$1*$2")
    .replace(/(\))(\()/g, "$1*$2");
}

function tokenize(expression: string, allowVariable = false): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expression.length) {
    const char = expression[i];

    if (/\s/.test(char)) {
      i++;
      continue;
    }

    if (/\d/.test(char) || (char === "." && /\d/.test(expression[i + 1] ?? ""))) {
      let num = "";
      while (i < expression.length && (/\d/.test(expression[i]) || expression[i] === ".")) {
        num += expression[i];
        i++;
      }
      tokens.push({ type: "number", value: parseFloat(num) });
      continue;
    }

    if (/[a-zA-Zπ]/.test(char)) {
      let name = "";
      while (i < expression.length && /[a-zA-Zπ]/.test(expression[i])) {
        name += expression[i];
        i++;
      }
      if (allowVariable && name.toLowerCase() === "x") {
        tokens.push({ type: "variable", value: "x" });
      } else if (name in CONSTANTS) {
        tokens.push({ type: "constant", value: name });
      } else {
        tokens.push({ type: "function", value: name.toLowerCase() });
      }
      continue;
    }

    if (char === "(") {
      tokens.push({ type: "lparen" });
      i++;
      continue;
    }

    if (char === ")") {
      tokens.push({ type: "rparen" });
      i++;
      continue;
    }

    if (char === "%") {
      tokens.push({ type: "percent" });
      i++;
      continue;
    }

    if (char === "^") {
      tokens.push({ type: "operator", value: "^" });
      i++;
      continue;
    }

    if ("+-×÷*/".includes(char)) {
      const normalized = char === "×" ? "*" : char === "÷" ? "/" : char;
      tokens.push({ type: "operator", value: normalized });
      i++;
      continue;
    }

    if (char === "!") {
      tokens.push({ type: "operator", value: "!" });
      i++;
      continue;
    }

    throw new Error("Invalid character");
  }

  return tokens;
}

class Parser {
  private tokens: Token[];
  private pos = 0;
  private angleMode: AngleMode;
  private variableValue?: number;

  constructor(tokens: Token[], angleMode: AngleMode, variableValue?: number) {
    this.tokens = tokens;
    this.angleMode = angleMode;
    this.variableValue = variableValue;
  }

  parse(): number {
    const result = this.parseExpression();
    if (this.pos < this.tokens.length) {
      throw new Error("Unexpected token");
    }
    return result;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    const token = this.tokens[this.pos];
    if (!token) throw new Error("Unexpected end");
    this.pos++;
    return token;
  }

  private parseExpression(): number {
    let left = this.parseTerm();

    while (this.peek()?.type === "operator" && ["+", "-"].includes((this.peek() as Token & { value: string }).value)) {
      const op = (this.consume() as { type: "operator"; value: string }).value;
      const right = this.parseTerm();
      left = op === "+" ? left + right : left - right;
    }

    return left;
  }

  private parseTerm(): number {
    let left = this.parsePower();

    while (this.peek()?.type === "operator" && ["*", "/"].includes((this.peek() as Token & { value: string }).value)) {
      const op = (this.consume() as { type: "operator"; value: string }).value;
      const right = this.parsePower();
      if (op === "/" && right === 0) throw new Error("Division by zero");
      left = op === "*" ? left * right : left / right;
    }

    return left;
  }

  private parsePower(): number {
    let left = this.parseUnary();

    while (this.peek()?.type === "operator" && (this.peek() as Token & { value: string }).value === "^") {
      this.consume();
      const right = this.parseUnary();
      left = Math.pow(left, right);
    }

    return left;
  }

  private parseUnary(): number {
    if (this.peek()?.type === "operator" && (this.peek() as Token & { value: string }).value === "-") {
      this.consume();
      return -this.parseUnary();
    }
    if (this.peek()?.type === "operator" && (this.peek() as Token & { value: string }).value === "+") {
      this.consume();
      return this.parseUnary();
    }
    return this.parsePostfix();
  }

  private parsePostfix(): number {
    let value = this.parsePrimary();

    while (this.peek()?.type === "operator" && (this.peek() as Token & { value: string }).value === "!") {
      this.consume();
      value = factorial(value);
    }

    while (this.peek()?.type === "percent") {
      this.consume();
      value = value / 100;
    }

    return value;
  }

  private parsePrimary(): number {
    const token = this.peek();

    if (!token) throw new Error("Unexpected end");

    if (token.type === "number") {
      this.consume();
      return token.value;
    }

    if (token.type === "constant") {
      this.consume();
      const key = token.value === "π" ? "π" : token.value;
      return CONSTANTS[key] ?? CONSTANTS[token.value.toLowerCase()];
    }

    if (token.type === "variable") {
      this.consume();
      if (this.variableValue === undefined) {
        throw new Error("Variable not allowed");
      }
      return this.variableValue;
    }

    if (token.type === "function") {
      const fn = (this.consume() as { type: "function"; value: string }).value;
      if (this.peek()?.type !== "lparen") {
        throw new Error("Expected (");
      }
      this.consume();
      const arg = this.parseExpression();
      if (this.peek()?.type !== "rparen") {
        throw new Error("Expected )");
      }
      this.consume();
      return this.applyFunction(fn, arg);
    }

    if (token.type === "lparen") {
      this.consume();
      const value = this.parseExpression();
      if (this.peek()?.type !== "rparen") {
        throw new Error("Expected )");
      }
      this.consume();
      return value;
    }

    throw new Error("Invalid expression");
  }

  private applyFunction(name: string, arg: number): number {
    switch (name) {
      case "sin":
        return Math.sin(toRadians(arg, this.angleMode));
      case "cos":
        return Math.cos(toRadians(arg, this.angleMode));
      case "tan":
        return Math.tan(toRadians(arg, this.angleMode));
      case "ln":
        if (arg <= 0) throw new Error("Invalid input");
        return Math.log(arg);
      case "log":
        if (arg <= 0) throw new Error("Invalid input");
        return Math.log10(arg);
      case "sqrt":
        if (arg < 0) throw new Error("Invalid input");
        return Math.sqrt(arg);
      case "asin":
        return this.angleMode === "deg" ? (Math.asin(arg) * 180) / Math.PI : Math.asin(arg);
      case "acos":
        return this.angleMode === "deg" ? (Math.acos(arg) * 180) / Math.PI : Math.acos(arg);
      case "atan":
        return this.angleMode === "deg" ? (Math.atan(arg) * 180) / Math.PI : Math.atan(arg);
      default:
        throw new Error("Unknown function");
    }
  }
}

export function evaluate(expression: string, angleMode: AngleMode = "deg"): number {
  const trimmed = preprocessExpression(expression.trim());
  if (!trimmed) throw new Error("Empty expression");

  const tokens = tokenize(trimmed);
  const result = new Parser(tokens, angleMode).parse();

  if (!Number.isFinite(result)) {
    throw new Error("Invalid result");
  }

  return result;
}

export function evaluateAt(
  expression: string,
  x: number,
  angleMode: AngleMode = "deg",
): number {
  const trimmed = preprocessExpression(expression.trim());
  if (!trimmed) throw new Error("Empty expression");

  const tokens = tokenize(trimmed, true);
  const result = new Parser(tokens, angleMode, x).parse();

  if (!Number.isFinite(result)) {
    throw new Error("Invalid result");
  }

  return result;
}

export function formatResult(value: number): string {
  if (Math.abs(value) >= 1e10 || (Math.abs(value) < 1e-6 && value !== 0)) {
    return value.toExponential(6).replace(/\.?0+e/, "e");
  }
  const rounded = parseFloat(value.toPrecision(10));
  return String(rounded);
}
