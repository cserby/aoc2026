import { lines, readInput } from "./utils.ts";

const parse = (input: string): number[] => lines(input).map(Number);

const frequency: (arr: number[]) => Record<number, number> = arr =>
  arr.reduce<Record<number, number>>((prev, curr) => {
    return { ...prev, [curr]: (prev[curr] ?? 0) + 1 };
  }, {});

function mostFrequents(freq: Record<number, number>, desc = true): number[] {
  return Object.entries(freq).sort((a, b) =>
    desc ? (b[1]) - (a[1]) : (a[1]) - (b[1])).map(pair => Number(pair[0]));
}

export const part1 = (input: string): number =>
  mostFrequents(frequency(parse(input))).slice(undefined, 3).reduce((acc, curr) => acc * curr, 1);

export const part2 = (input: string): number =>
  mostFrequents(frequency(parse(input)), false).slice(undefined, 3).reduce((acc, curr) => acc * curr, 1);

if (import.meta.main) {
  const input = readInput(process.argv[2] ?? "day1.example.txt");
  console.log("part1:", part1(input));
  console.log("part2:", part2(input));
}
