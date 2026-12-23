import { useEffect, useState } from "react";
import {
  CheckIcon,
  CopyIcon,
  DicesIcon,
  ExternalLinkIcon,
  GlobeIcon,
  KeyRoundIcon,
  LoaderCircleIcon,
  LockKeyholeIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { copyToClipboard } from "@/lib/clipboard";
import { compileHTMLAsync } from "@/lib/compiler-client";
import { deriveKeyPair, publishHtmlPage, type PublishHtmlResult } from "@/lib/foundas";
import {
  clearFoundAsPassword,
  clearFoundAsSeed,
  loadFoundAsPassword,
  loadFoundAsSeed,
  loadLastFoundAsSlug,
  saveFoundAsPassword,
  saveFoundAsSeed,
  saveLastFoundAsSlug,
} from "@/lib/foundas-storage";

type KeyMode = "auto" | "password";

function randomSlug(): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let suffix = "";
  for (const byte of bytes) suffix += alphabet[byte % alphabet.length];
  return `page-${suffix}`;
}

function normalizeSlug(value: string): string {
  return value.trim().replace(/^\/+|\/+$/g, "");
}

interface PublishUrlRowProps {
  label: string;
  url: string;
  onCopy: () => Promise<void>;
  copied: boolean;
}

function PublishUrlRow({ label, url, onCopy, copied }: PublishUrlRowProps) {
  return (
    <div className="space-y-1.5">
      <span className="text-xs font-medium">{label}</span>
      <div className="flex items-center gap-1.5">
        <Input
          readOnly
          value={url}
          className="bg-background font-mono text-xs dark:bg-background"
          onFocus={(event) => event.currentTarget.select()}
        />
        <Button variant="outline" size="icon-sm" onClick={onCopy} aria-label={`Copy ${label}`}>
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

interface PublishDialogProps {
  code: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PublishDialog({ code, open, onOpenChange }: PublishDialogProps) {
  const [slug, setSlug] = useState("");
  const [keyMode, setKeyMode] = useState<KeyMode>("auto");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublishHtmlResult | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      setResult(null);
      setError(null);
      setCopied(false);
      return;
    }
    setError(null);
    setSlug((current) => current.trim() || loadLastFoundAsSlug() || randomSlug());
  }, [open]);

  const address = normalizeSlug(slug);
  const hasStoredKey = address ? Boolean(loadFoundAsSeed(address)) : false;

  useEffect(() => {
    if (!open || !address) return;
    const savedPassword = loadFoundAsPassword(address);
    if (savedPassword !== null) {
      setPassword(savedPassword);
      setKeyMode("password");
    } else {
      setPassword("");
    }
  }, [open, address]);

  const resetOutcome = () => {
    setResult(null);
    setError(null);
    setCopied(false);
  };

  const handleModeChange = (value: string) => {
    if (value !== "auto" && value !== "password") return;
    setKeyMode(value);
    resetOutcome();
    if (value === "auto") {
      setPassword("");
    } else {
      setPassword(address ? (loadFoundAsPassword(address) ?? "") : "");
    }
  };

  const handleCopy = async (value: string) => {
    const ok = await copyToClipboard(value);
    if (!ok) {
      toast.error("Could not copy the link");
      return;
    }
    setCopied(true);
    toast.success("Live link copied");
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handlePublish = async () => {
    if (!address || busy) return;
    setBusy(true);
    setError(null);
    try {
      const compiled = await compileHTMLAsync(code, "export");
      let published: PublishHtmlResult;
      if (keyMode === "password") {
        const keyPair = await deriveKeyPair(address, password);
        published = await publishHtmlPage({ slug: address, html: compiled.html, keyPair });
        clearFoundAsSeed(address);
        saveFoundAsPassword(address, password);
      } else {
        const seed = loadFoundAsSeed(address) ?? crypto.getRandomValues(new Uint8Array(32));
        published = await publishHtmlPage({ slug: address, html: compiled.html, seed });
        saveFoundAsSeed(address, seed);
        clearFoundAsPassword(address);
      }
      saveLastFoundAsSlug(address);
      setResult(published);
      toast.success(`Published to ${published.pageUrl.replace(/^https?:\/\//, "")}`);
    } catch (publishError) {
      let message = publishError instanceof Error ? publishError.message : String(publishError);
      if (keyMode === "password" && /HTTP 4\d\d/.test(message)) {
        message += ". Check the password for this address.";
      }
      setError(message);
    } finally {
      setBusy(false);
    }
  };

  const canUpdate = keyMode === "auto" ? hasStoredKey : result?.slug === address;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GlobeIcon className="size-4" /> Publish to found.as
          </DialogTitle>
          <DialogDescription>Publish a production build to a public found.as address.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="foundas-slug" className="text-sm font-medium">
              Address
            </label>
            <InputGroup className="h-9">
              <InputGroupInput
                id="foundas-slug"
                value={slug}
                onChange={(event) => {
                  setSlug(event.target.value);
                  resetOutcome();
                }}
                placeholder="your-page"
                autoComplete="off"
                spellCheck={false}
                disabled={busy}
              />
              <InputGroupAddon align="inline-start" className="pl-3">
                <LockKeyholeIcon
                  className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <InputGroupText className="whitespace-nowrap">
                  <span>
                    <span className="text-muted-foreground">https://</span>
                    <span className="font-medium text-foreground">found.as/</span>
                  </span>
                </InputGroupText>
              </InputGroupAddon>
              <InputGroupAddon align="inline-end" className="pr-2">
                <InputGroupButton
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => {
                    setSlug(randomSlug());
                    resetOutcome();
                  }}
                  aria-label="Roll a new address"
                  title="Roll a new address"
                >
                  <DicesIcon className="size-4" />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium">Key</span>
            <ToggleGroup
              type="single"
              value={keyMode}
              onValueChange={handleModeChange}
              variant="outline"
              size="sm"
              spacing={0}
              className="w-full"
              aria-label="Key source"
            >
              <ToggleGroupItem value="auto" className="flex-1">
                Auto key
              </ToggleGroupItem>
              <ToggleGroupItem value="password" className="flex-1">
                Password
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          {keyMode === "auto" ? (
            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <KeyRoundIcon className="mt-0.5 size-3.5 shrink-0" />
              <span>
                {hasStoredKey
                  ? "Saved in this browser — publishing updates the existing page."
                  : "Generated and saved in this browser for future updates."}
              </span>
            </p>
          ) : (
            <div className="space-y-1.5">
              <label htmlFor="foundas-password" className="text-sm font-medium">
                Password
              </label>
              <Input
                id="foundas-password"
                type="password"
                value={password}
                onChange={(event) => {
                  const nextPassword = event.target.value;
                  setPassword(nextPassword);
                  resetOutcome();
                  if (address) saveFoundAsPassword(address, nextPassword);
                }}
                placeholder="Leave blank for no password"
                autoComplete="off"
                disabled={busy}
              />
              <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <KeyRoundIcon className="mt-0.5 size-3.5 shrink-0" />
                <span>
                  {password.length > 0
                    ? "Derived locally from address + password (PBKDF2). The same pair updates the page from any device."
                    : "Empty password: anyone with the address can update the page."}
                </span>
              </p>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
            >
              <TriangleAlertIcon className="mt-0.5 size-4 shrink-0" />
              <span className="break-words">{error}</span>
            </div>
          )}

          {result && (
            <div className="rounded-xl border bg-muted/30 p-3.5">
              <PublishUrlRow
                label="Live URL"
                url={result.pageUrl}
                copied={copied}
                onCopy={() => handleCopy(result.pageUrl)}
              />
            </div>
          )}

          <Button className="w-full" onClick={handlePublish} disabled={busy || !address}>
            {busy ? (
              <LoaderCircleIcon className="size-4 animate-spin" />
            ) : (
              <GlobeIcon className="size-4" />
            )}
            {busy ? "Publishing…" : canUpdate ? "Update page" : "Publish page"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
