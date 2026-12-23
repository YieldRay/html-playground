import type { ReactNode } from "react";
import { BugIcon, Code2Icon, DownloadIcon, LightbulbIcon, SmartphoneIcon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
      {children}
    </kbd>
  );
}

interface HelpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: ReactNode;
}

export function HelpDialog({ open, onOpenChange, trigger }: HelpDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Help & tips</DialogTitle>
          <DialogDescription>How this playground compiles, previews and exports code.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm text-muted-foreground">
          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-medium text-foreground">
              <Code2Icon className="size-4 text-muted-foreground" /> Scripts & imports
            </h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                Inline <code className="font-mono text-xs">&lt;script type="module"&gt;</code> blocks transpile
                from TypeScript/TSX in the browser; classic and external scripts are untouched.
              </li>
              <li>
                Bare imports resolve through an import map pointing at{" "}
                <code className="font-mono text-xs">esm.sh</code>, with one shared React instance.
              </li>
              <li>
                Previews use esm.sh development builds (<code className="font-mono text-xs">?dev</code>); exported
                HTML uses production builds.
              </li>
              <li>
                Module scripts parse as TSX — use <code className="font-mono text-xs">value as Type</code>.
              </li>
            </ul>
          </section>

          <Separator />

          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-medium text-foreground">
              <BugIcon className="size-4 text-muted-foreground" /> Debugging
            </h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong className="font-medium text-foreground">Debug</strong> injects chii on demand and opens
                DevTools (Console, Elements, Network) at the bottom.
              </li>
              <li>Earlier console output is not captured; press Run after opening it.</li>
              <li>Embedded chii has no source maps or breakpoints for inline scripts.</li>
              <li className="flex items-start gap-2">
                <SmartphoneIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <span>
                  <strong className="font-medium text-foreground">Eruda</strong> loads a mobile console. Both
                  debuggers are disabled in exported HTML and preview-only links.
                </span>
              </li>
            </ul>
          </section>

          <Separator />

          <section className="space-y-2">
            <h3 className="flex items-center gap-2 font-medium text-foreground">
              <DownloadIcon className="size-4 text-muted-foreground" /> Export & shortcuts
            </h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong className="font-medium text-foreground">Download</strong> saves a standalone production
                HTML file with no debugger scripts.
              </li>
              <li>
                <strong className="font-medium text-foreground">Publish</strong> uploads the production build to{" "}
                <code className="font-mono text-xs">found.as</code> and returns a public link.
              </li>
              <li>
                Choose <strong className="font-medium text-foreground">Auto key</strong> (saved in this browser) or{" "}
                <strong className="font-medium text-foreground">Password</strong> (derived locally; blank lets
                anyone with the address update). Passwords are saved in this browser.
              </li>
              <li className="flex flex-wrap items-center gap-1.5">
                <Kbd>⌘</Kbd>
                <span>/</span>
                <Kbd>Ctrl</Kbd> + <Kbd>Enter</Kbd> runs the preview. Share links keep the code in the URL.
              </li>
            </ul>
          </section>

          <div className="flex gap-2 rounded-lg border bg-muted/40 p-3 text-xs">
            <LightbulbIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <p>
              Edits auto-run. React, Radix and Lucide load from esm.sh — add any bare import and the import map
              updates automatically.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
