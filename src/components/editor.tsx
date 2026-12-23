import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import type { PrismEditor } from "prism-code-editor";
import { basicEditor, type SetupOptions } from "prism-code-editor/setups";
import type { EditorTheme } from "prism-code-editor/themes";

import "prism-code-editor/prism/languages/css-extras";
import "prism-code-editor/prism/languages/javascript";
import "prism-code-editor/prism/languages/jsx";
import "prism-code-editor/prism/languages/markup";
import "prism-code-editor/prism/languages/typescript";

import { useIsDarkTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

const EDITOR_SCROLLBAR_STYLES = `
@supports not selector(::-webkit-scrollbar) {
  * {
    scrollbar-width: thin;
    scrollbar-color: color-mix(in oklab, var(--foreground) 22%, transparent) transparent;
  }
}
.prism-code-editor::-webkit-scrollbar,
.prism-code-editor ::-webkit-scrollbar {
  width: 4px !important;
  height: 4px !important;
}
.prism-code-editor::-webkit-scrollbar-track,
.prism-code-editor ::-webkit-scrollbar-track,
.prism-code-editor::-webkit-scrollbar-corner,
.prism-code-editor ::-webkit-scrollbar-corner {
  background: transparent !important;
}
.prism-code-editor::-webkit-scrollbar-thumb,
.prism-code-editor ::-webkit-scrollbar-thumb {
  width: 4px !important;
  height: 4px !important;
  background-color: color-mix(in oklab, var(--foreground) 24%, transparent) !important;
  border-radius: 9999px !important;
}
.prism-code-editor::-webkit-scrollbar-thumb:hover,
.prism-code-editor ::-webkit-scrollbar-thumb:hover,
.prism-code-editor::-webkit-scrollbar-thumb:active,
.prism-code-editor ::-webkit-scrollbar-thumb:active {
  background-color: color-mix(in oklab, var(--foreground) 42%, transparent) !important;
}
`;

function enhanceEditorShadow(host: HTMLElement): void {
  const shadow = host.shadowRoot;
  if (!shadow) return;

  const container = shadow.querySelector<HTMLElement>(".prism-code-editor");
  if (container) {
    container.style.height = "100%";
    container.style.width = "100%";
  }

  if (!shadow.querySelector("style[data-playground-scrollbars]")) {
    const style = document.createElement("style");
    style.setAttribute("data-playground-scrollbars", "");
    style.textContent = EDITOR_SCROLLBAR_STYLES;
    shadow.appendChild(style);
  }
}

export interface EditorHandle {
  setValue: (value: string) => void;
}

interface EditorProps {
  initialValue: string;
  onChange: (value: string) => void;
  className?: string;
}

export const Editor = forwardRef<EditorHandle, EditorProps>(function Editor(
  { initialValue, onChange, className },
  forwardedRef
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<PrismEditor<{ theme: EditorTheme }> | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const isDark = useIsDarkTheme();
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  useImperativeHandle(
    forwardedRef,
    () => ({
      setValue: (value: string) => {
        editorRef.current?.setOptions({ value });
      },
    }),
    []
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const options: SetupOptions = {
      value: initialValue,
      language: "html",
      theme: isDarkRef.current ? "github-dark" : "github-light",
      onUpdate: (value: string) => onChangeRef.current(value),
    };

    const editor = basicEditor(host, options, () => enhanceEditorShadow(host));
    enhanceEditorShadow(host);
    editorRef.current = editor;
    return () => {
      editor.remove();
      editorRef.current = null;
    };
  }, []);

  useEffect(() => {
    editorRef.current?.setOptions({ theme: isDark ? "github-dark" : "github-light" });
  }, [isDark]);

  return (
    <div
      ref={hostRef}
      className={cn("editor-host h-full w-full min-h-0 overflow-hidden bg-background", className)}
    />
  );
});
