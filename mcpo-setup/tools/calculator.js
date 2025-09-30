import { z } from "zod";
import { create, all } from "mathjs";
import nerdamer from "nerdamer";
import "nerdamer/Algebra.js";
import "nerdamer/Calculus.js";
import "nerdamer/Solve.js";
const math = create(all, {
    number: "number"
});
export const calculatorArgs = z.object({
    expression: z.string().min(1, "Expression is required"),
    mode: z
        .enum(["evaluate", "simplify", "derive", "integrate", "solve"])
        .default("evaluate"),
    variable: z.string().default("x").optional(),
    point: z.number().optional(),
    lower: z.number().optional(),
    upper: z.number().optional()
});
export async function calculatorTool({ expression, mode = "evaluate", variable = "x", point, lower, upper }) {
    try {
        switch (mode) {
            case "evaluate": {
                const res = math.evaluate(expression);
                return String(res);
            }
            case "simplify": {
                const res = math.simplify(expression).toString();
                return res;
            }
            case "derive": {
                // symbolic derivative using nerdamer
                const d = nerdamer(`diff(${expression}, ${variable})`).toString();
                if (typeof point === "number") {
                    const f = math.parse(d).compile();
                    const value = f.evaluate({ [variable]: point });
                    return `${d}\nAt ${variable}=${point}: ${value}`;
                }
                return d;
            }
            case "integrate": {
                // symbolic integral (indefinite) using nerdamer
                const integ = nerdamer(`integrate(${expression}, ${variable})`).toString();
                if (typeof lower === "number" && typeof upper === "number") {
                    // definite integral via numeric evaluation of antiderivative
                    const F = math.parse(integ).compile();
                    const val = F.evaluate({ [variable]: upper }) - F.evaluate({ [variable]: lower });
                    return `${integ} + C\nFrom ${lower} to ${upper}: ${val}`;
                }
                return `${integ} + C`;
            }
            case "solve": {
                // Solve expression=0 for variable
                const sol = nerdamer.solve(expression, variable);
                return sol.toString();
            }
            default:
                return "Unsupported mode";
        }
    }
    catch (err) {
        return `Error: ${err?.message || String(err)}`;
    }
}
