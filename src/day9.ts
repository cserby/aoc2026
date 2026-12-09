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

function firstBroken(mainboard: Mainboard): Index | undefined {
  return indices(mainboard).find(index => field(index, mainboard) === ".");
}

function canBeTrace(index: Index, mainboard: Mainboard): Set<Field> {
  const canBe = new Set<Field>(["|", "-", "F", "7", "L", "J"]);

  if (traceFromDown(index, mainboard) === true) {
    canBe.delete("-");
    canBe.delete("L");
    canBe.delete("J");
  }

  if (traceFromDown(index, mainboard) === false) {
    canBe.delete("|");
    canBe.delete("F");
    canBe.delete("7");
  }

  if (traceFromUp(index, mainboard) === true) {
    canBe.delete("-");
    canBe.delete("F");
    canBe.delete("7");
  }

  if (traceFromUp(index, mainboard) === false) {
    canBe.delete("|");
    canBe.delete("L");
    canBe.delete("J");
  }

  if (traceFromLeft(index, mainboard) === true) {
    canBe.delete("|");
    canBe.delete("L");
    canBe.delete("F");
  }

  if (traceFromLeft(index, mainboard) === false) {
    canBe.delete("-");
    canBe.delete("J");
    canBe.delete("7");
  }

  if (traceFromRight(index, mainboard) === true) {
    canBe.delete("|");
    canBe.delete("J");
    canBe.delete("7");
  }

  if (traceFromRight(index, mainboard) === false) {
    canBe.delete("-");
    canBe.delete("L");
    canBe.delete("F");
  }

  return canBe;
}

function replaceField(index: Index, mainboard: Mainboard, replaceWith: Field): Mainboard {
  return mainboard.map((r, row) => r.map((field, col) => {
    if (index.col === col && index.row === row) return replaceWith;
    else return field;
  }));
}

class NotValidCircuit extends Error { }
class NotOneCircuit extends Error { }
class NotValidStep extends Error { }

type Heading = ">" | "v" | "<" | "^";

function nextPosition(position: Index, heading: Heading): Index {
  switch (heading) {
    case ">": return { row: position.row, col: position.col + 1 };
    case "<": return { row: position.row, col: position.col - 1 };
    case "^": return { row: position.row - 1, col: position.col };
    case "v": return { row: position.row + 1, col: position.col };
  }
}

function nextHeading(heading: Heading, field: Field | undefined): Heading {
  switch (heading) {
    case "<": {
      switch (field) {
        case "-": return "<";
        case "F": return "v";
        case "L": return "^";
        default: throw new NotValidStep("not a valid step");
      }
    }
    case ">": {
      switch (field) {
        case "-": return ">";
        case "7": return "v";
        case "J": return "^";
        default: throw new NotValidStep("not a valid step");
      }
    }
    case "v": {
      switch (field) {
        case "|": return "v";
        case "L": return ">";
        case "J": return "<";
        default: throw new NotValidStep("not a valid step");
      }
    }
    case "^": {
      switch (field) {
        case "|": return "^";
        case "F": return ">";
        case "7": return "<";
        default: throw new NotValidStep("not a valid step");
      }
    }
  }
}

function step(position: Index, heading: Heading, mainboard: Mainboard): { position: Index; heading: Heading } {
  const nextPos = nextPosition(position, heading);

  return { position: nextPos, heading: nextHeading(heading, field(nextPos, mainboard)) };
}

function walkableCount(mainboard: Mainboard): number {
  return mainboard.map(r => r.map(f => f !== "#" ? 1 : 0).reduce<number>((prev, curr) => prev + curr, 0)).reduce((a, b) => a + b, 0);
}

function longestWalk(startPos: Index, startheading: Heading, mainboard: Mainboard): number | undefined {
  let position = startPos;
  let heading: Heading = startheading;
  let stepsTaken = 0;

  try {
    do {
      ({ position, heading } = step(position, heading, mainboard));
      stepsTaken++;
    } while (position.row !== startPos.row || position.col !== startPos.col);

    return stepsTaken;
  } catch (e) {
    if (e instanceof NotValidStep) return undefined;
    else throw e;
  }
}

const walkHeading: Record<Field, Heading> = {
  "|": "v",
  "-": ">",
  "F": ">",
  "7": "v",
  "L": ">",
  "J": "^",
  "#": "<",
  ".": "<",
};

function makeOneCircuit(mainboard: Mainboard, walkableCount: number): Mainboard {
  const mendIndex = firstBroken(mainboard);
  if (mendIndex === undefined) return mainboard;

  const nonConflictingPieces = canBeTrace(mendIndex, mainboard);

  if (nonConflictingPieces.size === 0) throw new NotValidCircuit(`no valid replacement`);

  for (const replaceWith of nonConflictingPieces) {
    try {
      const replaced = replaceField(mendIndex, mainboard, replaceWith);

      const longestWalkAfterReplace = longestWalk(mendIndex, walkHeading[replaceWith], replaced);
      if (longestWalkAfterReplace !== undefined && longestWalkAfterReplace !== walkableCount) throw new NotOneCircuit("walkable after replacing");

      const mended = makeOneCircuit(replaced, walkableCount);
      if (longestWalk({ row: 0, col: 0 }, ">", mended) !== walkableCount) throw new NotOneCircuit("not one circuit");
      return mended;
    } catch (e) {
      if (e instanceof NotValidCircuit)
        continue;
      if (e instanceof NotOneCircuit)
        continue;
      else throw e;
    }
  }

  throw new NotValidCircuit(`all replacements lead to conflicts`);
}

export function part2(input: string): number {
  const mainboard = parse(input);
  const deducedMainboard = deduceAll(mainboard);
  const oneCircuitMainboard = makeOneCircuit(deducedMainboard, walkableCount(mainboard));
  return printTime(oneCircuitMainboard);
}
