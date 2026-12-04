import { existsSync, readFileSync } from "node:fs";

const inputUrl = (name: string): URL => new URL(`../inputs/${name}`, import.meta.url);

export const hasInput = (name: string): boolean => existsSync(inputUrl(name));

export const readInput = (name: string): string => readFileSync(inputUrl(name), "utf8").trim();

export const lines = (input: string): string[] => input.split("\n");

export function range(start: number, end: number, step = 1): number[] {
  return Array.from(
    { length: (end - start) / step + 1 },
    (_, i) => start + i * step,
  );
}

export const frequency: (arr: string[]) => Record<string, number> = arr =>
  arr.reduce<Record<string, number>>((prev, curr) => {
    return { ...prev, [curr]: (prev[curr] ?? 0) + 1 };
  }, {});
