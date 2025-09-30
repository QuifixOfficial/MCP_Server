import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { calculatorArgs, calculatorTool } from "./tools/calculator.js";
import { javaArgs, javaInterpreterTool } from "./tools/java.js";
const server = new Server({
    name: "openwebui-mcp-math-server",
    version: "0.1.0"
}, {
    capabilities: {
        tools: {}
    }
});
const calculatorToolDef = {
    name: "calculator",
    description: "Evaluate, simplify, differentiate, integrate, or solve math expressions. Modes: evaluate|simplify|derive|integrate|solve.",
    inputSchema: {
        type: "object",
        properties: {
            expression: { type: "string", description: "Math expression, e.g. sin(x)^2 + cos(x)^2" },
            mode: {
                type: "string",
                enum: ["evaluate", "simplify", "derive", "integrate", "solve"],
                default: "evaluate"
            },
            variable: { type: "string", description: "Primary variable, default x" },
            point: { type: "number", description: "If set in derive, evaluate derivative at this point" },
            lower: { type: "number", description: "Lower bound for definite integral" },
            upper: { type: "number", description: "Upper bound for definite integral" }
        },
        required: ["expression"],
        additionalProperties: false
    }
};
const javaToolDef = {
    name: "java_interpreter",
    description: "Run Java code in a sandboxed, ephemeral workspace. Intended for high‑school computer science coursework: compile and run small programs, demonstrate concepts, and answer programming questions. Requires JDK in PATH (javac/java).",
    inputSchema: {
        type: "object",
        properties: {
            code: { type: "string", description: "Java source code containing a public class (e.g., public class Main)" },
            className: { type: "string", description: "Optional public class name; inferred if omitted" },
            stdin: { type: "string", description: "Optional stdin for the program" },
            args: { type: "array", items: { type: "string" }, description: "Optional command-line args for main" },
            timeoutMs: { type: "number", description: "Execution timeout in ms (default 8000, max 30000)" }
        },
        required: ["code"],
        additionalProperties: false
    }
};
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [calculatorToolDef, javaToolDef]
}));
server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const { name, arguments: args } = req.params;
    if (name === "calculator") {
        const parsed = calculatorArgs.safeParse(args ?? {});
        if (!parsed.success) {
            return { content: [{ type: "text", text: `Invalid input: ${parsed.error.message}` }] };
        }
        const result = await calculatorTool(parsed.data);
        return { content: [{ type: "text", text: result }] };
    }
    else if (name === "java_interpreter") {
        const parsed = javaArgs.safeParse(args ?? {});
        if (!parsed.success) {
            return { content: [{ type: "text", text: `Invalid input: ${parsed.error.message}` }] };
        }
        const result = await javaInterpreterTool(parsed.data);
        return { content: [{ type: "text", text: result }] };
    }
    return { content: [{ type: "text", text: `Unknown tool: ${name}` }] };
});
// Use stdio transport for MCP communication (required by OpenWebUI's mcpo)
const transport = new StdioServerTransport();
await server.connect(transport);
