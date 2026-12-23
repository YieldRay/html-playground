import { describe, expect, it } from "vitest";

import { buildImportMap, parseBareSpecifier } from "./importmap";

function params(url: string): URLSearchParams {
  return new URL(url).searchParams;
}

describe("parseBareSpecifier", () => {
  it("parses packages, versions, subpaths, and queries", () => {
    expect(parseBareSpecifier("react")).toMatchObject({
      packageName: "react",
      version: null,
      subpath: "",
    });
    expect(parseBareSpecifier("react@18.3.1")).toMatchObject({
      packageName: "react",
      version: "18.3.1",
      subpath: "",
    });
    expect(parseBareSpecifier("react-dom@19/client")).toMatchObject({
      packageName: "react-dom",
      version: "19",
      subpath: "/client",
    });
    expect(parseBareSpecifier("@radix-ui/themes?deps=react@19")).toMatchObject({
      packageName: "@radix-ui/themes",
      version: null,
      subpath: "",
      query: "deps=react@19",
    });
    expect(parseBareSpecifier("@scope/pkg@1.2.3/sub/path")).toMatchObject({
      packageName: "@scope/pkg",
      version: "1.2.3",
      subpath: "/sub/path",
    });
  });

  it("ignores relative and URL specifiers", () => {
    expect(parseBareSpecifier("./local.js")).toBeNull();
    expect(parseBareSpecifier("/root.js")).toBeNull();
    expect(parseBareSpecifier("https://example.com/a.js")).toBeNull();
    expect(parseBareSpecifier("npm:react")).toBeNull();
  });
});

describe("buildImportMap", () => {
  it("emits pinned React core entries and dev queries in preview mode", () => {
    const { importMap } = buildImportMap(["react", "react-dom/client"], { mode: "preview" });

    expect(importMap.imports.react).toBe("https://esm.sh/react@19?dev=");
    expect(params(importMap.imports["react-dom"]).get("external")).toBe("react");
    expect(params(importMap.imports["react-dom"]).has("dev")).toBe(true);
    expect(importMap.imports["react-dom/client"]).toContain("https://esm.sh/react-dom@19/client?");
    expect(params(importMap.imports["react/jsx-runtime"]).get("external")).toBe("react");
  });

  it("omits dev queries in export mode", () => {
    const { importMap } = buildImportMap(["react", "lucide-react"], { mode: "export" });

    expect(importMap.imports.react).toBe("https://esm.sh/react@19");
    expect(params(importMap.imports["lucide-react"]).has("dev")).toBe(false);
    expect(params(importMap.imports["lucide-react"]).get("external")).toBe("react,react-dom");
  });

  it("externalizes React on third-party packages and preserves specifier queries", () => {
    const { importMap } = buildImportMap(
      ["@radix-ui/themes?deps=react@19", "canvas-confetti"],
      { mode: "preview" }
    );

    const radix = params(importMap.imports["@radix-ui/themes?deps=react@19"]);
    expect(radix.get("external")).toBe("react,react-dom");
    expect(radix.get("deps")).toBe("react@19");
    expect(radix.has("dev")).toBe(true);
    expect(params(importMap.imports["canvas-confetti"]).get("external")).toBe("react,react-dom");
  });

  it("derives the core React version from versioned specifiers and warns on conflicts", () => {
    const consistent = buildImportMap(["react@18.3.1", "react-dom@18.3.1/client"], {
      mode: "export",
    });
    expect(consistent.importMap.imports.react).toContain("react@18.3.1");
    expect(consistent.importMap.imports["react-dom"]).toContain("react-dom@18.3.1");
    expect(consistent.importMap.imports["react@18.3.1"]).toContain("react@18.3.1");
    expect(consistent.diagnostics).toEqual([]);

    const conflicting = buildImportMap(["react@18.3.1", "react-dom@19.0.0"], { mode: "export" });
    expect(conflicting.importMap.imports.react).toContain("react@18.3.1");
    expect(conflicting.diagnostics.some((d) => d.severity === "warning")).toBe(true);
  });

  it("keeps user entries and warns when generated mappings replace them", () => {
    const { importMap, diagnostics } = buildImportMap(["react"], {
      mode: "export",
      existing: {
        imports: {
          "my-lib": "https://example.com/my-lib.js",
          react: "https://example.com/react.js",
        },
      },
    });

    expect(importMap.imports["my-lib"]).toBe("https://example.com/my-lib.js");
    expect(importMap.imports.react).toContain("https://esm.sh/react@19");
    expect(diagnostics.some((d) => d.message.includes('"react"'))).toBe(true);
  });
});
