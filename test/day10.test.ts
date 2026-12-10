import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day10.ts";
import { hasInput, readInput } from "../src/utils.ts";

describe("day10 example", () => {
  const example = readInput("day10.example.txt");

  describe("part1", () => {
    test("example", () => {
      expect(part1(example)).toBe(48384);
    });
  });

  describe("part2", () => {
    test("example1", () => {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      expect(part2(example.split("\n\n")[0]!)).toBe(21);
    });

    test("example2", () => {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      expect(part2(example.split("\n\n")[1]!)).toBe(16);
    });

    test("example2", () => {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      expect(part2(example.split("\n\n")[2]!)).toBe(34);
    });
  });
});

describe.runIf(hasInput("day10.input.txt"))("day10 input", () => {
  const input = (): string => readInput("day10.input.txt");

  test("part1", () => {
    expect(part1(input())).toBe(69670379520);
  });

  test("part2", () => {
    expect(part2(input())).toBe(8684207471);
  }, 120_000);
});
