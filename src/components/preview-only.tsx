import { useEffect, useRef } from "react";

import { useCompiledHTML } from "@/hooks/use-compiled-html";

interface PreviewOnlyProps {
  code: string;
}

export function PreviewOnly({ code }: PreviewOnlyProps) {
  const compiled = useCompiledHTML(code, "preview");
  const frameRef = useRef<HTMLIFrameElement>(null);
  const appliedRef = useRef<string | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const html = compiled.result?.html;
    if (!frame || !html || appliedRef.current === html) return;
    appliedRef.current = html;
    frame.srcdoc = html;
  }, [compiled.result?.html]);

  return (
    <iframe
      ref={frameRef}
      title="Preview"
      className="block h-dvh w-full border-0 bg-white"
    />
  );
}
