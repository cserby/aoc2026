/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { lines, range } from "./utils.ts";

interface Params {
  seed: string;
  offset: number;
  length: number;
}

interface StepBoundaries {
  step: number;
  start: number;
  end: number;
}

function stepBoundaries(index: number, seedLength: number): StepBoundaries {
  let start = 0;
  let end = seedLength - 1;
  let step = 0;

  while (!(start <= index && index <= end)) {
    start = end + 1;
    end = end + (++step);
  }

  return {
    step,
    start,
    end,
  };
}

function ancestor(index: number, seedLength: number, ancestorsMemo: Map<number, number>): number {
  if (index < seedLength) return index;

  const sb = stepBoundaries(index, seedLength);
  const offsetInStep = index - sb.start;
  const ancestorIndex = 2 * sb.step - 1 - offsetInStep - 1;

  return ancestorsMemo.getOrInsertComputed(ancestorIndex, () => ancestor(ancestorIndex, seedLength, ancestorsMemo));
}

function passPassWordWord(params: Params): string {
  // eslint-disable-next-line @typescript-eslint/no-misused-spread
  const seedChars = [...params.seed];
  const ancestorsMemo = new Map<number, number>();

  return range(params.offset - 1, (params.offset - 1) + (params.length - 1)).map(
    i =>
      seedChars[ancestor(i, params.seed.length, ancestorsMemo)],
  ).join("");
}

function parseInput(input: string): Params {
  const [seed, offset, length] = lines(input).map(l => l.split(": ", 2)[1]);
  return {
    seed: seed!,
    offset: parseInt(offset!),
    length: parseInt(length!),
  };
}

export function part1(input: string): string {
  return passPassWordWord(parseInput(input));
}

export function part2(input: string): string {
  const params = parseInput(input);
  return passPassWordWord({ ...params, offset: params.offset + 100000000000000 });
}
