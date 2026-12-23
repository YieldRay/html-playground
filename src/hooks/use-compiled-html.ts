import { useEffect, useRef, useState } from "react";

import { compileHTMLAsync } from "@/lib/compiler-client";
import type { CompileMode, CompileResult } from "@/lib/compiler/types";

export interface CompiledState {
  result: CompileResult | null;
  loading: boolean;
  error: string | null;
}

export function useCompiledHTML(html: string, mode: CompileMode = "preview"): CompiledState {
  const [state, setState] = useState<CompiledState>({ result: null, loading: true, error: null });
  const requestRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestRef.current;
    setState((previous) => ({ ...previous, loading: true, error: null }));

    const timer = window.setTimeout(() => {
      compileHTMLAsync(html, mode)
        .then((result) => {
          if (requestRef.current !== requestId) return;
          setState({ result, loading: false, error: null });
        })
        .catch((error: unknown) => {
          if (requestRef.current !== requestId) return;
          setState({
            result: null,
            loading: false,
            error: error instanceof Error ? error.message : String(error),
          });
        });
    }, 90);

    return () => window.clearTimeout(timer);
  }, [html, mode]);

  return state;
}
