import { useEffect, useState } from "react";
import { Code2Icon } from "lucide-react";

import { Playground } from "@/components/playground";
import { PreviewOnly } from "@/components/preview-only";
import { Button } from "@/components/ui/button";
import { DEFAULT_TEMPLATE } from "@/lib/templates";
import { decodeCode, getBaseUrl, parseHashRoute, type HashRoute } from "@/lib/url-state";

function InvalidPreview() {
  return (
    <div className="grid h-dvh place-items-center bg-background p-6 text-center">
      <div className="space-y-3">
        <div className="mx-auto grid size-10 place-items-center rounded-xl bg-muted">
          <Code2Icon className="size-5 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium">This preview link is invalid</p>
          <p className="text-xs text-muted-foreground">
            The encoded playground state could not be decoded.
          </p>
        </div>
        <Button asChild size="sm">
          <a href={getBaseUrl()}>Open playground</a>
        </Button>
      </div>
    </div>
  );
}

export default function App() {
  const [route, setRoute] = useState<HashRoute>(() => parseHashRoute(window.location.hash));

  useEffect(() => {
    const handleHashChange = () => setRoute(parseHashRoute(window.location.hash));
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  if (route.kind === "preview") {
    const code = decodeCode(route.encoded);
    if (code === null) return <InvalidPreview />;
    return <PreviewOnly code={code} />;
  }

  const decoded = route.encoded ? decodeCode(route.encoded) : null;
  const initialCode = decoded ?? DEFAULT_TEMPLATE.code;

  return <Playground key={route.encoded ?? "default"} initialCode={initialCode} />;
}
