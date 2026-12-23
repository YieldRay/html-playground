import { ChevronDownIcon, LayoutTemplateIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TEMPLATES } from "@/lib/templates";
import { cn } from "@/lib/utils";

interface TemplatePickerProps {
  compact: boolean;
  onSelect: (code: string, name: string) => void;
}

export function TemplatePicker({ compact, onSelect }: TemplatePickerProps) {
  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size={compact ? "icon-sm" : "sm"}
              aria-label="Choose a template"
            >
              <LayoutTemplateIcon className="size-4" />
              {!compact && (
                <>
                  <span>Templates</span>
                  <ChevronDownIcon className="size-3 opacity-60" />
                </>
              )}
            </Button>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent>Start from a template</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel>Templates</DropdownMenuLabel>
        {TEMPLATES.map((template) => (
          <DropdownMenuItem
            key={template.id}
            onSelect={() => onSelect(template.code, template.name)}
            className={cn("flex-col items-start gap-0.5 py-2")}
          >
            <span className="text-sm font-medium">{template.name}</span>
            <span className="text-xs text-muted-foreground">{template.description}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
