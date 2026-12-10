/* eslint-disable @typescript-eslint/no-non-null-assertion */

import { lines, range } from "./utils.ts";

interface Position { row: number; col: number }
type Region = SubRegion[];
type Field = "#" | ".";
interface SubRegion { robot: Position; shelter: Position; maze: Field[][] }

function allIndexesOf(searchString: string, inString: string): number[] {
  function* allIndexesOfGen(searchString: string, inString: string): Generator<number> {
    for (let startIndex = 0; ;) {
      startIndex = inString.indexOf(searchString, startIndex);
      if (startIndex === -1) return;
      yield startIndex;
      startIndex += searchString.length;
    }
  }

  return allIndexesOfGen(searchString, inString).toArray();
}

function parseSubRegion(subRegionChars: string[][]): SubRegion {
  let robot: Position | undefined;
  let shelter: Position | undefined;

  const maze = subRegionChars.map((row, rowIndex) => {
    return row.map((field, colIndex) => {
      switch (field) {
        case "#": case ".": return field;
        case "S": {
          shelter = { row: rowIndex, col: colIndex };
          return ".";
        }
        case "@": {
          robot = { row: rowIndex, col: colIndex };
          return ".";
        }
        default: throw new Error(`unparseable field at ${rowIndex.toString()},${colIndex.toString()}: ${field}`);
      }
    });
  });

  if (robot === undefined) throw new Error("robot not found");
  if (shelter === undefined) throw new Error("shelter not found");

  return {
    robot,
    shelter,
    maze,
  };
}

function parseRegion(regionLines: string[]): Region {
  const robotCols = allIndexesOf("@", regionLines[1]!);
  const subRegionChars: string[][][] = regionLines.map((l) => {
    // eslint-disable-next-line @typescript-eslint/no-misused-spread
    const chars = [...l];
    return robotCols
      .reduce(
        (prev, curr, currIndex) =>
          ({
            subRegionChars: [...prev.subRegionChars, chars.slice(curr, robotCols[currIndex + 1])],
            chars: prev.chars,
            lastIndex: curr,
          }),
        { subRegionChars: [] as string[][], chars },
      ).subRegionChars;
  });
  return range(0, subRegionChars[0]!.length - 1).map(i => parseSubRegion(subRegionChars.map(l => l[i]!)));
}

function parse(input: string): Region[] {
  return input.split("\n\n").map(r => parseRegion(lines(r)));
}

function neighbors(pos: Position): Position[] {
  return [
    { row: pos.row - 1, col: pos.col },
    { row: pos.row + 1, col: pos.col },
    { row: pos.row, col: pos.col - 1 },
    { row: pos.row, col: pos.col + 1 },
  ];
}

function minStepsToShelter(subRegion: SubRegion): number {
  return minSteps(subRegion.robot, subRegion)[subRegion.shelter.row]![subRegion.shelter.col]!;
}

function minSteps(from: Position, subRegion: SubRegion): number[][] {
  const minSteps = subRegion.maze.map(r => r.map(() => Infinity));
  minSteps[from.row]![from.col] = 0;

  const frontier = new Set([from]);

  while (frontier.size !== 0) {
    for (const currPos of frontier) {
      frontier.delete(currPos);
      const currStepCount = minSteps[currPos.row]?.[currPos.col];
      if (currStepCount === undefined) continue;
      for (const neighbor of neighbors(currPos)) {
        const field = subRegion.maze[neighbor.row]?.[neighbor.col];
        if (field === undefined || field === "#") continue;
        const neighborMinStepCount = minSteps[neighbor.row]?.[neighbor.col];
        if (neighborMinStepCount === undefined || neighborMinStepCount < currStepCount + 1) continue;
        minSteps[neighbor.row]![neighbor.col] = currStepCount + 1;
        frontier.add(neighbor);
      }
    }
  }

  return minSteps;
}

export function part1(input: string): number {
  const regions = parse(input);
  return regions.map(r => r.map(sr => minStepsToShelter(sr)).reduce((a, b) => a + b, 0)).reduce((a, b) => a * b, 1);
}

function serializeState(robots: Position[]): string {
  return JSON.stringify(robots);
}

function solved(region: Region): boolean {
  for (const sb of region) {
    if (sb.robot.row !== sb.shelter.row || sb.robot.col !== sb.shelter.col) return false;
  }
  return true;
}

const instructions = ["L", "R", "U", "D"] as const;
type Instruction = typeof instructions[number];

function step(instruction: Instruction, position: Position): Position {
  switch (instruction) {
    case "L": return { row: position.row, col: position.col - 1 };
    case "R": return { row: position.row, col: position.col + 1 };
    case "U": return { row: position.row - 1, col: position.col };
    case "D": return { row: position.row + 1, col: position.col };
  }
}

function broadcastInstruction(instruction: Instruction, region: Region): Region {
  return region.map((sr) => {
    const newPos = step(instruction, sr.robot);
    const newField = sr.maze[newPos.row]?.[newPos.col];
    return {
      ...sr,
      robot: ((newField === undefined || newField === "#") ? sr.robot : newPos),
    };
  });
}

function setRobots(robots: Position[], region: Region): Region {
  return region.map((sb, index) => ({ ...sb, robot: robots[index]! }));
}

function getRobots(region: Region): Position[] {
  return region.map(sr => sr.robot);
}

function heuristic(steps: number, robots: Position[], minStepsToShelters: number[][][]): number {
  return steps + Math.max(...robots.map((p, idx) => minStepsToShelters[idx]![p.row]![p.col]!));
}

function frontierPop(frontier: Record<number, { robots: Position[]; steps: number }[]>): { robots: Position[]; steps: number } | undefined {
  for (const heuristic of Object.keys(frontier).map(k => parseInt(k)).sort((a, b) => a - b)) {
    if (frontier[heuristic]!.length > 0) {
      return frontier[heuristic]!.pop()!;
    }
  };

  return undefined;
}

function minBroadcastStepsToShelter(region: Region): number {
  const startingRobots = getRobots(region);

  const visitedStates = new Set<string>();

  const minStepsToShelters = region.map(sb => minSteps(sb.shelter, sb));

  const frontier: Record<number, { robots: Position[]; steps: number }[]> = { [heuristic(0, startingRobots, minStepsToShelters)]: [{ robots: startingRobots, steps: 0 }] };

  for (;;) {
    const popped = frontierPop(frontier);
    if (popped === undefined) throw Error("not possible");

    const { robots, steps } = popped;

    if (visitedStates.has(serializeState(robots))) continue;
    else visitedStates.add(serializeState(robots));

    if (solved(setRobots(robots, region))) return steps;

    for (const instruction of instructions) {
      const afterInstruction = broadcastInstruction(instruction, setRobots(robots, region));
      const afterInstructionRobots = getRobots(afterInstruction);
      const afterHeuristic = heuristic(steps + 1, afterInstructionRobots, minStepsToShelters);

      frontier[afterHeuristic] ??= [];
      frontier[afterHeuristic].push({ robots: afterInstructionRobots, steps: steps + 1 });
    }
  }

  throw new Error("impossible");
}

export function part2(input: string): number {
  const regions = parse(input);

  return regions.map(r => minBroadcastStepsToShelter(r)).reduce((a, b) => a * b, 1);
}
