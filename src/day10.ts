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
  const minSteps = subRegion.maze.map(r => r.map(() => Infinity));
  minSteps[subRegion.robot.row]![subRegion.robot.col] = 0;

  const frontier = new Set([subRegion.robot]);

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

  return minSteps[subRegion.shelter.row]![subRegion.shelter.col]!;
}

export function part1(input: string): number {
  const regions = parse(input);
  return regions.map(r => r.map(sr => minStepsToShelter(sr)).reduce((a, b) => a + b, 0)).reduce((a, b) => a * b, 1);
}

export function part2(input: string): number {
  return -1;
}
