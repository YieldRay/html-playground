import React from "react";
import { CircleHelpIcon, Wand2Icon, PanelTopOpenIcon, BugPlayIcon, Share2Icon } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";

interface HelpDialogProps {
  children: React.ReactNode;
}

export function HelpDialog({ children }: HelpDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CircleHelpIcon className="h-4 w-4" />
            Help & Tips
          </DialogTitle>
          <DialogDescription>Quick reference for the playground controls.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm text-muted-foreground">
          <div className="space-y-2">
            <p className="text-foreground font-medium">Basics</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Pick a template from the Template picker near the title to start faster.</li>
              <li>Edits auto-refresh in the preview; use Run to reopen the preview on mobile.</li>
              <li>Download the current HTML or open it in a new tab anytime.</li>
            </ul>
          </div>

          <Separator />

          <div className="space-y-2">
            <p className="text-foreground font-medium">Scripts & Imports</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Inline scripts can be TypeScript/JSX; they are transpiled before running.</li>
              <li>Bare imports are rewritten to load from the CDN.</li>
            </ul>
          </div>

          <Separator />

          <div className="space-y-2">
            <p className="text-foreground font-medium">Tools</p>
            <ul className="list-disc pl-4 space-y-1">
              <li className="flex items-center gap-2">
                <Wand2Icon className="h-4 w-4 text-muted-foreground" />
                <span>Format code with Alt+Shift+F or the wand icon.</span>
              </li>
              <li className="flex items-center gap-2">
                <PanelTopOpenIcon className="h-4 w-4 text-muted-foreground" />
                <span>Toggle the console to view logs or run quick JS snippets.</span>
              </li>
              <li className="flex items-center gap-2">
                <BugPlayIcon className="h-4 w-4 text-muted-foreground" />
                <span>Enable Eruda for an in-preview mobile-style dev console.</span>
              </li>
              <li className="flex items-center gap-2">
                <Share2Icon className="h-4 w-4 text-muted-foreground" />
                <span>Share links to the editor or preview-only view.</span>
              </li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default HelpDialog;
