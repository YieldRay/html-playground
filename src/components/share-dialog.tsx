import { useEffect, useState, type ReactNode } from "react";
import { CheckIcon, CopyIcon, ExternalLinkIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { copyToClipboard } from "@/lib/clipboard";
import { encodeCode, getBaseUrl } from "@/lib/url-state";

interface ShareLinkRowProps {
  label: string;
  description: string;
  url: string;
}

function ShareLinkRow({ label, description, url }: ShareLinkRowProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopied(true);
      toast.success("Link copied");
      window.setTimeout(() => setCopied(false), 1500);
    } else {
      toast.error("Could not copy the link");
    }
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium">{label}</span>
        <span className="text-xs text-muted-foreground">{description}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Input
          readOnly
          value={url}
          className="font-mono text-xs"
          onFocus={(event) => event.currentTarget.select()}
        />
        <Button variant="outline" size="icon-sm" onClick={handleCopy} aria-label={`Copy ${label}`}>
          {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
        </Button>
        <Button variant="outline" size="icon-sm" asChild aria-label={`Open ${label}`}>
          <a href={url} target="_blank" rel="noreferrer">
            <ExternalLinkIcon className="size-4" />
          </a>
        </Button>
      </div>
    </div>
  );
}

interface ShareDialogProps {
  code: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger?: ReactNode;
}

export function ShareDialog({ code, open, onOpenChange, trigger }: ShareDialogProps) {
  const [links, setLinks] = useState<{ editor: string; preview: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const encoded = encodeCode(code);
    const base = getBaseUrl();
    setLinks({ editor: `${base}#${encoded}`, preview: `${base}#~${encoded}` });
  }, [open, code]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>
            Your code is compressed into the URL fragment. Shared files can also be downloaded as
            standalone HTML.
          </DialogDescription>
        </DialogHeader>
        {links ? (
          <div className="space-y-4">
            <ShareLinkRow
              label="Editor link"
              description="Opens the playground with this code"
              url={links.editor}
            />
            <ShareLinkRow
              label="Preview link"
              description="Full-page live preview"
              url={links.preview}
            />
          </div>
        ) : (
          <div className="h-24 animate-pulse rounded-lg bg-muted" />
        )}
      </DialogContent>
    </Dialog>
  );
}
