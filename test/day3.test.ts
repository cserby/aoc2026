import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day3.ts";
import { hasInput, readInput } from "../src/utils.ts";

describe("day3 example", () => {
  describe("part1", () => {
    test("example1", () => {
      expect(part1(`#.###
.##.#
##.##
.#.#.
.##.#`)).toBe(1);
    });

    test("example2", () => {
      expect(part1(`.##..
.##.#
.....
#.##.
..##.`)).toBe(2);
    });

    test("example3", () => {
      expect(part1(`#.#.#
.....
#.#.#
.....
#.#.#`)).toBe(5);
    });

    test("example4", () => {
      expect(part1(`#####
#####
#####
#####
#####`)).toBe(30);
    });
  });

  describe("part2", () => {
    test("example1", () => {
      expect(part2(`#...#
.....
.....
.....
#...#`)).toBe(1);
    });

    test("example2", () => {
      expect(part2(`....#..
.......
#......
.......
......#
.......
..#....`)).toBe(1);
    });

    test("example3", () => {
      expect(part2(`..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`)).toBe(6);
    });

    test("example4", () => {
      expect(part2(`#.###
.##.#
##.##
.#.#.
.##.#`)).toBe(5);
    });

    test("example5", () => {
      expect(part2(`#######
#######
#######
#######
#######
#######
#######`)).toBe(196);
    });
  });
});

describe.runIf(hasInput("day3.input.txt"))("day3 input", () => {
  const input = (): string => readInput("day3.input.txt");

  test("part1", () => {
    expect(part1(input())).toBe(300);
  });

  test("part2", () => {
    expect(part2(input())).toBe(1219);
  }, 10_000);
});
