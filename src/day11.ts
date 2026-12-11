/* eslint-disable @typescript-eslint/no-non-null-assertion */

import { lines } from "./utils.ts";

interface IfLarger {
  mul: 1 | -1;
  with: number;
}

interface Operation {
  mul: 1 | -1;
  add: number;
}

interface Instruction {
  cond: IfLarger | undefined;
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

function parseCondition(condStr: string | undefined): IfLarger | undefined {
  if (condStr === undefined) return undefined;

  if (condStr.includes(" > ")) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [_acc, withStr] = condStr.split(" > ");
    return { mul: 1, with: parseInt(withStr!) };
  } else {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [_acc, withStr] = condStr.split(" < ");
    return { mul: -1, with: -1 * parseInt(withStr!) };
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

function apply(acc: number, instruction: Instruction): number {
  if (instruction.cond !== undefined) {
    // conditions are: acc * mul > with, we short circuit on negated
    if (!(instruction.cond.mul * acc > instruction.cond.with)) return acc;
  }
  return instruction.op.mul * acc + instruction.op.add;
}

export function part1(input: string): number {
  const inputs = parse(input);
  return inputs.reduce((acc, instr) => apply(acc, instr), 2026);
}

export function part2(input: string): number {
  return -1;
}
