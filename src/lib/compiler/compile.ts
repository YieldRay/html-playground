import ts from "typescript";

import { buildImportMap } from "./importmap";
import type { CompileDiagnostic, CompileMode, CompileResult, ImportMap } from "./types";

const MODULE_FILE_NAME = "module.tsx";

const CLASSIC_SCRIPT_TYPES = new Set([
  "",
  "text/javascript",
  "application/javascript",
  "text/ecmascript",
  "application/ecmascript",
]);

function isImportDeclarationTypeOnly(node: ts.ImportDeclaration): boolean {
  const clause = node.importClause;
  if (!clause) return false;
  if (clause.isTypeOnly) return true;
  if (clause.name) return false;
  if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
    const elements = clause.namedBindings.elements;
    return elements.length > 0 && elements.every((element) => element.isTypeOnly);
  }
  return false;
}

function scanModuleSpecifiers(source: string): string[] {
  const sourceFile = ts.createSourceFile(
    MODULE_FILE_NAME,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX
  );
  const specifiers = new Set<string>();

  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      if (!isImportDeclarationTypeOnly(node)) specifiers.add(node.moduleSpecifier.text);
    }

    if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier) &&
      !node.isTypeOnly
    ) {
      specifiers.add(node.moduleSpecifier.text);
    }

    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      specifiers.add(node.arguments[0].text);
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return [...specifiers];
}

function scanClassicDynamicImports(source: string): string[] {
  const sourceFile = ts.createSourceFile(
    "classic.js",
    source,
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.JS
  );
  const specifiers = new Set<string>();

  const visit = (node: ts.Node): void => {
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      specifiers.add(node.arguments[0].text);
    }
    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return [...specifiers];
}

function transpileModuleSource(source: string): {
  js: string;
  diagnostics: Omit<CompileDiagnostic, "scriptIndex">[];
} {
  const result = ts.transpileModule(source, {
    fileName: MODULE_FILE_NAME,
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
      allowJs: true,
      removeComments: false,
    },
  });

  const diagnostics = (result.diagnostics ?? []).map((diagnostic) => {
    const entry: Omit<CompileDiagnostic, "scriptIndex"> = {
      severity: "error",
      message: `TS${diagnostic.code}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")}`,
      code: diagnostic.code,
    };
    if (diagnostic.file && typeof diagnostic.start === "number") {
      const { line, character } = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
      entry.line = line + 1;
      entry.column = character + 1;
    }
    return entry;
  });

  return { js: result.outputText, diagnostics };
}

function readExistingImportMap(
  doc: Document,
  diagnostics: CompileDiagnostic[]
): ImportMap | null {
  const scripts = Array.from(doc.querySelectorAll('script[type="importmap"]'));
  if (scripts.length === 0) return null;
  if (scripts.length > 1) {
    diagnostics.push({
      severity: "warning",
      message: "Multiple import maps found; entries were merged into one generated import map.",
    });
  }

  const merged: ImportMap = { imports: {} };

  for (const script of scripts) {
    const text = script.textContent ?? "";
    script.remove();
    try {
      const data: unknown = JSON.parse(text);
      if (!data || typeof data !== "object" || Array.isArray(data)) {
        throw new Error("import map must be a JSON object");
      }
      const record = data as Record<string, unknown>;
      if (record.imports && typeof record.imports === "object" && !Array.isArray(record.imports)) {
        for (const [key, value] of Object.entries(record.imports as Record<string, unknown>)) {
          if (typeof value === "string") merged.imports[key] = value;
        }
      }
      if (record.scopes && typeof record.scopes === "object" && !Array.isArray(record.scopes)) {
        for (const [scope, mapping] of Object.entries(record.scopes as Record<string, unknown>)) {
          if (!mapping || typeof mapping !== "object" || Array.isArray(mapping)) continue;
          const output: Record<string, string> = {};
          for (const [key, value] of Object.entries(mapping as Record<string, unknown>)) {
            if (typeof value === "string") output[key] = value;
          }
          if (Object.keys(output).length > 0) {
            merged.scopes = { ...(merged.scopes ?? {}), [scope]: output };
          }
        }
      }
    } catch (error) {
      diagnostics.push({
        severity: "warning",
        message: `Ignored an invalid <script type="importmap">: ${
          error instanceof Error ? error.message : String(error)
        }`,
      });
    }
  }

  return merged;
}

function serializeDocument(doc: Document): string {
  const doctype = doc.doctype
    ? `<!DOCTYPE ${doc.doctype.name}${
        doc.doctype.publicId ? ` PUBLIC "${doc.doctype.publicId}"` : ""
      }${doc.doctype.systemId ? ` "${doc.doctype.systemId}"` : ""}>\n`
    : "";
  return doctype + doc.documentElement.outerHTML;
}

export function compileHTML(html: string, mode: CompileMode = "preview"): CompileResult {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const diagnostics: CompileDiagnostic[] = [];
  const specifiers = new Set<string>();
  let moduleCount = 0;

  const existingImportMap = readExistingImportMap(doc, diagnostics);

  for (const script of Array.from(doc.querySelectorAll("script"))) {
    const type = (script.getAttribute("type") ?? "").trim().toLowerCase();
    const hasSrc = script.hasAttribute("src");
    const source = script.textContent ?? "";

    if (type === "module") {
      if (hasSrc || !source.trim()) continue;

      moduleCount += 1;
      const scriptIndex = moduleCount;

      for (const specifier of scanModuleSpecifiers(source)) specifiers.add(specifier);

      const { js, diagnostics: scriptDiagnostics } = transpileModuleSource(source);
      for (const diagnostic of scriptDiagnostics) {
        diagnostics.push({ ...diagnostic, scriptIndex });
      }
      script.textContent = js;
      continue;
    }

    if (CLASSIC_SCRIPT_TYPES.has(type) && !hasSrc && source.trim()) {
      for (const specifier of scanClassicDynamicImports(source)) specifiers.add(specifier);
    }
  }

  const { importMap, diagnostics: importMapDiagnostics } = buildImportMap(specifiers, {
    mode,
    existing: existingImportMap,
  });
  diagnostics.push(...importMapDiagnostics);

  const importMapScript = doc.createElement("script");
  importMapScript.setAttribute("type", "importmap");
  const payload: ImportMap = { imports: importMap.imports };
  if (importMap.scopes && Object.keys(importMap.scopes).length > 0) payload.scopes = importMap.scopes;
  importMapScript.textContent = JSON.stringify(payload).replace(/</g, "\\u003c");
  doc.head.prepend(importMapScript);

  return {
    html: serializeDocument(doc),
    importMap,
    diagnostics,
    moduleCount,
  };
}
