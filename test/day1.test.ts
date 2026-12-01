import { describe, expect, test } from "vitest";
import { part1, part2 } from "../src/day1.ts";
import { readInput } from "../src/utils.ts";

describe("day1", () => {
  const example = readInput("day1.example.txt");
  const input = readInput("day1.input.txt");

  test("part1 example", () => {
    expect(part1(example)).toBe(186276);
  });

  test("part1 input", () => {
    expect(part1(input)).toBe(261880080);
  });

  test("part2 example", () => {
    expect(part2(example)).toBe(193050);
  });

  test("part2 input", () => {
    expect(part2(input)).toBe(80366627);
  });
});
