import { lines } from "./utils.ts";

// eslint-disable-next-line @typescript-eslint/no-misused-spread
const parse = (input: string): string[][] => lines(input).map(l => [...l]);

const rows: (fields: unknown[][]) => number = fields => fields.length;

// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
const cols: (fields: unknown[][]) => number = fields => fields[0]!.length;

const getField: <T>(fields: T[][], x: number, y: number) => T | undefined = (fields, x, y) => fields[y]?.[x];

const canBeSquare: (fields: string[][], x1: number, x2: number, y: number) => boolean = (fields, x1, x2, y) => {
  if (getField(fields, x1, y) !== "#") return false;
  if (getField(fields, x2, y) !== "#") return false;
  if (getField(fields, x1, y + (x2 - x1)) !== "#") return false;
  if (getField(fields, x2, y + (x2 - x1)) !== "#") return false;
  return true;
};

export function part1(input: string): number {
  const fields = parse(input);

  return fields.flatMap((line, y) =>
    line.map((_field, x) =>
      line
        .slice(x)
        .reduce(
          (prev, currentField, currentIndex) =>
            prev + (canBeSquare(fields, x, x + currentIndex + 1, y) ? 1 : 0),
          0,
        ))).reduce((curr, prev) => curr + prev, 0);
}

export const part2 = (input: string): number =>
  parse(input).reduce((acc, n) => acc * n, 1);
