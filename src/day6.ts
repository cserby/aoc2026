/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { lines } from "./utils.ts";

type NodeLabel = string;
type Pairs = Record<NodeLabel, Set<NodeLabel>>;

function parsePairs(input: string): Pairs {
  return lines(input)
    .reduce<Pairs>((pairs, l) => {
      const [from, tos] = l.split("-");
      for (const to of (tos ?? "").split(",")) {
        if (from === undefined) throw Error("undefined from");
        pairs[from] = (pairs[from] ?? new Set()).add(to);
        pairs[to] = (pairs[to] ?? new Set()).add(from);
      }
      return pairs;
    }, {});
}

function corners(pairs: Pairs): NodeLabel[] {
  return Object.entries(pairs)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    .filter(([_nodeLabel, neighbors]) => neighbors.size === 2)
    .map(([nodeLabel]) => nodeLabel);
}

type Distances = Record<NodeLabel, number>;

function distancesFrom(from: NodeLabel, pairs: Pairs): Distances {
  const distances = { [from]: 0 };
  const frontier = new Set([from]);

  while (frontier.size !== 0) {
    for (const currNode of frontier) {
      frontier.delete(currNode);
      const currNodeDistance = distances[currNode]!;
      for (const nextNode of pairs[currNode]!) {
        const nextNodeDistance = distances[nextNode];
        if (nextNodeDistance === undefined || nextNodeDistance > currNodeDistance + 1) {
          distances[nextNode] = currNodeDistance + 1;
          frontier.add(nextNode);
        } else continue;
      }
    }
  }

  return distances;
}

export function part1(input: string): number {
  const pairs = parsePairs(input);
  // const squareSize = Math.sqrt(Object.keys(pairs).length);

  const fourCorners = corners(pairs);
  const firstCorner = fourCorners[0]!;
  const distsFromFirstCorner = distancesFrom(firstCorner, pairs);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_oppositeCorner, oppositeCornerDistance] = Object.entries(distsFromFirstCorner).sort(([_nl1, d1], [_nl2, d2]) => d2 - d1)[0]!;

  const halfDistanceNodes = Object.entries(distsFromFirstCorner)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    .filter(([_nl, dist]) => dist === (oppositeCornerDistance / 2)).map(([nl]) => nl);

  const middleNode = halfDistanceNodes
    .map(hdn => ({ node: hdn, distances: distancesFrom(hdn, pairs) }))
    .filter(({ distances }) =>
      new Set(fourCorners.map(c => distances[c]!)).size === 1);

  if (middleNode.length !== 1) throw Error("not one middle node");

  return parseInt(middleNode[0]!.node);
}

interface Vector { x: number; y: number }

function translation(c1: Vector, to: Vector): Vector {
  return { x: to.x - c1.x, y: to.y - c1.y };
}

function translate(c1: Vector, translation: Vector): Vector {
  return { x: c1.x + translation.x, y: c1.y + translation.y };
}

function* permutation<T>(items: Set<T>, size: number | undefined): Generator<T[], void, void> {
  size = size ?? items.size;
  size = Math.min(items.size, size);

  if (size === 0) {
    yield [];
    return;
  }

  for (const item of items) {
    const shorterSet = new Set(items);
    shorterSet.delete(item);
    for (const shorterPermutation of permutation(shorterSet, size - 1)) {
      yield [item, ...shorterPermutation];
    }
  }

  return;
}

function pointCoords(
  corners: NodeLabel[],
  squareSize: number,
  distancesFromCorners: Record<NodeLabel, Distances>,
  point: NodeLabel,
): Vector {
  /* Corner Coords
  [
    { x: 0, y: 0 },
    { x: 0, y: squareSize },
    { x: squareSize, y: 0 },
    { x: squareSize, y: squareSize },
  ]
  */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [A, B, _C, _D] = corners;

  const Py = (distancesFromCorners[A!]![point]! + distancesFromCorners[B!]![point]! - (squareSize - 1)) / 2;
  const Px = distancesFromCorners[A!]![point]! - Py;

  return { x: Px, y: Py };
}

export function part2(input: string, targetNode: NodeLabel = "2026", translations = {
  1: { x: 47, y: 30 },
  2: { x: 29, y: 59 },
  3: { x: 56, y: 35 },
}): Vector {
  const pairs = parsePairs(input);
  const squareSize = Math.sqrt(Object.keys(pairs).length);

  const fourCorners = corners(pairs);

  const distancesFromCorners = Object.fromEntries(fourCorners.map(c => [c, distancesFrom(c, pairs)]));

  for (const perm of permutation(new Set(fourCorners), undefined)) {
    const thirdCornerCoords = pointCoords(perm, squareSize, distancesFromCorners, perm[2]!);
    const fourthCornerCoords = pointCoords(perm, squareSize, distancesFromCorners, perm[3]!);

    if (thirdCornerCoords.x !== 0 || thirdCornerCoords.y !== squareSize - 1) continue;
    if (fourthCornerCoords.x !== squareSize - 1 || thirdCornerCoords.y !== squareSize - 1) continue;

    const oneCoords = pointCoords(perm, squareSize, distancesFromCorners, "1");
    const twoCoords = pointCoords(perm, squareSize, distancesFromCorners, "2");
    const threeCoords = pointCoords(perm, squareSize, distancesFromCorners, "3");

    const oneTranslation = translation(oneCoords, translations["1"]);
    const twoTranslation = translation(twoCoords, translations["2"]);
    const threeTranslation = translation(threeCoords, translations["3"]);

    if (JSON.stringify(oneTranslation) === JSON.stringify(twoTranslation) && JSON.stringify(oneTranslation) === JSON.stringify(threeTranslation)) {
      return translate(pointCoords(perm, squareSize, distancesFromCorners, targetNode), oneTranslation);
    }
  }

  return { x: -1, y: -1 };
}
