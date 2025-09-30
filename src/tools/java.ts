import { z } from "zod";
import { promises as fs } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { randomUUID } from "node:crypto";
import { spawn, execFile } from "node:child_process";

export const javaArgs = z.object({
  code: z.string().min(1, "Java code is required"),
  className: z.string().optional().describe("Public class name; inferred if omitted"),
  stdin: z.string().optional().describe("Program input to pass on stdin"),
  args: z.array(z.string()).optional().describe("Command-line arguments for main"),
  timeoutMs: z
    .number()
    .int()
    .min(1000)
    .max(30000)
    .optional()
    .describe("Execution timeout in ms (default 8000, max 30000)")
});

export type JavaArgs = z.infer<typeof javaArgs>;

function inferClassName(code: string): string | undefined {
  const m = code.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
  return m?.[1];
}

function extractPackage(code: string): string | undefined {
  const m = code.match(/package\s+([A-Za-z_][\w]*(?:\.[A-Za-z_][\w]*)*)\s*;/);
  return m?.[1];
}

async function ensureDir(p: string) {
  await fs.mkdir(p, { recursive: true });
}

async function runExecFile(
  file: string,
  args: string[],
  options: { cwd: string; timeout: number }
): Promise<{ stdout: string; stderr: string }> {
  return new Promise((resolve, reject) => {
    execFile(
      file,
      args,
      { cwd: options.cwd, timeout: options.timeout, maxBuffer: 2 * 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) return reject({ error, stdout, stderr });
        resolve({ stdout: String(stdout), stderr: String(stderr) });
      }
    );
  });
}

async function runJava(
  cwd: string,
  mainClass: string,
  programArgs: string[] = [],
  stdinStr: string | undefined,
  timeout: number
): Promise<{ stdout: string; stderr: string; code: number | null; signal: NodeJS.Signals | null }> {
  return new Promise((resolve) => {
    const child = spawn("java", ["-cp", ".", mainClass, ...programArgs], {
      cwd,
      stdio: ["pipe", "pipe", "pipe"]
    });

    let stdout = "";
    let stderr = "";

    const to = setTimeout(() => {
      child.kill("SIGKILL");
    }, timeout);

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");

    child.stdout.on("data", (d) => (stdout += String(d)));
    child.stderr.on("data", (d) => (stderr += String(d)));

    child.on("exit", (code, signal) => {
      clearTimeout(to);
      resolve({ stdout, stderr, code, signal });
    });

    if (stdinStr) {
      child.stdin.write(stdinStr);
    }
    child.stdin.end();
  });
}

export async function javaInterpreterTool({ code, className, stdin, args, timeoutMs }: JavaArgs): Promise<string> {
  const timeout = Math.min(Math.max(timeoutMs ?? 8000, 1000), 30000);
  const inferred = className || inferClassName(code) || "Main";
  const pkg = extractPackage(code);

  const base = join(tmpdir(), `mcp-java-${randomUUID()}`);
  const srcDir = base;
  const pkgPath = pkg ? join(...pkg.split(".")) : "";
  const fullDir = pkg ? join(srcDir, pkgPath) : srcDir;
  const srcPath = join(fullDir, `${inferred}.java`);
  const runtimeClass = pkg ? `${pkg}.${inferred}` : inferred;

  try {
    await ensureDir(fullDir);
    await fs.writeFile(srcPath, code, "utf8");

    // Compile
    try {
      await runExecFile("javac", [srcPath], { cwd: base, timeout });
    } catch (e: any) {
      const stderr = e?.stderr || "";
      const stdout = e?.stdout || "";
      if (String(e?.error?.message || "").includes("ENOENT")) {
        return "Error: 'javac' not found. Install JDK and ensure javac is in PATH.";
      }
      return `Compilation failed:\n${stderr || stdout}`;
    }

    // Run
    let runRes;
    try {
      runRes = await runJava(base, runtimeClass, args || [], stdin, timeout);
    } catch (e: any) {
      const msg = e?.message || String(e);
      if (msg.includes("ENOENT")) return "Error: 'java' not found. Install JDK and ensure java is in PATH.";
      return `Runtime error: ${msg}`;
    }

    if (runRes.signal === "SIGKILL") {
      return `Timed out after ${timeout} ms.`;
    }

    const out = runRes.stdout?.trim() || "";
    const err = runRes.stderr?.trim() || "";
    const exit = runRes.code ?? 0;

    let summary = `Exit code: ${exit}`;
    if (out) summary += `\nSTDOUT:\n${out}`;
    if (err) summary += `\nSTDERR:\n${err}`;

    return summary;
  } catch (err: any) {
    return `Error: ${err?.message || String(err)}`;
  } finally {
    // Best-effort cleanup of temp tree
    try {
      await fs.rm(base, { recursive: true, force: true });
    } catch {}
  }
}
