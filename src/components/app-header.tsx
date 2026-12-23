import { useState, type ComponentProps, type ReactNode } from "react";
import {
  BugIcon,
  CircleHelpIcon,
  Code2Icon,
  DownloadIcon,
  EllipsisIcon,
  ExternalLinkIcon,
  GlobeIcon,
  PlayIcon,
  Share2Icon,
  SmartphoneIcon,
} from "lucide-react";

import { HelpDialog } from "@/components/help-dialog";
import { ModeToggle } from "@/components/mode-toggle";
import { PublishDialog } from "@/components/publish-dialog";
import { ShareDialog } from "@/components/share-dialog";
import { TemplatePicker } from "@/components/template-picker";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { encodeCode, getBaseUrl } from "@/lib/url-state";

interface HeaderIconButtonProps extends ComponentProps<typeof Button> {
  label: string;
  children: ReactNode;
}

function HeaderIconButton({ label, children, ...props }: HeaderIconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label} {...props}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

interface AppHeaderProps {
  code: string;
  compact: boolean;
  debugOpen: boolean;
  onSelectTemplate: (code: string, name: string) => void;
  onRun: () => void;
  onToggleDebug: () => void;
  onEruda: () => void;
  onExport: () => void;
}

export function AppHeader({
  code,
  compact,
  debugOpen,
  onSelectTemplate,
  onRun,
  onToggleDebug,
  onEruda,
  onExport,
}: AppHeaderProps) {
  const [shareOpen, setShareOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const openPreviewInNewTab = () => {
    const encoded = encodeCode(code);
    window.open(`${getBaseUrl()}#~${encoded}`, "_blank", "noopener,noreferrer");
  };

  return (
    <header className="flex h-9 shrink-0 items-center justify-between gap-2 border-b bg-background px-2 sm:px-3">
      <div className="flex min-w-0 items-center gap-1">
        <div className="flex items-center gap-2 pr-1">
          <div className="grid size-6 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
            <Code2Icon className="size-3.5" />
          </div>
          <h1 className="truncate text-sm font-semibold tracking-tight">HTML Playground</h1>
        </div>
        <Separator orientation="vertical" className="mx-1 !h-4 !self-center" />
        <TemplatePicker compact={compact} onSelect={onSelectTemplate} />
      </div>

      <div className="flex items-center gap-0.5">
        {compact ? (
          <>
            <Button
              variant="default"
              size="icon-sm"
              onClick={onRun}
              aria-label="Run preview"
              title="Run preview"
            >
              <PlayIcon className="size-3.5" />
            </Button>
            <Button
              variant={debugOpen ? "secondary" : "ghost"}
              size="icon-sm"
              onClick={onToggleDebug}
              aria-label="Toggle debugger"
              title="Toggle debugger"
              aria-pressed={debugOpen}
            >
              <BugIcon className="size-4" />
            </Button>
            <ModeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-sm" aria-label="More actions">
                  <EllipsisIcon className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onSelect={onEruda}>
                  <SmartphoneIcon className="size-4" /> Eruda console
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setShareOpen(true)}>
                  <Share2Icon className="size-4" /> Share…
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setPublishOpen(true)}>
                  <GlobeIcon className="size-4" /> Publish to found.as…
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={onExport}>
                  <DownloadIcon className="size-4" /> Download HTML
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={openPreviewInNewTab}>
                  <ExternalLinkIcon className="size-4" /> Open preview
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setHelpOpen(true)}>
                  <CircleHelpIcon className="size-4" /> Help & tips
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <>
            <HeaderIconButton label="Eruda mobile console" onClick={onEruda}>
              <SmartphoneIcon className="size-4" />
            </HeaderIconButton>
            <HeaderIconButton
              label={debugOpen ? "Close debugger" : "Open debugger"}
              variant={debugOpen ? "secondary" : "ghost"}
              onClick={onToggleDebug}
              aria-pressed={debugOpen}
            >
              <BugIcon className="size-4" />
            </HeaderIconButton>
            <Button size="sm" className="ml-0.5" onClick={onRun}>
              <PlayIcon className="size-3.5" />
              Run
            </Button>
            <Separator orientation="vertical" className="mx-1.5 !h-4 !self-center" />
            <HeaderIconButton label="Share" onClick={() => setShareOpen(true)}>
              <Share2Icon className="size-4" />
            </HeaderIconButton>
            <HeaderIconButton label="Publish to found.as" onClick={() => setPublishOpen(true)}>
              <GlobeIcon className="size-4" />
            </HeaderIconButton>
            <HeaderIconButton label="Download HTML" onClick={onExport}>
              <DownloadIcon className="size-4" />
            </HeaderIconButton>
            <HeaderIconButton label="Open preview in new tab" onClick={openPreviewInNewTab}>
              <ExternalLinkIcon className="size-4" />
            </HeaderIconButton>
            <HeaderIconButton label="Help & tips" onClick={() => setHelpOpen(true)}>
              <CircleHelpIcon className="size-4" />
            </HeaderIconButton>
            <ModeToggle />
          </>
        )}
      </div>

      <ShareDialog code={code} open={shareOpen} onOpenChange={setShareOpen} />
      <PublishDialog code={code} open={publishOpen} onOpenChange={setPublishOpen} />
      <HelpDialog open={helpOpen} onOpenChange={setHelpOpen} />
    </header>
  );
}
