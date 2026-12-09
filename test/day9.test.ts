import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day9.ts";
import { hasInput, readInput } from "../src/utils.ts";

describe("day9 example", () => {
  const example1 = `...#..
......
F...F.
L..7..
......
...#..`;

  const example2 = `F-7
|#|
L-J`;

  const example3 = `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`;

  describe("part1", () => {
    test("example1", () => {
      expect(part1(example1)).toBe(290521);
    });

    test("example2", () => {
      expect(part1(example2)).toBe(50104);
    });

    test("example3", () => {
      expect(part1(example3)).toBe(1853455);
    });
  });

  describe("part2", () => {
    test("example1", () => {
      expect(part2(example1)).toBe(662985);
    });

    test("example3", () => {
      expect(part2(example3)).toBe(2663193);
    });
  });
});

describe.runIf(hasInput("day9.input.txt"))("day9 input", () => {
  const input = (): string => readInput("day9.input.txt");

  test("part1", () => {
    expect(part1(input())).toBe(7991196083);
  });

  test("part2", () => {
    expect(part2(input())).toBe(8684207471);
  }, 120_000);
});
