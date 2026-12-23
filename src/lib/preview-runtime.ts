export function getChiiBaseUrl(): string {
  return new URL("chii/", document.baseURI).href.replace(/\/+$/, "");
}

/**
 * Injects chii's target script into the live preview document. The DevTools iframe stays
 * mounted in the shell and is handed to target.js through window.ChiiDevtoolsIframe.
 */
export function injectChii(preview: HTMLIFrameElement, devtools: HTMLIFrameElement): boolean {
  const previewWindow = preview.contentWindow as
    | (Window & { ChiiDevtoolsIframe?: HTMLIFrameElement })
    | null;
  const previewDocument = preview.contentDocument;
  if (!previewWindow || !previewDocument || previewDocument.readyState === "loading") return false;
  if (!previewDocument.querySelector('script[type="importmap"]')) return false;
  if (previewDocument.getElementById("__chii_target__")) return false;

  // target.js switches to its legacy hot-reload path when the iframe src already contains
  // the embedded hash, so reset the iframe before every new session.
  if (devtools.src && !devtools.src.startsWith("about:blank")) {
    devtools.src = "about:blank";
  }

  previewWindow.ChiiDevtoolsIframe = devtools;

  const base = getChiiBaseUrl();
  const script = previewDocument.createElement("script");
  script.id = "__chii_target__";
  script.src = `${base}/target.js`;
  script.setAttribute("embedded", "true");
  script.setAttribute("cdn", base);
  previewDocument.head.appendChild(script);
  return true;
}

export function relayChiiMessage(
  event: MessageEvent,
  devtools: HTMLIFrameElement | null,
  preview: HTMLIFrameElement | null
): void {
  if (!devtools || !preview) return;
  if (event.source === devtools.contentWindow) {
    preview.contentWindow?.postMessage(event.data, "*");
  }
}

export function injectEruda(preview: HTMLIFrameElement): boolean {
  const previewWindow = preview.contentWindow as
    | (Window & { eruda?: { show: () => void } })
    | null;
  const previewDocument = preview.contentDocument;
  if (!previewWindow || !previewDocument) return false;

  if (previewWindow.eruda) {
    previewWindow.eruda.show();
    return true;
  }
  if (previewDocument.getElementById("__eruda_loader__")) return false;

  const script = previewDocument.createElement("script");
  script.id = "__eruda_loader__";
  script.type = "module";
  script.textContent = `import eruda from "https://esm.sh/eruda";\nwindow.__playgroundEruda = eruda;\neruda.init();\neruda.show();`;
  previewDocument.body.appendChild(script);
  return true;
}
