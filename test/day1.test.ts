import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day1.ts";
import { hasInput, readInput } from "../src/utils.ts";

describe("day1 example", () => {
  const example = readInput("day1.example.txt");

  test("part1", () => {
    expect(part1(example)).toBe(186276);
  });

  test("part2", () => {
    expect(part2(example)).toBe(193050);
  });
});

// Inputs are not committed (AoC asks not to share them), so these only run locally
describe.runIf(hasInput("day1.input.txt"))("day1 input", () => {
  const input = (): string => readInput("day1.input.txt");

  test("part1", () => {
    expect(part1(input())).toBe(261880080);
  });

  test("part2", () => {
    expect(part2(input())).toBe(80366627);
  });
});
