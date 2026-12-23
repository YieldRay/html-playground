import type { CompileMode, CompileResult } from "./compiler/types";

let compilerPromise: Promise<typeof import("./compiler/compile")> | null = null;

export function loadCompiler(): Promise<typeof import("./compiler/compile")> {
  compilerPromise ??= import("./compiler/compile");
  return compilerPromise;
}

export async function compileHTMLAsync(html: string, mode: CompileMode): Promise<CompileResult> {
  const { compileHTML } = await loadCompiler();
  return compileHTML(html, mode);
}
