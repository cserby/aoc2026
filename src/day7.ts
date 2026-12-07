/* eslint-disable @typescript-eslint/no-non-null-assertion */
import Z3 from "z3-solver";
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

interface Equation { coeffs: Record<string, bigint>; rhs: { x: bigint; y: bigint } }
type Knowns = Record<string, { x: bigint; y: bigint }>;
interface EquationSystem { equations: Equation[]; knowns: Knowns }

function parseEquations(input: string): EquationSystem {
  return lines(input)
    .reduce<EquationSystem>(
      ({ equations: prevEquations, knowns: prevKnowns }, line) => {
        if (line.includes(" is at ")) {
          const [label, loc] = line.split(" is at ", 2);
          const [x, y] = loc!.split(",", 2).map(i => BigInt(parseInt(i)));
          return {
            equations: prevEquations,
            knowns: {
              ...prevKnowns,
              [label!]: { x: x!, y: y! },
            },
          };
        } else if (line.includes(" is between ")) {
          const [label, def] = line.split(" is between ", 2);
          const [lbl1, lbl2] = def!.split(" and ");

          return {
            equations: [...prevEquations, {
              coeffs: {
                [label!]: BigInt(2),
                [lbl1!]: BigInt(-1),
                [lbl2!]: BigInt(-1),
              },
              rhs: {
                x: BigInt(0),
                y: BigInt(0),
              },
            }],
            knowns: prevKnowns,
          };
        } else if (line.includes(" from ")) {
          const [label, def] = line.split(" is ", 2);
          const [vec, lbl1] = def!.split(" from ", 2);
          const [x, y] = vec!.split(",", 2).map(i => BigInt(parseInt(i)));

          return {
            equations: [...prevEquations, {
              coeffs: {
                [label!]: BigInt(1),
                [lbl1!]: BigInt(-1),
              },
              rhs: {
                x: x!,
                y: y!,
              },
            }],
            knowns: prevKnowns,
          };
        } else throw new Error("wtf");
      },
      { equations: [], knowns: {} },
    );
}

async function solve(z3: Z3.Context, equationSystem: EquationSystem, coord: "x" | "y", target = "X") {
  const vars = new Map<string, Z3.Arith>();
  const v = (label: string) => vars.getOrInsertComputed(label, () => z3.Real.const(label));

  const solver = new z3.Solver();

  for (const [label, pos] of Object.entries(equationSystem.knowns)) {
    solver.add(v(label).eq(pos[coord]));
  }

  for (const eq of equationSystem.equations) {
    const lhs = Object.entries(eq.coeffs)
      .map(([label, c]) => v(label).mul(c))
      .reduce((acc, term) => acc.add(term), z3.Real.val(0));

    solver.add(lhs.eq(eq.rhs[coord]));
  }

  const solution = await solver.check();
  if (solution !== "sat") throw new Error("wtf");

  const trgt = solver.model().eval(v(target));
  if (!z3.isRealVal(trgt)) throw new Error("wtf2");

  return trgt.value();
}

export async function part2(input: string): Promise<Location> {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const { Context, em } = await Z3.init();
  const z3 = Context("main");
  const equationSystem = parseEquations(input);
  const x = await solve(z3, equationSystem, "x", "X");
  const y = await solve(z3, equationSystem, "y", "X");
  if (x.denominator !== BigInt(1) || y.denominator !== BigInt(1)) throw Error("not integers");
  const result = {
    x: Number(x.numerator),
    y: Number(y.numerator),
  };
  await Z3.killThreads(em);
  return result;
}
