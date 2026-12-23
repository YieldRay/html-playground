export type CompileMode = "preview" | "export";

export interface CompileDiagnostic {
  severity: "error" | "warning";
  message: string;
  scriptIndex?: number;
  line?: number;
  column?: number;
  code?: number;
}

export interface ImportMap {
  imports: Record<string, string>;
  scopes?: Record<string, Record<string, string>>;
}

export interface CompileResult {
  html: string;
  importMap: ImportMap;
  diagnostics: CompileDiagnostic[];
  moduleCount: number;
}
