type Field = "r" | "o" | "y" | "g" | "b" | "v";
const distances: Record<Field, Record<Field, number>> = {
  r: { r: 6, o: 1, y: 2, g: 3, b: 4, v: 5 },
  o: { r: 5, o: 6, y: 1, g: 2, b: 3, v: 4 },
  y: { r: 4, o: 5, y: 6, g: 1, b: 2, v: 3 },
  g: { r: 3, o: 4, y: 5, g: 6, b: 1, v: 2 },
  b: { r: 2, o: 3, y: 4, g: 5, b: 6, v: 1 },
  v: { r: 1, o: 2, y: 3, g: 4, b: 5, v: 6 },
};

function distanceTravelled(program: string): number {
  // eslint-disable-next-line @typescript-eslint/no-misused-spread
  return ([...program] as Field[])
    .reduce<{ state: Field; dist: number }>(
      (prev, curr) => {
        return { state: curr, dist: prev.dist + distances[prev.state][curr] };
      },
      { state: "r", dist: 0 },
    ).dist;
}

export const part1 = (input: string): number =>
  distanceTravelled(input);

export const part2 = (input: string): number =>
  1;
