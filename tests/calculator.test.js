import { calculatorTool } from "../src/tools/calculator.js";
async function run() {
    const cases = [
        { expression: "2+2*3", mode: "evaluate" },
        { expression: "sin(x)^2 + cos(x)^2", mode: "simplify" },
        { expression: "x^3", mode: "derive", variable: "x" },
        { expression: "x", mode: "derive", variable: "x", point: 5 },
        { expression: "x^2", mode: "integrate", variable: "x" },
        { expression: "x", mode: "integrate", variable: "x", lower: 0, upper: 2 },
        { expression: "x^2 - 4", mode: "solve", variable: "x" }
    ];
    for (const c of cases) {
        const res = await calculatorTool(c);
        console.log(`> ${c.mode} ${c.expression} => ${res}`);
    }
}
run();
