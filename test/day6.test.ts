import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day6.ts";
import { hasInput, readInput } from "../src/utils.ts";

describe("day6 example", () => {
  const example = readInput("day6.example.txt");

  test("part1", () => {
    expect(part1(example)).toBe(6);
  });

  test("part2", () => {
    expect(JSON.stringify(part2(
      example,
      "7",
      {
        1: { x: 11, y: 20 },
        2: { x: 10, y: 22 },
        3: { x: 12, y: 20 },
      },
    ))).toBe(JSON.stringify({ x: 12, y: 22 }));
  });
});

describe.runIf(hasInput("day6.input.txt"))("day6 input", () => {
  const input = (): string => readInput("day6.input.txt");

  test("part1", () => {
    expect(part1(input())).toBe(1298);
  });

  test("part2", () => {
    expect(JSON.stringify(part2(input()))).toBe(JSON.stringify({ x: 44, y: 57 }));
  });
});
