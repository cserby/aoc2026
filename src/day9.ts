/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { lines } from "./utils.ts";

type Field = "#" | "." | "|" | "-" | "F" | "7" | "L" | "J";
type Mainboard = Field[][];
interface Index { row: number; col: number }

function parse(input: string): Field[][] {
  // eslint-disable-next-line @typescript-eslint/no-misused-spread
  return lines(input).map(l => [...l] as Field[]);
}

function up(index: Index): Index {
  return { row: index.row - 1, col: index.col };
}

function down(index: Index): Index {
  return { row: index.row + 1, col: index.col };
}

function left(index: Index): Index {
  return { row: index.row, col: index.col - 1 };
}

function right(index: Index): Index {
  return { row: index.row, col: index.col + 1 };
}

function field(index: Index | undefined, mainboard: Mainboard): Field | undefined {
  return index !== undefined ? mainboard[index.row]?.[index.col] : undefined;
}

function traceFromUp(fieldIndex: Index, mainboard: Mainboard): boolean | undefined {
  const fieldUp = field(up(fieldIndex), mainboard);
  switch (fieldUp) {
    case ".": return undefined;
    case "#": case "-": case "J": case "L": case undefined: return false;
    case "7": case "F": case "|": return true;
  }
}

function traceFromDown(fieldIndex: Index, mainboard: Mainboard): boolean | undefined {
  const fieldDown = field(down(fieldIndex), mainboard);
  switch (fieldDown) {
    case ".": return undefined;
    case "#": case "-": case "F": case "7": case undefined: return false;
    case "L": case "J": case "|": return true;
  }
}

function traceFromLeft(fieldIndex: Index, mainboard: Mainboard): boolean | undefined {
  const fieldLeft = field(left(fieldIndex), mainboard);
  switch (fieldLeft) {
    case ".": return undefined;
    case "#": case "7": case "J": case "|": case undefined: return false;
    case "F": case "L": case "-": return true;
  }
}

function traceFromRight(fieldIndex: Index, mainboard: Mainboard): boolean | undefined {
  switch (field(right(fieldIndex), mainboard)) {
    case ".": return undefined;
    case "#": case "F": case "L": case "|": case undefined: return false;
    case "7": case "J": case "-": return true;
  }
}

function* indices(mainboard: Mainboard): Generator<{ row: number; col: number }> {
  for (let row = 0; row < mainboard.length; row++) {
    for (let col = 0; col < mainboard[0]!.length; col++) {
      yield ({ row, col });
    }
  }
}

function deduceField(fieldIndex: Index, mainboard: Mainboard): Field | undefined {
  if (mainboard[fieldIndex.row]![fieldIndex.col] !== ".") return undefined;

  if (
    (traceFromUp(fieldIndex, mainboard) === true && traceFromDown(fieldIndex, mainboard) === true)
    || (traceFromLeft(fieldIndex, mainboard) === false && traceFromRight(fieldIndex, mainboard) === false)
  ) return "|";

  if (
    (traceFromLeft(fieldIndex, mainboard) === true && traceFromRight(fieldIndex, mainboard) === true)
    || (traceFromUp(fieldIndex, mainboard) === false && traceFromDown(fieldIndex, mainboard) === false)
  ) return "-";

  if (
    (traceFromRight(fieldIndex, mainboard) === true && traceFromDown(fieldIndex, mainboard) === true)
    || (traceFromUp(fieldIndex, mainboard) === false && traceFromLeft(fieldIndex, mainboard) === false)
  ) return "F";

  if (
    (traceFromLeft(fieldIndex, mainboard) === true && traceFromDown(fieldIndex, mainboard) === true)
    || (traceFromRight(fieldIndex, mainboard) === false && traceFromUp(fieldIndex, mainboard) === false)
  ) return "7";

  if (
    (traceFromRight(fieldIndex, mainboard) === true && traceFromUp(fieldIndex, mainboard) === true)
    || (traceFromLeft(fieldIndex, mainboard) === false && traceFromDown(fieldIndex, mainboard) === false)
  ) return "L";

  if (
    (traceFromLeft(fieldIndex, mainboard) === true && traceFromUp(fieldIndex, mainboard) === true)
    || (traceFromRight(fieldIndex, mainboard) === false && traceFromDown(fieldIndex, mainboard) === false)
  ) return "J";

  return undefined;
}

function deduce(mainboard: Mainboard): { deduced: number; mainboard: Mainboard } {
  let deduced = 0;
  for (const index of indices(mainboard)) {
    if (field(index, mainboard) !== ".") continue;

    const deducedField = deduceField(index, mainboard);

    if (deducedField === undefined) continue;

    mainboard[index.row]![index.col] = deducedField;
    deduced++;
  }
  return { deduced, mainboard };
}

function deduceAll(mainboard: Mainboard): Mainboard {
  let deducedMainboard = mainboard.map(row => row.slice());
  let deduced;

  do {
    const result = deduce(deducedMainboard);
    deducedMainboard = result.mainboard;
    deduced = result.deduced;
  } while (deduced > 0);

  return deducedMainboard;
}

const fieldPrintTimes: Record<Field, number> = {
  "|": 2,
  "-": 3,
  "F": 5,
  "7": 7,
  "L": 11,
  "J": 13,
  "#": 0,
  ".": 0,
};

function printTime(mainboard: Mainboard): number {
  return mainboard
    .map((row, rowIndex) =>
      row
        .map((field, colIndex) =>
          (fieldPrintTimes[field] * (1 + rowIndex + colIndex * 1000)
          )).reduce((p, c) => p + c, 0)).reduce((p, c) => p + c, 0);
}

export function part1(input: string): number {
  const mainboard = parse(input);
  const deducedMainboard = deduceAll(mainboard);
  return printTime(deducedMainboard);
}

export function part2(input: string): number {
  console.log(input);
  return -1;
}
