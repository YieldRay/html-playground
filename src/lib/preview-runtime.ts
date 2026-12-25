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

type ErudaApi = {
  show: () => void;
  hide: () => void;
};

type ErudaPreviewWindow = Window & {
  __playgroundEruda?: ErudaApi;
  eruda?: ErudaApi;
};

function isErudaVisible(previewWindow: Window, previewDocument: Document): boolean {
  const devtools = previewDocument
    .getElementById("eruda")
    ?.shadowRoot?.querySelector<HTMLElement>(".eruda-dev-tools");
  if (!devtools) return false;
  const style = previewWindow.getComputedStyle(devtools);
  return style.display !== "none" && style.opacity !== "0";
}

export function toggleEruda(preview: HTMLIFrameElement): boolean {
  const previewWindow = preview.contentWindow as ErudaPreviewWindow | null;
  const previewDocument = preview.contentDocument;
  if (!previewWindow || !previewDocument) return false;

  // eruda mounts an element with id="eruda", so window.eruda resolves to that div.
  // Prefer our own handle and only fall back to a real global eruda API object.
  const candidate = previewWindow.__playgroundEruda ?? previewWindow.eruda;
  const eruda =
    candidate &&
    typeof candidate.show === "function" &&
    typeof candidate.hide === "function"
      ? candidate
      : undefined;
  if (eruda) {
    if (isErudaVisible(previewWindow, previewDocument)) {
      eruda.hide();
    } else {
      eruda.show();
    }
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
