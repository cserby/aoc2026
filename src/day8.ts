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

function* stepBoundaries(seedLength: number): Generator<StepBoundaries, void, void> {
  let start = 0;
  let end = seedLength - 1;

  for (let step = 0; ;) {
    yield { start: start, end: end, step: step++ };
    start = end + 1;
    end = end + step;
  }
}

function* ancestors(index: number, seedLength: number): Generator<number, number, void> {
  let currIndex = index;
  while (currIndex > seedLength - 1) {
    const sb = stepBoundaries(seedLength).find(sb => sb.start <= currIndex && currIndex <= sb.end)!;
    const offsetInStep = currIndex - sb.start;
    const ancestorIndex = 2 * sb.step - 1 - offsetInStep - 1;
    yield ancestorIndex;
    currIndex = ancestorIndex;
  }

  return currIndex;
}

function passPassWordWord(params: Params): string {
  // eslint-disable-next-line @typescript-eslint/no-misused-spread
  const seedChars = [...params.seed];
  return range(params.offset - 1, (params.offset - 1) + (params.length - 1)).map(
    i =>
      seedChars[ancestors(i, params.seed.length).toArray().slice(-1)[0]!],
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
  return "";
}
