import {
  absDependencies,
  addDependencies,
  cosDependencies,
  create,
  derivativeDependencies,
  divideDependencies,
  expDependencies,
  logDependencies,
  multiplyDependencies,
  parseDependencies,
  powDependencies,
  sinDependencies,
  sqrtDependencies,
  subtractDependencies,
  tanDependencies,
  unaryMinusDependencies,
  unaryPlusDependencies,
  type MathNode,
} from "mathjs";

const math = create({
  absDependencies,
  addDependencies,
  cosDependencies,
  derivativeDependencies,
  divideDependencies,
  expDependencies,
  logDependencies,
  multiplyDependencies,
  parseDependencies,
  powDependencies,
  sinDependencies,
  sqrtDependencies,
  subtractDependencies,
  tanDependencies,
  unaryMinusDependencies,
  unaryPlusDependencies,
});

const FUNCTIONS = new Set(["sin", "cos", "tan", "exp", "log", "sqrt", "abs"]);
const OPERATORS = new Set([
  "add",
  "subtract",
  "multiply",
  "divide",
  "pow",
  "unaryMinus",
  "unaryPlus",
]);
const CONSTANTS: Record<string, number> = { e: Math.E, pi: Math.PI };
const MAX_LENGTH = 200;

export type Params = Record<string, number>;

export class ExpressionError extends Error {}

export interface Expression {
  /** Value at x, or NaN where the function has no real value. */
  at: (x: number, params?: Params) => number;
  /** Derivative with respect to x. */
  slopeAt: (x: number, params?: Params) => number;
  tex: string;
}

type AnyNode = MathNode & {
  fn?: string | { name?: string };
  name?: string;
  value?: unknown;
};

/** Only plain arithmetic gets through: no assignment, indexing, strings or unknown names. */
function assertAllowed(root: MathNode, names: Set<string>) {
  const functionNames = new Set<MathNode>();
  root.traverse((raw, path, parent) => {
    const node = raw as AnyNode;
    if (path === "fn" && parent?.type === "FunctionNode") {
      functionNames.add(raw);
      return;
    }
    switch (node.type) {
      case "ParenthesisNode":
        return;
      case "ConstantNode":
        if (typeof node.value === "number" && Number.isFinite(node.value)) return;
        break;
      case "SymbolNode":
        if (names.has(node.name ?? "")) return;
        throw new ExpressionError(`Unknown name "${node.name}"`);
      case "OperatorNode":
        if (OPERATORS.has(node.fn as string)) return;
        break;
      case "FunctionNode": {
        const name = typeof node.fn === "string" ? node.fn : node.fn?.name;
        if (name && FUNCTIONS.has(name)) return;
        throw new ExpressionError(`Function "${name}" is not allowed`);
      }
    }
    throw new ExpressionError(`"${raw.toString()}" is not allowed here`);
  });
}

/** Without this, mathjs reads letters such as h as units and sets them upright. */
function symbolTex(raw: MathNode) {
  const node = raw as AnyNode;
  if (node.type !== "SymbolNode") return undefined;
  return node.name === "pi" ? "\\pi" : node.name;
}

function evaluator(node: MathNode) {
  const code = node.compile();
  return (x: number, params: Params = {}) => {
    try {
      const value: unknown = code.evaluate({ ...CONSTANTS, ...params, x });
      return typeof value === "number" ? value : NaN;
    } catch {
      return NaN;
    }
  };
}

export function parseExpression(source: string, params: string[] = []): Expression {
  if (source.length > MAX_LENGTH) throw new ExpressionError("Expression is too long");
  let node: MathNode;
  try {
    node = math.parse(source);
  } catch (error) {
    throw new ExpressionError(`Cannot read "${source}": ${(error as Error).message}`);
  }
  assertAllowed(node, new Set(["x", ...Object.keys(CONSTANTS), ...params]));
  return {
    at: evaluator(node),
    slopeAt: evaluator(math.derivative(node, "x")),
    tex: node.toTex({ handler: symbolTex }),
  };
}
