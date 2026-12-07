/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { lines } from "./utils.ts";

interface Location { x: number; y: number }

class Variable {
  readonly label: string;
  value: Location | undefined;
  readonly dependsOn: Set<string>;
  readonly rDependsOn: Set<string>;
  rules: ((v: Variables) => Location | undefined)[];

  constructor(label: string) {
    this.label = label;
    this.value = undefined;
    this.dependsOn = new Set();
    this.rDependsOn = new Set();
    this.rules = [];
  }

  isResolved(): boolean {
    return this.value !== undefined;
  }
}

type Variables = Record<string, Variable>;

function parseVariables(input: string): Variables {
  const variables: Record<string, Variable> = {};
  lines(input).forEach((l) => {
    if (l.includes(" is at ")) {
      const [label, loc] = l.split(" is at ", 2);
      const [x, y] = loc!.split(",", 2);
      variables[label!] = (variables[label!] ?? new Variable(label!));
      variables[label!]!.value = { x: parseInt(x!), y: parseInt(y!) };
    } else if (l.includes(" is between ")) {
      const [label, def] = l.split(" is between ", 2);
      const [lbl1, lbl2] = def!.split(" and ");

      variables[label!] = (variables[label!] ?? new Variable(label!));
      variables[label!]!.dependsOn.add(lbl1!);
      variables[label!]!.dependsOn.add(lbl2!);

      variables[lbl1!] = (variables[lbl1!] ?? new Variable(lbl1!));
      variables[lbl1!]!.rDependsOn.add(label!);
      variables[lbl2!] = (variables[lbl2!] ?? new Variable(lbl2!));
      variables[lbl2!]!.rDependsOn.add(label!);

      variables[label!]!.rules = [...variables[label!]!.rules, (vs: Variables) => {
        const var1 = vs[lbl1!];
        const var2 = vs[lbl2!];

        if (!var1?.isResolved() || !var2?.isResolved()) return undefined;

        return { x: (var1.value!.x + var2.value!.x) / 2, y: (var1.value!.y + var2.value!.y) / 2 };
      }];
    } else if (l.includes(" from ")) {
      const [label, def] = l.split(" is ", 2);
      const [vec, lbl1] = def!.split(" from ", 2);
      const [x, y] = vec!.split(",", 2);

      variables[label!] = (variables[label!] ?? new Variable(label!));
      variables[label!]!.dependsOn.add(lbl1!);

      variables[lbl1!] = (variables[lbl1!] ?? new Variable(lbl1!));
      variables[lbl1!]!.rDependsOn.add(label!);

      variables[label!]!.rules = [...variables[label!]!.rules, (vs: Variables) => {
        const var1 = vs[lbl1!];

        if (!var1?.isResolved()) return undefined;

        return { x: (var1.value!.x + parseInt(x!)), y: (var1.value!.y + parseInt(y!)) };
      }];
    } else throw Error(`unparseable line: ${l}`);
  });
  return variables;
}

export function part1(input: string): Location {
  const variables = parseVariables(input);

  while (!variables.SHOVEL!.isResolved()) {
    Object.values(variables).forEach((v) => {
      if (!v.isResolved()) {
        for (const r of v.rules) {
          const rVal = r(variables);
          if (rVal !== undefined) {
            v.value = rVal;
            break;
          }
        }
      }
    });
  }

  return variables.SHOVEL!.value!;
}

export function part2(input: string): Location {
  const variables = parseVariables(input);

  while (!variables.X!.isResolved()) {
    Object.values(variables).forEach((v) => {
      if (!v.isResolved()) {
        for (const r of v.rules) {
          const rVal = r(variables);
          if (rVal !== undefined) v.value = rVal;
          break;
        }
      }
    });
  }

  return variables.X!.value!;
}
