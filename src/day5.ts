function parse(input: string): Record<string, ((s: number) => number)> {
  return Object.fromEntries(
    input
      .split(" ")
      .map((i) => {
        if (i === "[bksp]") return [i, (s: number) => Math.floor(s / 10)];
        if (i === "[oct]") return [i, (s: number) => parseInt(s.toString(8), 10)];
        if (i.includes("->")) {
          const [a, b] = i.slice(1, i.length - 1).split("->", 2);
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
          return [i, (s: number) => parseInt(s.toString(10).replaceAll(a!, b!))];
        };
        if (i.startsWith("[/")) return [i, (s: number) => Math.floor(s / parseInt(i.slice(2, i.length - 1)))];
        if (i.startsWith("[*")) return [i, (s: number) => Math.floor(s * parseInt(i.slice(2, i.length - 1)))];
        else return [i, (s: number) => s * 10 + parseInt(i.slice(1, i.length - 1))];
      }),
  );
}

function* listsOfLen(available: string[], len: number): Generator<string[], void, void> {
  if (len === 0) {
    yield [];
    return;
  }
  for (const shorterList of listsOfLen(available, len - 1)) {
    for (const element of available) yield [element, ...shorterList];
  }
  return;
}

function* listsOfMaxLen(available: string[], maxLen: number): Generator<string[], void, void> {
  for (let len = 0; len <= maxLen; len++) {
    yield* listsOfLen(available, len);
  }
  return;
}

function applyInstruction(state: number, instruction: string, availableInstructions: Record<string, ((s: number) => number)>): number {
  const newState = availableInstructions[instruction]?.(state);
  if (newState === undefined) throw Error(`unknown instruction ${instruction}`);
  return newState;
}

function* reacheableStates(availableInstructions: Record<string, ((s: number) => number)>, startState = 0, maxLen = 3): Generator<number, void, void> {
  for (const instructionList of listsOfMaxLen(Object.keys(availableInstructions), maxLen)) {
    yield instructionList.reduce((state, instruction) => applyInstruction(state, instruction, availableInstructions), startState);
  }
}

function unique<T>(arr: T[]): T[] {
  return [...new Set(arr)];
}

export function part1(input: string): number {
  const availableInstructions = parse(input);

  return unique(reacheableStates(availableInstructions).toArray()).reduce((prev, curr) => prev + curr, 0);
}

export function part2(input: string): number {
  const availableInstructions = parse(input);

  const reacheableStates = new Set([0]);
  const frontier = new Set([0]);

  while (frontier.size !== 0) {
    for (const currState of frontier) {
      frontier.delete(currState);
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      for (const [_name, instruction] of Object.entries(availableInstructions)) {
        const newState = instruction(currState);
        if (newState.toString().length > 4) continue;
        if (reacheableStates.has(newState)) continue;
        reacheableStates.add(newState);
        frontier.add(newState);
      }
    }
  }

  return reacheableStates.values().reduce((prev, curr) => prev + curr, 0);
}
