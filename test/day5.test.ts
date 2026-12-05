import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day5.ts";
import { hasInput, readInput, lines } from "../src/utils.ts";

describe("day5 example", () => {
  describe("part1", () => {
    test("example", () => {
      expect(part1("[9] [*9] [/2] [1->9] [oct] [bksp]")).toBe(4268);
    });
  });

  describe("part2", () => {
    test("example", () => {
      expect(part2("[9] [*9] [/2] [1->9] [oct] [bksp]")).toBe(4268);
    });
  });
});

describe.runIf(hasInput("day5.input.txt"))("day5 input", () => {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const input = (): string => lines(readInput("day5.input.txt"))[0]!;

  test("part1", () => {
    expect(part1(input())).toBe(25282);
  });

  test("part2", () => {
    expect(part2(input())).toBe(1589);
  });
});
