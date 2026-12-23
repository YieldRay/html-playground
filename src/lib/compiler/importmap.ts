import { DEFAULT_REACT_VERSION, ESM_CDN } from "./constants";
import type { CompileDiagnostic, CompileMode, ImportMap } from "./types";

export interface ParsedSpecifier {
  specifier: string;
  packageName: string;
  version: string | null;
  subpath: string;
  query: string;
  hash: string;
}

const PROTOCOL_RE = /^[a-zA-Z][a-zA-Z\d+.-]*:/;

/** Parse a bare module specifier into package, version, subpath, query and hash. */
export function parseBareSpecifier(specifier: string): ParsedSpecifier | null {
  if (!specifier) return null;
  if (specifier.startsWith(".") || specifier.startsWith("/") || specifier.startsWith("#")) return null;
  if (PROTOCOL_RE.test(specifier)) return null;

  const hashIndex = specifier.indexOf("#");
  const hash = hashIndex >= 0 ? specifier.slice(hashIndex) : "";
  const withoutHash = hashIndex >= 0 ? specifier.slice(0, hashIndex) : specifier;
  const queryIndex = withoutHash.indexOf("?");
  const query = queryIndex >= 0 ? withoutHash.slice(queryIndex + 1) : "";
  const path = queryIndex >= 0 ? withoutHash.slice(0, queryIndex) : withoutHash;

  const match = path.match(/^(@[^/]+\/[^@/]+|[^@/]+)(?:@([^/]+))?(\/.*)?$/);
  if (!match) return null;

  return {
    specifier,
    packageName: match[1],
    version: match[2] ?? null,
    subpath: match[3] ?? "",
    query,
    hash,
  };
}

function isReactPackage(parsed: ParsedSpecifier): boolean {
  return parsed.packageName === "react" || parsed.packageName === "react-dom";
}

function mergeExternal(params: URLSearchParams, extra: string): void {
  const current = params.get("external");
  if (!current) {
    params.set("external", extra);
    return;
  }
  const values = current
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  for (const value of extra.split(",")) {
    if (!values.includes(value)) values.push(value);
  }
  params.set("external", values.join(","));
}

function buildEsmUrl(
  packagePath: string,
  options: { dev: boolean; external?: string; query?: string; hash?: string }
): string {
  const url = new URL(`${ESM_CDN}/${packagePath}`);
  const params = new URLSearchParams(options.query ?? "");
  if (options.dev) params.set("dev", "");
  if (options.external) mergeExternal(params, options.external);
  url.search = params.toString();
  url.hash = options.hash ?? "";
  return url.href;
}

export interface BuildImportMapOptions {
  mode: CompileMode;
  existing?: ImportMap | null;
}

export interface BuildImportMapResult {
  importMap: ImportMap;
  diagnostics: CompileDiagnostic[];
}

export function buildImportMap(
  specifiers: Iterable<string>,
  options: BuildImportMapOptions
): BuildImportMapResult {
  const diagnostics: CompileDiagnostic[] = [];
  const dev = options.mode === "preview";

  const parsedSpecifiers: ParsedSpecifier[] = [];
  for (const specifier of new Set(specifiers)) {
    const parsed = parseBareSpecifier(specifier);
    if (parsed) parsedSpecifiers.push(parsed);
  }

  const requestedReactVersions = [
    ...new Set(
      parsedSpecifiers
        .filter((parsed) => isReactPackage(parsed) && parsed.version)
        .map((parsed) => parsed.version as string)
    ),
  ];

  let reactVersion = DEFAULT_REACT_VERSION;
  if (requestedReactVersions.length > 0) {
    const reactOwnVersion = parsedSpecifiers.find(
      (parsed) => parsed.packageName === "react" && parsed.version
    )?.version;
    reactVersion = reactOwnVersion ?? requestedReactVersions[0];
    const majors = new Set(requestedReactVersions.map((version) => version.split(".")[0]));
    if (requestedReactVersions.length > 1 || majors.size > 1) {
      diagnostics.push({
        severity: "warning",
        message: `Multiple React versions requested (${requestedReactVersions.join(
          ", "
        )}); shared React modules use ${reactVersion}.`,
      });
    }
  }

  const imports: Record<string, string> = { ...(options.existing?.imports ?? {}) };

  const setGenerated = (key: string, value: string) => {
    if (key in imports && imports[key] !== value) {
      diagnostics.push({
        severity: "warning",
        message: `Import map entry "${key}" was replaced by the generated mapping.`,
      });
    }
    imports[key] = value;
  };

  setGenerated("react", buildEsmUrl(`react@${reactVersion}`, { dev }));
  setGenerated(
    "react-dom",
    buildEsmUrl(`react-dom@${reactVersion}`, { dev, external: "react" })
  );
  setGenerated(
    "react-dom/client",
    buildEsmUrl(`react-dom@${reactVersion}/client`, { dev, external: "react" })
  );
  setGenerated(
    "react/jsx-runtime",
    buildEsmUrl(`react@${reactVersion}/jsx-runtime`, { dev, external: "react" })
  );
  setGenerated(
    "react/jsx-dev-runtime",
    buildEsmUrl(`react@${reactVersion}/jsx-dev-runtime`, { dev, external: "react" })
  );

  for (const parsed of parsedSpecifiers) {
    if (isReactPackage(parsed)) {
      const version = parsed.version ?? reactVersion;
      const packagePath = `${parsed.packageName}@${version}${parsed.subpath}`;
      const isReactCore = parsed.packageName === "react" && parsed.subpath === "";
      const url = buildEsmUrl(packagePath, {
        dev,
        external: isReactCore ? undefined : "react",
        query: parsed.query,
        hash: parsed.hash,
      });
      if (parsed.version || parsed.query || parsed.hash) {
        setGenerated(parsed.specifier, url);
      }
      continue;
    }

    const packagePath = `${parsed.packageName}${parsed.version ? `@${parsed.version}` : ""}${parsed.subpath}`;
    const url = buildEsmUrl(packagePath, {
      dev,
      external: "react,react-dom",
      query: parsed.query,
      hash: parsed.hash,
    });
    setGenerated(parsed.specifier, url);
  }

  const importMap: ImportMap = { imports };
  if (options.existing?.scopes && Object.keys(options.existing.scopes).length > 0) {
    importMap.scopes = { ...options.existing.scopes };
  }

  return { importMap, diagnostics };
}
