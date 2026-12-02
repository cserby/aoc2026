import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day2.ts";
import { hasInput, readInput } from "../src/utils.ts";

describe("day2 example", () => {
  describe("part1", () => {
    test("example1", () => {
      expect(part1("roygbv")).toBe(11);
    });

    test("example2", () => {
      expect(part1("vbgyor")).toBe(30);
    });

    test("example3", () => {
      expect(part1("vvvvvv")).toBe(35);
    });
  });

  describe("part2", () => {
    test("example1", () => {
      expect(part2("rybryb")).toBe(32);
    });

    test("example2", () => {
      expect(part2("vrvbvg")).toBe(33);
    });

    test("example3", () => {
      expect(part2("groovyyoyo")).toBe(55);
    });

    test("example4", () => {
      expect(part2("roygbvroygbvroygbv")).toBe(103);
    });
  });
});

describe.runIf(hasInput("day2.input.txt"))("day2 input", () => {
  const input = (): string => readInput("day2.input.txt");

  test("part1", () => {
    expect(part1(input())).toBe(3577);
  });

  test("part2", () => {
    expect(part2(input())).toBe(80366627);
  });
});
