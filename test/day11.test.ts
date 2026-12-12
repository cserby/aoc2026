import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day11.ts";
import { hasInput, readInput } from "../src/utils.ts";

describe("day11 example", () => {
  const example = readInput("day11.example.txt");

  describe("part1", () => {
    test("example", () => {
      expect(part1(example)).toBe(3545);
    });
  });

  describe("part2", () => {
    test("example", () => {
      expect(part2(example)).toBe(40);
    });
  });
});

describe.runIf(hasInput("day11.input.txt"))("day11 input", () => {
  const input = (): string => readInput("day11.input.txt");

  test("part1", () => {
    expect(part1(input())).toBe(7647170);
  });

  test("part2", () => {
    expect(part2(input())).toBe(210288458120528);
  }, 1_000);
});
