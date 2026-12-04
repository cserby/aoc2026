import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day4.ts";
import { hasInput, readInput, lines } from "../src/utils.ts";

describe("day4 example", () => {
  describe("part1", () => {
    test("example1", () => {
      expect(part1(["rgbrgbrgbr"])).toBe(3);
    });

    test("example2", () => {
      expect(part1(["?rv"])).toBe(2);
    });

    test("example3", () => {
      expect(part1(["o??v???y"])).toBe(5);
    });

    test("example4", () => {
      expect(part1(["??bg?v??"])).toBe(4);
    });

    test("example5", () => {
      expect(part1(["??b?????"])).toBe(1);
    });

    test("example6", () => {
      expect(part1(["???"])).toBe(1);
    });
  });

  describe("part2", () => {
    test("example1", () => {
      expect(part2(["rro???g?g?????r???????g???yy?v?o???vb?g???y??v?or????r?o????????r??v?r"])).toBe(16);
    });
  });
});

describe.runIf(hasInput("day4.input.txt"))("day4 input", () => {
  const input = (): string[] => lines(readInput("day4.input.txt"));

  test("part1", () => {
    expect(part1(input())).toBe(7897);
  });

  test("part2", () => {
    expect(part2(input())).toBe(1589);
  });
});
