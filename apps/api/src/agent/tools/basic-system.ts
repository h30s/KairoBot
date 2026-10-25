import { tool } from "ai";
import { z } from "zod";
import { runTool } from "./runner.js";

function parseArithmetic(expr: string): number {
  let pos = 0;

  function peek(): string {
    while (pos < expr.length && expr[pos] === " ") pos++;
    return expr[pos] ?? "";
  }

  function get(): string {
    while (pos < expr.length && expr[pos] === " ") pos++;
    return expr[pos++] ?? "";
  }

  function parsePrimary(): number {
    const ch = peek();
    if (ch === "+") {
      get();
      return parsePrimary();
    }
    if (ch === "-") {
      get();
      return -parsePrimary();
    }
    if (ch === "(") {
      get();
      const val = parseExpr();
      if (peek() === ")") {
        get();
      } else {
        throw new Error("Mismatched parentheses: expected ')'");
      }
      return val;
    }
    let numStr = "";
    while (peek() && /[0-9.]/.test(peek())) {
      numStr += get();
    }
    if (!numStr) {
      throw new Error(`Unexpected character in expression: '${peek()}'`);
    }
    const n = Number(numStr);
    if (Number.isNaN(n)) {
      throw new Error(`Invalid number: '${numStr}'`);
    }
    return n;
  }

  function parsePower(): number {
    let left = parsePrimary();
    while (peek() === "^") {
      get();
      const right = parsePower();
      left = left ** right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = get();
      const right = parsePower();
      if (op === "*") {
        left *= right;
      } else if (op === "/") {
        if (right === 0) throw new Error("Division by zero");
        left /= right;
      } else if (op === "%") {
        if (right === 0) throw new Error("Modulo by zero");
        left %= right;
      }
    }
    return left;
  }

  function parseExpr(): number {
    let left = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = get();
      const right = parseTerm();
      if (op === "+") left += right;
      else if (op === "-") left -= right;
    }
    return left;
  }

