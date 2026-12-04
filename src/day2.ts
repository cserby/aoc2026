/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { frequency } from "./utils.ts";

type Field = "r" | "o" | "y" | "g" | "b" | "v";
const distances: Record<Field, Record<Field, number>> = {
  r: { r: 6, o: 1, y: 2, g: 3, b: 4, v: 5 },
  o: { r: 5, o: 6, y: 1, g: 2, b: 3, v: 4 },
  y: { r: 4, o: 5, y: 6, g: 1, b: 2, v: 3 },
  g: { r: 3, o: 4, y: 5, g: 6, b: 1, v: 2 },
  b: { r: 2, o: 3, y: 4, g: 5, b: 6, v: 1 },
  v: { r: 1, o: 2, y: 3, g: 4, b: 5, v: 6 },
};

const toInstructions: (program: string) => Field[] = (program: string) =>
  // eslint-disable-next-line @typescript-eslint/no-misused-spread
  [...program] as Field[];

function distanceTravelled(program: string): number {
  return toInstructions(program)
    .reduce<{ state: Field; dist: number }>(
      (prev, curr) => {
        return { state: curr, dist: prev.dist + distances[prev.state][curr] };
      },
      { state: "r", dist: 0 },
    ).dist;
}

export const part1 = (input: string): number =>
  distanceTravelled(input);

function longest(freq: Record<Field, number>, fromField: Field = "r"): number {
  const availableInstructions = Object.entries(freq)
    .filter(([_, frq]) => frq !== 0)
    .map(([fld, _]) => fld as Field);

  if (availableInstructions.length === 0) return 0;
  else {
    const [longestInstruction, _] = availableInstructions
      .map((nextField) => { return { field: nextField, dist: distances[fromField][nextField] }; })
      .sort((first, second) => second.dist - first.dist);

    // jump to first of that
    return distances[fromField][longestInstruction!.field]
      // jump around between those
      + 6 * (freq[longestInstruction!.field] - 1)
      // pick the next
      + longest({ ...freq, [longestInstruction!.field]: 0 }, longestInstruction!.field);
  }
}

export function part2(input: string): number {
  const freq = frequency(toInstructions(input)) as Record<Field, number>;
  return longest(freq);
};
