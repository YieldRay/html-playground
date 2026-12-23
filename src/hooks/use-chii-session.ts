import { useCallback, useEffect, useRef, type RefObject } from "react";

import { injectChii, relayChiiMessage } from "@/lib/preview-runtime";

export function useChiiSession(
  previewRef: RefObject<HTMLIFrameElement | null>,
  devtoolsRef: RefObject<HTMLIFrameElement | null>,
  debugOpen: boolean
) {
  const debugOpenRef = useRef(debugOpen);
  debugOpenRef.current = debugOpen;

  const inject = useCallback(() => {
    const preview = previewRef.current;
    const devtools = devtoolsRef.current;
    if (!preview || !devtools) return false;
    return injectChii(preview, devtools);
  }, [previewRef, devtoolsRef]);

  useEffect(() => {
    if (debugOpen) inject();
  }, [debugOpen, inject]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      relayChiiMessage(event, devtoolsRef.current, previewRef.current);
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [previewRef, devtoolsRef]);

  return { inject, debugOpenRef };
}
