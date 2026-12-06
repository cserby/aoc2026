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

function distancesFrom(from: NodeLabel, pairs: Pairs): Record<NodeLabel, { dist: number; via: NodeLabel }> {
  const distances = { [from]: { dist: 0, via: from } };
  const frontier = new Set([from]);

  while (frontier.size !== 0) {
    for (const currNode of frontier) {
      frontier.delete(currNode);
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      const currNodeDistance = distances[currNode]!.dist;
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      for (const nextNode of pairs[currNode]!) {
        const nextNodeDistance = distances[nextNode]?.dist;
        if (nextNodeDistance === undefined || nextNodeDistance > currNodeDistance + 1) {
          distances[nextNode] = { dist: currNodeDistance + 1, via: currNode };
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
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const firstCorner = fourCorners[0]!;
  const distsFromFirstCorner = distancesFrom(firstCorner, pairs);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-non-null-assertion
  const [_oppositeCorner, { dist: oppositeCornerDistance }] = Object.entries(distsFromFirstCorner).sort(([_nl1, d1], [_nl2, d2]) => d2.dist - d1.dist)[0]!;

  const halfDistanceNodes = Object.entries(distsFromFirstCorner)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    .filter(([_nl, { dist }]) => dist === (oppositeCornerDistance / 2)).map(([nl]) => nl);

  const middleNode = halfDistanceNodes
    .map(hdn => ({ node: hdn, distances: distancesFrom(hdn, pairs) }))
    .filter(({ distances }) =>
      new Set(fourCorners.map(c => distances[c]?.dist)).size === 1);

  if (middleNode.length !== 1) throw Error("not one middle node");

  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  return parseInt(middleNode[0]!.node);
}

export function part2(input: string): number {
  input.trim();
  return -1;
}
