import { useCallback, useEffect, useRef, useState } from "react";
import { Code2Icon, EyeIcon } from "lucide-react";
import { toast } from "sonner";
import { tinykeys } from "tinykeys";

import { AppHeader } from "@/components/app-header";
import { DiagnosticsBanner } from "@/components/diagnostics-banner";
import { Editor, type EditorHandle } from "@/components/editor";
import { PreviewPane } from "@/components/preview-pane";
import { PaneHandle } from "@/components/pane-handle";
import { ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { useChiiSession } from "@/hooks/use-chii-session";
import { useCompiledHTML } from "@/hooks/use-compiled-html";
import { useIsCompact } from "@/hooks/use-media-query";
import { compileHTMLAsync } from "@/lib/compiler-client";
import { toggleEruda } from "@/lib/preview-runtime";
import { encodeCode } from "@/lib/url-state";
import { cn } from "@/lib/utils";

interface PlaygroundProps {
  initialCode: string;
}

export function Playground({ initialCode }: PlaygroundProps) {
  const compact = useIsCompact();
  const [code, setCode] = useState(initialCode);
  const [runNonce, setRunNonce] = useState(0);
  const [debugOpen, setDebugOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("preview");

  const editorRef = useRef<EditorHandle>(null);
  const previewRef = useRef<HTMLIFrameElement>(null);
  const devtoolsRef = useRef<HTMLIFrameElement>(null);
  const debounceRef = useRef<number | null>(null);
  const lastSyncedCodeRef = useRef(initialCode);

  const compiled = useCompiledHTML(code, "preview");
  const { inject, debugOpenRef } = useChiiSession(previewRef, devtoolsRef, debugOpen);

  const handleEditorChange = useCallback((value: string) => {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(() => {
      debounceRef.current = null;
      setCode(value);
    }, 300);
  }, []);

  useEffect(
    () => () => {
      if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
    },
    []
  );

  // Keep the URL shareable after edits without pushing history entries.
  useEffect(() => {
    if (code === lastSyncedCodeRef.current) return;
    const timer = window.setTimeout(() => {
      lastSyncedCodeRef.current = code;
      const nextHash = `#${encodeCode(code)}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(window.history.state, "", nextHash);
      }
    }, 700);
    return () => window.clearTimeout(timer);
  }, [code]);

  const handleSelectTemplate = useCallback(
    (templateCode: string, name: string) => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      setCode(templateCode);
      editorRef.current?.setValue(templateCode);
      toast.success(`Loaded ${name}`);
      if (compact) setMobileTab("preview");
    },
    [compact]
  );

  const handleRun = useCallback(() => {
    setRunNonce((value) => value + 1);
    if (compact) setMobileTab("preview");
  }, [compact]);

  useEffect(() => {
    return tinykeys(window, {
      "$mod+Enter": (event) => {
        event.preventDefault();
        handleRun();
      },
    });
  }, [handleRun]);

  const handleCloseDebug = useCallback(() => {
    setDebugOpen(false);
  }, []);

  const handleToggleDebug = useCallback(() => {
    if (debugOpen) {
      handleCloseDebug();
      return;
    }
    const document = previewRef.current?.contentDocument;
    if (document?.getElementById("__chii_target__")) {
      // The previous session's target script is still attached to this document.
      // Reload the preview so a fresh target can be injected for the new session.
      setRunNonce((value) => value + 1);
    }
    setDebugOpen(true);
    if (compact) setMobileTab("preview");
  }, [compact, debugOpen, handleCloseDebug]);

  const handlePreviewLoad = useCallback(() => {
    if (debugOpenRef.current) inject();
  }, [debugOpenRef, inject]);

  const handleEruda = useCallback(() => {
    const preview = previewRef.current;
    if (!preview || preview.contentDocument?.readyState === "loading") return;
    toggleEruda(preview);
  }, []);

  const handleExport = useCallback(async () => {
    try {
      const result = await compileHTMLAsync(code, "export");
      const blob = new Blob([result.html], { type: "text/html" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "index.html";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success("Exported index.html");
    } catch (error) {
      toast.error("Export failed", {
        description: error instanceof Error ? error.message : undefined,
      });
    }
  }, [code]);

  const diagnostics = compiled.result?.diagnostics ?? [];
  const hasErrors = diagnostics.some((diagnostic) => diagnostic.severity === "error");

  const editorPane = (
    <div className="flex h-full min-h-0 flex-col">
      <Editor
        ref={editorRef}
        initialValue={code}
        onChange={handleEditorChange}
        className="min-h-0 flex-1"
      />
      {compiled.error && (
        <div className="shrink-0 border-t border-destructive/20 bg-destructive/10 px-3 py-1.5 text-xs text-destructive">
          {compiled.error}
        </div>
      )}
      <DiagnosticsBanner diagnostics={diagnostics} />
    </div>
  );

  const previewPane = (
    <PreviewPane
      html={compiled.result?.html ?? null}
      runNonce={runNonce}
      layoutKey={compact ? "compact" : "desktop"}
      previewRef={previewRef}
      devtoolsRef={devtoolsRef}
      onPreviewLoad={handlePreviewLoad}
      debugOpen={debugOpen}
    />
  );

  const mobileTabs = (
    <div className="flex h-9 shrink-0 items-center gap-1 border-b bg-muted/30 p-1">
      <button
        type="button"
        onClick={() => setMobileTab("editor")}
        aria-pressed={mobileTab === "editor"}
        className={cn(
          "flex h-full flex-1 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors",
          mobileTab === "editor"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <Code2Icon className="size-3.5" />
        Editor
      </button>
      <button
        type="button"
        onClick={() => setMobileTab("preview")}
        aria-pressed={mobileTab === "preview"}
        className={cn(
          "flex h-full flex-1 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors",
          mobileTab === "preview"
            ? "bg-background text-foreground shadow-sm"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        <EyeIcon className="size-3.5" />
        Preview
        {hasErrors && <span className="size-1.5 rounded-full bg-destructive" />}
      </button>
    </div>
  );

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <AppHeader
        code={code}
        compact={compact}
        debugOpen={debugOpen}
        onSelectTemplate={handleSelectTemplate}
        onRun={handleRun}
        onToggleDebug={handleToggleDebug}
        onEruda={handleEruda}
        onExport={handleExport}
      />

      {compact ? (
        <div className="flex min-h-0 flex-1 flex-col">
          {mobileTabs}
          <div className="relative min-h-0 flex-1">
            <div
              className={cn(
                "absolute inset-0 min-h-0 flex-col",
                mobileTab === "editor" ? "flex" : "hidden"
              )}
            >
              {editorPane}
            </div>
            <div
              className={cn(
                "absolute inset-0 min-h-0 flex-col",
                mobileTab === "preview" ? "flex" : "hidden"
              )}
            >
              {previewPane}
            </div>
          </div>
        </div>
      ) : (
        <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
          <ResizablePanel defaultSize="46" minSize="28" className="min-w-0">
            {editorPane}
          </ResizablePanel>
          <PaneHandle withHandle />
          <ResizablePanel defaultSize="54" minSize="30" className="min-w-0">
            {previewPane}
          </ResizablePanel>
        </ResizablePanelGroup>
      )}
    </div>
  );
}
