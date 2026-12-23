import { useState } from "react";
import { ChevronDownIcon, TriangleAlertIcon } from "lucide-react";

import type { CompileDiagnostic } from "@/lib/compiler/types";
import { cn } from "@/lib/utils";

interface DiagnosticsBannerProps {
  diagnostics: CompileDiagnostic[];
}

function formatDiagnostic(diagnostic: CompileDiagnostic): string {
  const location =
    diagnostic.scriptIndex !== undefined
      ? diagnostic.line !== undefined
        ? `module ${diagnostic.scriptIndex}:${diagnostic.line}:${diagnostic.column ?? 1}`
        : `module ${diagnostic.scriptIndex}`
      : null;
  return location ? `[${location}] ${diagnostic.message}` : diagnostic.message;
}

export function DiagnosticsBanner({ diagnostics }: DiagnosticsBannerProps) {
  const [expanded, setExpanded] = useState(false);
  if (diagnostics.length === 0) return null;

  const errors = diagnostics.filter((diagnostic) => diagnostic.severity === "error").length;
  const warnings = diagnostics.length - errors;
  const isError = errors > 0;

  return (
    <div
      className={cn(
        "shrink-0 border-t text-xs",
        isError
          ? "border-destructive/20 bg-destructive/10 text-destructive"
          : "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400"
      )}
    >
      <button
        type="button"
        onClick={() => setExpanded((value) => !value)}
        className="flex w-full items-center gap-2 px-3 py-1.5 text-left"
        aria-expanded={expanded}
      >
        <TriangleAlertIcon className="size-3.5 shrink-0" />
        <span className="shrink-0 font-medium">
          {isError ? `${errors} error${errors === 1 ? "" : "s"}` : ""}
          {isError && warnings > 0 ? " · " : ""}
          {warnings > 0 ? `${warnings} warning${warnings === 1 ? "" : "s"}` : ""}
        </span>
        <span className="truncate opacity-80">{diagnostics[0].message}</span>
        <ChevronDownIcon
          className={cn("ml-auto size-3.5 shrink-0 transition-transform", expanded && "rotate-180")}
        />
      </button>
      {expanded && (
        <ul className="max-h-36 space-y-1 overflow-auto border-t border-current/15 px-3 py-1.5 font-mono text-[11px] leading-relaxed">
          {diagnostics.map((diagnostic, index) => (
            <li key={index} className={diagnostic.severity === "error" ? "" : "opacity-80"}>
              {formatDiagnostic(diagnostic)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
