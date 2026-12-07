import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day7.ts";
import { hasInput, readInput } from "../src/utils.ts";

describe("day7 example", () => {
  const example = readInput("day7.example.txt");

  test("part1", () => {
    expect(JSON.stringify(part1(example))).toBe(JSON.stringify({ x: 10185, y: 13797 }));
  });
});

describe.runIf(hasInput("day7.input.txt"))("day7 input", () => {
  const input = (): string => readInput("day7.input.txt");

  test("part1", () => {
    expect(JSON.stringify(part1(input()))).toBe(JSON.stringify({ x: 11800, y: 11207 }));
  });

  test("part2", async () => {
    expect(JSON.stringify(await part2(input()))).toBe(JSON.stringify({ x: 11310, y: 17924 }));
  });
});
