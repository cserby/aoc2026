import { frequency } from "./utils.ts";

function* generator(instruction: string) {
  for (let i = 0; ; i++) {
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    yield instruction[i % instruction.length]!;
  }
}

function canGenerate(instruction: string, barcode: string): boolean {
  const gen = generator(instruction);
  let i = 0;
  for (const g of gen) {
    const b = barcode[i++];

    if (b === undefined) return true;
    if (b === "?") continue;
    if (g === "?") continue;
    if (b !== g) return false;
  }

  return true;
}

function removeItem<T>(arr: T[], value: T): T[] {
  const index = arr.indexOf(value);
  if (index > -1) {
    arr.splice(index, 1);
  }
  return arr;
}

function replaceAt(str: string, index: number, replacement: string): string {
  return str.substring(0, index) + replacement + str.substring(index + replacement.length);
}

function* allInstructions(prefix: string, letters: string[]): Generator<string, undefined, void> {
  const firstWildcardIndex = prefix.indexOf("?");
  if (firstWildcardIndex === -1) {
    yield prefix;
    return;
  }
  for (const l of letters) {
    const replaced = replaceAt(prefix, firstWildcardIndex, l);
    yield* allInstructions(replaced, letters);
  }
}

function minInstructionLength(barcode: string): [number, string] {
  // eslint-disable-next-line @typescript-eslint/no-misused-spread
  const freq = frequency([...barcode]);
  const letters = removeItem(Object.keys(freq), "?");

  if (letters.length <= 1) return [1, letters[0] ?? "?"];

  for (let i = letters.length; i <= barcode.length; i++) {
    for (const instruction of allInstructions(barcode.slice(0, i), letters)) {
      if (canGenerate(instruction, barcode)) return [i, instruction];
    }
  }

  throw Error("no possible instruction can generate");
}

export function part1(barcodes: string[]): number {
  return barcodes.map(minInstructionLength).reduce((p, c) => p + c[0], 0);
}

function letterIndices(str: string): Record<string, number[]> {
  // eslint-disable-next-line @typescript-eslint/no-misused-spread
  return [...str].reduce<Record<string, number[]>>(
    (prev, l, i) => ({
      ...prev,
      [l]: [...(prev[l] ?? []), i],
    }),
    {},
  );
}

function allDifferent(arr: unknown[]): boolean {
  return arr.length === [...new Set(arr)].length;
}

function objectMap<N, M>(orig: Record<string, N>, mapFn: (from: N) => M): Record<string, M> {
  return Object.keys(orig).reduce<Record<string, M>>((prev, currKey) => ({
    ...prev,
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    [currKey]: mapFn(orig[currKey]!),
  }), {});
}

export function part2(barcodes: string[]): number {
  const barcode = barcodes.join("");
  const letterIndxs = letterIndices(barcode);
  letterIndxs["?"] = [];

  for (let n = Object.keys(letterIndxs).length - 1; n < barcode.length; n++) {
    const letterIndexesModulo
      = objectMap(letterIndxs, ixs =>
        [...new Set(ixs.map(ix => (ix + 1) % n))]);

    if (allDifferent(Object.values(letterIndexesModulo).flatMap(x => x))) return n;
  }

  throw Error("no possible instruction can generate");
}
