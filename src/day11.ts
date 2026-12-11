/* eslint-disable @typescript-eslint/no-non-null-assertion */

import { lines } from "./utils.ts";

interface Condition {
  op: ">" | "<";
  compareTo: number;
}

interface Operation {
  mul: 1 | -1;
  add: number;
}

interface Instruction {
  cond: Condition | undefined;
  op: Operation;
}

function parseOperation(opStr: string): Operation {
  if (opStr.includes(" + ")) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [_acc, withStr] = opStr.split(" + ");
    return { mul: 1, add: parseInt(withStr!) };
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [withStr, _acc] = opStr.split(" - ");
    return { mul: -1, add: parseInt(withStr!) };
  }
}

function parseCondition(condStr: string | undefined): Condition | undefined {
  if (condStr === undefined) return undefined;

  if (condStr.includes(" > ")) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [_acc, withStr] = condStr.split(" > ");
    return { op: ">", compareTo: parseInt(withStr!) };
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [_acc, withStr] = condStr.split(" < ");
    return { op: "<", compareTo: parseInt(withStr!) };
  }
}

function parseInstruction(line: string): Instruction {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_lhs, rhs] = line.split(" = ");
  const [operation, condition] = rhs!.split(" if ");

  return { op: parseOperation(operation!), cond: parseCondition(condition) };
}
function parse(input: string): Instruction[] {
  return lines(input).map(parseInstruction);
}

function evaluateCondition(acc: number, condition: Condition): boolean {
  if (condition.op === "<") return acc < condition.compareTo;
  else return acc > condition.compareTo;
}

function apply(acc: number, instruction: Instruction): number {
  if (instruction.cond !== undefined) {
    if (!evaluateCondition(acc, instruction.cond)) return acc;
  }
  return instruction.op.mul * acc + instruction.op.add;
}

function applyAll(initialValue: number, instructions: Instruction[]): number {
  return instructions.reduce((acc, instr) => apply(acc, instr), initialValue);
}

export function part1(input: string): number {
  return applyAll(2026, parse(input));
}

type Interval = [number, number];

function multiply(interval: Interval, by: 1 | -1): Interval {
  if (by === 1) return interval;
  const [low, high] = interval;
  return [-1 * high, -1 * low];
}

function add(interval: Interval, num: number): Interval {
  const [low, high] = interval;
  return [low + num, high + num];
}

function splitOnCond(interval: Interval, condition: Condition | undefined): { interval: Interval; doesMatch: boolean }[] {
  if (condition === undefined) return [{ interval, doesMatch: true }];

  const [low, high] = interval;

  if (condition.op === "<") {
    if (condition.compareTo <= low) return [{ interval, doesMatch: false }];
    if (condition.compareTo > high) return [{ interval, doesMatch: true }];

    return [
      { interval: [low, condition.compareTo - 1], doesMatch: true },
      { interval: [condition.compareTo, high], doesMatch: false },
    ];
  }

  // condition.op === ">"
  if (low > condition.compareTo) return [{ interval, doesMatch: true }];
  if (high <= condition.compareTo) return [{ interval, doesMatch: false }];
  return [{ interval: [low, condition.compareTo], doesMatch: false }, { interval: [condition.compareTo + 1, high], doesMatch: true }];
}

function apply2(interval: Interval, instruction: Instruction): Interval[] {
  return splitOnCond(interval, instruction.cond).map(({ interval: i, doesMatch }) => doesMatch ? add(multiply(i, instruction.op.mul), instruction.op.add) : i);
}

function serialize(interval: Interval): string {
  const [low, high] = interval;
  return `${low.toString()};${high.toString()}`;
}

function deserialize(intervalStr: string): Interval {
  return intervalStr.split(";").map(Number) as Interval;
}

export function part2(input: string): number {
  const instructions = parse(input);

  let intervals = new Map<string, number>();

  intervals.set(serialize([-Infinity, Infinity]), 1);

  for (const instruction of instructions) {
    const newIntervals = new Map<string, number>();
    for (const [interval, count] of intervals.entries()) {
      for (const newInterval of apply2(deserialize(interval), instruction)) {
        newIntervals.set(serialize(newInterval), (newIntervals.get(serialize(newInterval)) ?? 0) + count);
      }
    }
    intervals = newIntervals;
  }

  return intervals.entries().reduce((prev, [interval, count]) => {
    const [low, high] = deserialize(interval);
    return prev + (low <= 2026 && 2026 <= high ? count : 0);
  }, 0);
}
