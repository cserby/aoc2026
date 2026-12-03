import { lines, range } from "./utils.ts";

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
          (prev, _currentField, currentIndex) =>
            prev + (canBeSquare(fields, x, x + currentIndex + 1, y) ? 1 : 0),
          0,
        ))).reduce((curr, prev) => curr + prev, 0);
}

const canBeSquare2: (fields: string[][], x1: number, x2: number, y1: number, y2: number) => boolean = (fields, x1, x2, y1, y2) => {
  if (getField(fields, x1, y1) !== "#") return false;
  if (getField(fields, x2, y2) !== "#") return false;
  if (getField(fields, x2 - (y2 - y1), y2 + (x2 - x1)) !== "#") return false;
  if (getField(fields, x1 - (y2 - y1), y1 + (x2 - x1)) !== "#") return false;
  return true;
};

export function part2(input: string): number {
  const fields = parse(input);
  const cls = cols(fields);
  const rws = rows(fields);

  return fields.flatMap((line, y1) =>
    line.map((_field, x1) =>
      range(x1 + 1, cls).flatMap(x2 =>
        range(y1, rws)
          .map(y2 => canBeSquare2(fields, x1, x2, y1, y2)))
        .reduce((prev, curr) => prev + (curr ? 1 : 0), 0)))
    .reduce((prev, curr) => prev + curr, 0);
}
