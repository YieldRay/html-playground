import { describe, expect, it } from "vitest";

import { compileHTML } from "./compile";

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, "text/html");
}

const MODULE_HTML = `<!DOCTYPE html>
<html>
<head><title>Test</title></head>
<body>
  <div id="root"></div>
  <script type="module">
    import { useState } from "react";
    import { createRoot } from "react-dom/client";
    import { Smile } from "lucide-react";
    const App = () => <Smile />;
    createRoot(document.getElementById("root")!).render(<App />);
  </script>
</body>
</html>`;

describe("compileHTML", () => {
  it("transpiles only module scripts and injects an import map first in head", () => {
    const classic = `const x = "<T>value";`;
    const html = MODULE_HTML.replace("<body>", `<body><script>${classic}</script>`);

    const result = compileHTML(html, "preview");
    const doc = parse(result.html);
    const headFirst = doc.head.firstElementChild;
    expect(headFirst?.tagName).toBe("SCRIPT");
    expect(headFirst?.getAttribute("type")).toBe("importmap");

    const importMap = JSON.parse(headFirst?.textContent ?? "{}");
    expect(Object.keys(importMap)).toEqual(["imports"]);
    expect(importMap.imports.react).toBe("https://esm.sh/react@19?dev=");
    expect(importMap.imports["lucide-react"]).toContain("external=react%2Creact-dom");

    const scripts = Array.from(doc.querySelectorAll("script"));
    const classicScript = scripts.find((script) => !script.getAttribute("type"));
    expect(classicScript?.textContent).toBe(classic);

    const moduleScript = scripts.find((script) => script.getAttribute("type") === "module");
    expect(moduleScript?.textContent).toContain('from "react/jsx-runtime"');
    expect(moduleScript?.textContent).toContain('from "lucide-react"');
    expect(moduleScript?.textContent).not.toContain(": HTMLDivElement");
    expect(result.moduleCount).toBe(1);
    expect(result.diagnostics).toEqual([]);
  });

  it("removes dev queries in export mode", () => {
    const result = compileHTML(MODULE_HTML, "export");
    expect(result.importMap.imports.react).toBe("https://esm.sh/react@19");
    expect(result.html).not.toContain("dev=");
  });

  it("reports syntax errors with script and position information", () => {
    const html = `<html><body><script type="module">const x: number = ;</script></body></html>`;
    const result = compileHTML(html, "preview");
    const error = result.diagnostics.find((diagnostic) => diagnostic.severity === "error");
    expect(error).toBeDefined();
    expect(error?.scriptIndex).toBe(1);
    expect(error?.line).toBeGreaterThanOrEqual(1);
  });

  it("skips type-only imports and scans literal dynamic imports in classic scripts", () => {
    const html = `<html><body>
      <script>import("canvas-confetti");</script>
      <script type="module">
        import type { Foo } from "type-only-pkg";
        import { x } from "real-pkg";
        console.log(x);
      </script>
    </body></html>`;
    const result = compileHTML(html, "preview");
    expect(result.importMap.imports["type-only-pkg"]).toBeUndefined();
    expect(result.importMap.imports["real-pkg"]).toContain("https://esm.sh/real-pkg?");
    expect(result.importMap.imports["canvas-confetti"]).toContain("https://esm.sh/canvas-confetti?");
  });

  it("merges a user import map into the generated map", () => {
    const html = `<html><head>
      <script type="importmap">{"imports":{"extra-lib":"https://example.com/extra-lib.js","react":"https://example.com/react.js"}}</script>
    </head><body><script type="module">import "react";</script></body></html>`;
    const result = compileHTML(html, "preview");
    expect(result.importMap.imports["extra-lib"]).toBe("https://example.com/extra-lib.js");
    expect(result.importMap.imports.react).toContain("https://esm.sh/react@19");
    expect(result.diagnostics.some((d) => d.message.includes('"react"'))).toBe(true);
    expect(parse(result.html).querySelectorAll('script[type="importmap"]').length).toBe(1);
  });
});
