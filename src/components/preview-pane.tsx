import { useEffect, useRef, type RefObject } from "react";

import { PaneHandle } from "@/components/pane-handle";
import { ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";

interface PreviewPaneProps {
  html: string | null;
  runNonce: number;
  layoutKey: string;
  previewRef: RefObject<HTMLIFrameElement | null>;
  devtoolsRef: RefObject<HTMLIFrameElement | null>;
  onPreviewLoad: () => void;
  debugOpen: boolean;
}

export function PreviewPane({
  html,
  runNonce,
  layoutKey,
  previewRef,
  devtoolsRef,
  onPreviewLoad,
  debugOpen,
}: PreviewPaneProps) {
  const appliedRef = useRef<{ html: string; nonce: number; layoutKey: string } | null>(null);

  useEffect(() => {
    const frame = previewRef.current;
    if (!frame || !html) return;
    const last = appliedRef.current;
    if (last && last.html === html && last.nonce === runNonce && last.layoutKey === layoutKey) return;
    appliedRef.current = { html, nonce: runNonce, layoutKey };
    frame.srcdoc = html;
  }, [html, runNonce, layoutKey, previewRef]);

  return (
    <ResizablePanelGroup orientation="vertical" className="h-full min-h-0">
      <ResizablePanel
        id="preview"
        defaultSize={debugOpen ? "60" : "100"}
        minSize="20"
        className="min-h-0 overflow-hidden"
      >
        <iframe
          ref={previewRef}
          title="Preview"
          onLoad={onPreviewLoad}
          className="h-full w-full border-0 bg-white"
        />
      </ResizablePanel>

      {debugOpen && (
        <>
          <PaneHandle withHandle />
          <ResizablePanel
            id="debugger"
            defaultSize="40"
            minSize="15"
            className="min-h-0 overflow-hidden bg-[#202124]"
          >
            <iframe
              ref={devtoolsRef}
              title="Debugger"
              className="h-full w-full border-0"
            />
          </ResizablePanel>
        </>
      )}
    </ResizablePanelGroup>
  );
}
