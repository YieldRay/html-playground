import type { ComponentProps } from "react";

import { ResizableHandle } from "@/components/ui/resizable";

/**
 * Wraps shadcn's ResizableHandle so iframes cannot swallow pointer events while dragging.
 * react-resizable-panels captures the pointer on the first move; without disabling iframe
 * hit-testing, that first move lands inside a preview or DevTools iframe and never reaches
 * the parent document.
 */
export function PaneHandle({ onPointerDown, ...props }: ComponentProps<typeof ResizableHandle>) {
  const handlePointerDown: ComponentProps<typeof ResizableHandle>["onPointerDown"] = (event) => {
    document.body.classList.add("pane-resizing");

    const cleanup = () => {
      document.body.classList.remove("pane-resizing");
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      window.removeEventListener("blur", cleanup);
    };

    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
    window.addEventListener("blur", cleanup);

    onPointerDown?.(event);
  };

  return <ResizableHandle {...props} onPointerDown={handlePointerDown} />;
}
