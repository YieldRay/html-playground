import "./index.css";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Decode } from "console-feed";
import {
  DownloadIcon,
  BanIcon,
  PanelTopOpenIcon,
  PanelTopCloseIcon,
  Share2Icon,
  PlayIcon,
  BugPlayIcon,
  ExternalLinkIcon,
  LoaderIcon,
  Wand2Icon,
  CircleHelpIcon,
} from "lucide-react";
import { tinykeys } from "tinykeys";

import { Button } from "@/components/ui/button";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Separator } from "@/components/ui/separator";
import { ModeToggle } from "@/components/mode-toggle";

import { rewriteHTML, rewriteScript } from "./utils/rewriteHTML";
import { formatHTML } from "./utils/formatHTML";
import { downloadFile, debounce } from "./utils/utils";
import { useEncodedState } from "./hooks/useEncodedState";
import { Editor, type EditorRef } from "./Editor";
import { Sheet } from "./Sheet";
import { ConsolePanel } from "./ConsolePanel";
import { ShareModal } from "./ShareModal";
import { HelpDialog } from "./HelpDialog";
import { TemplatePicker } from "./TemplatePicker";
import { useWindowSizeType } from "./hooks/useMediaQuery";

type Message = ReturnType<typeof Decode>;

/**
 *     App: htmlCode  setHTMLCodeAndSyncToEditor
 *            ^           |
 *            |           v
 *   Editor: onUpdate $value$
 */
