import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day8.ts";
import { hasInput, readInput } from "../src/utils.ts";

describe("day8 example", () => {
  const example = `Seed: abcde
Password start: 60
Password length: 8`;

  test("part1", () => {
    expect(part1(example)).toBe("dceacbed");
  });

  test("part2", () => {
    expect(part2(example)).toBe("edebcaac");
  });
});

describe.runIf(hasInput("day8.input.txt"))("day8 input", () => {
  const input = (): string => readInput("day8.input.txt");

  test("part1", () => {
    expect(part1(input())).toBe("hgtdcwscvstdcvhg");
  });

  test("part2", () => {
    expect(part2(input())).toBe("tsvcwshgcdcwshgt");
  });
});