export function App({ initialHTML = "" }: { initialHTML?: string }) {
  // State management
  const [htmlCode, setHtmlCode, encodedHash] = useEncodedState(initialHTML);
  const rewrittenCode = useMemo(() => rewriteHTML(htmlCode, true), [htmlCode]);
  const [consoleMessages, setConsoleMessages] = useState<Message[]>([]);
  const [showConsole, setShowConsole] = useState(true);
  const [erudaLoading, setErudaLoading] = useState(false);
  const isCompact = useWindowSizeType() === "compact";
  const [sheetOpen, setSheetOpen] = useState(false);

  // Refs
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const editorRef = useRef<EditorRef>(null);

  // Utility function to update both state and editor
  const setHTMLCodeAndSyncToEditor = useCallback(
    (code: string) => {
      setHtmlCode(code);
      editorRef.current?.setValue(code);
    },
    [setHtmlCode]
  );

  // Utility functions
  const clearConsole = () => setConsoleMessages([]);

  const getIframeDoc = () => {
    if (!iframeRef.current) return null;
    const iframe = iframeRef.current;
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    return iframeDoc;
  };

  // Core functionality
  const runCode = () => {
    const iframeDoc = getIframeDoc();
    if (!iframeDoc) return;

    clearConsole();

    // DEBUG:
    // console.log(rewrittenCode)

    // Write to iframe
    iframeDoc.open();
    iframeDoc.write(rewrittenCode);
    iframeDoc.close();
  };

  const evalConsole = (js: string) => {
    const iframeDoc = getIframeDoc();
    if (!iframeDoc) return;

    iframeDoc.defaultView?.eval(rewriteScript(js));
  };

  // Action handlers
  const downloadCode = () => {
    const rewrittenCode = rewriteHTML(htmlCode, false);
    downloadFile("index.html", rewrittenCode, "text/html");
  };

  const open = () => {
    window.open(`${window.location.origin}${window.location.pathname}#~${encodedHash}`, "_blank");
  };

  const runEruda = async (): Promise<boolean> => {
    const iframeDoc = getIframeDoc();
    if (!iframeDoc) return;

    try {
      setErudaLoading(true);
      await iframeDoc.defaultView?.eval(/*js*/ `pkg2head("eruda").then(() => {
        eruda.init();
        eruda.show();
      })`);
      setShowConsole(false);
      return true;
    } catch {
      return false;
    } finally {
      setErudaLoading(false);
    }
  };

  const format = useCallback(() => {
    const formattedCode = formatHTML(htmlCode);
    if (formattedCode !== htmlCode) {
      setHTMLCodeAndSyncToEditor(formattedCode);
    }
  }, [htmlCode, setHTMLCodeAndSyncToEditor]);

  // Effects
  // Listen for console messages from iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // check if the message is from the iframe
      if (event.source !== iframeRef.current?.contentWindow) return;

      if (Array.isArray(event.data) && event.data.length > 0) {
        setConsoleMessages((prev) => [...prev, Decode(event.data)]);
      } else {
        // Logic here must sync with `rewriteScript`
        const { method, data } = event.data as { method: Message["method"]; data: any };
        setConsoleMessages((prev) => [
          ...prev,
          {
            method,
            data,
            timestamp: "",
          },
        ]);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  // Auto-run code when rewrittenCode changes
  useEffect(() => {
    runCode();
  }, [rewrittenCode]);

  useEffect(() => {
    return tinykeys(window, {
      "Alt+Shift+F": format,
    });
  }, [format]);

  const headerPart = (
    <header className="flex items-center justify-between border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 px-2 py-1 min-h-8">
      <div className="flex items-center gap-1.5">
        <TemplatePicker onSelectTemplate={setHTMLCodeAndSyncToEditor} />
        <Separator orientation="vertical" />
        <h1 className="text-sm font-semibold text-foreground/90 select-none">HTML Playground</h1>
        <Separator orientation="vertical" />
        <HelpDialog>
          <Button variant="ghost" size="sm" className="h-6 w-6 p-0 hover:bg-muted/80 transition-colors" title="Help">
            <CircleHelpIcon className="h-3.5 w-3.5 text-foreground/70" />
          </Button>
        </HelpDialog>
      </div>
      <div className="flex items-center gap-0.5">
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-muted/80 transition-colors"
          onClick={format}
          title="format"
        >
          <Wand2Icon className="h-3.5 w-3.5" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-muted/80 transition-colors"
          onClick={() => setShowConsole(!showConsole)}
          title={showConsole ? "Hide Console" : "Show Console"}
        >
          {showConsole ? <PanelTopOpenIcon className="h-3.5 w-3.5" /> : <PanelTopCloseIcon className="h-3.5 w-3.5" />}
        </Button>

        <ModeToggle />

        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-muted/80 transition-colors"
          onClick={async () => {
            const success = await runEruda();
            if (success) setSheetOpen(true);
          }}
          title="Run Eruda"
        >
          {erudaLoading ? <LoaderIcon className="h-3.5 w-3.5 animate-spin" /> : <BugPlayIcon className="h-3.5 w-3.5" />}
        </Button>

        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-muted/80 transition-colors"
          onClick={downloadCode}
          title="Download HTML"
        >
          <DownloadIcon className="h-3.5 w-3.5" />
        </Button>

        <ShareModal encodedHash={encodedHash}>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 hover:bg-muted/80 transition-colors"
            title="Share Code"
          >
            <Share2Icon className="h-3.5 w-3.5" />
          </Button>
        </ShareModal>

        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-muted/80 transition-colors"
          onClick={open}
          title="Open in New Tab"
        >
          <ExternalLinkIcon className="h-3.5 w-3.5" />
        </Button>

        <Separator orientation="vertical" />

        <Button
          variant="default"
          size="sm"
          className="h-6 px-2.5 bg-primary hover:bg-primary/90 transition-colors"
          onClick={() => {
            setSheetOpen(true);
            runCode();
          }}
          title="Run Code"
        >
          <PlayIcon className="h-3.5 w-3.5 mr-1" />
          <span className="text-xs font-medium">Run</span>
        </Button>
      </div>
    </header>
  );

  const editorPart = (
    <Editor
      ref={editorRef}
      language="html"
      initValue={htmlCode}
      // Sync the code back to App state when edit the code
      onUpdate={debounce((value: string) => setHtmlCode(value), 500)}
      className="grid w-full h-full overflow-auto"
    />
  );

  const previewPart = <iframe ref={iframeRef} className="w-full h-full" title="Preview" />;

  const consoleActionPart = (
    <div className="flex items-center justify-between border-b px-1 py-0.5 bg-muted/30 min-h-[20px]">
      <Button
        variant="ghost"
        size="sm"
        className="h-4 w-4 p-0 hover:text-gray-400"
        onClick={clearConsole}
        title="Clear Console"
      >
        <BanIcon className="h-2.5 w-2.5" />
      </Button>

      <span className="text-[10px] text-muted-foreground">Console</span>

      <Button
        variant="ghost"
        size="sm"
        className="h-4 w-4 p-0 hover:text-gray-400"
        onClick={() => setShowConsole(!showConsole)}
        title={showConsole ? "Hide Console" : "Show Console"}
      >
        {showConsole ? <PanelTopOpenIcon className="h-2.5 w-2.5" /> : <PanelTopCloseIcon className="h-2.5 w-2.5" />}
      </Button>
    </div>
  );

  const consolePart = (
    <ConsolePanel
      messages={consoleMessages}
      onCommand={(command) => {
        setConsoleMessages((prev) => [
          ...prev,
          {
            method: "command",
            data: [command],
            timestamp: "",
          },
        ]);
        evalConsole(command);
      }}
    />
  );

  const previewAndConsolePart = (
    <ResizablePanelGroup direction="vertical">
      <ResizablePanel defaultSize={75} minSize={25}>
        {previewPart}
      </ResizablePanel>

      {showConsole && (
        <>
          <ResizableHandle withHandle />
          {consoleActionPart}
          <ResizablePanel defaultSize={25}>{consolePart}</ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  );

  if (isCompact) {
    return (
      <div className="h-full flex flex-col">
        {headerPart}
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen} side="bottom" className="h-[calc(100vh-2rem)]">
          {previewAndConsolePart}
        </Sheet>
        {editorPart}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {headerPart}
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        <ResizablePanel defaultSize={50}>{editorPart}</ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={50}>{previewAndConsolePart}</ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}

export default App;
