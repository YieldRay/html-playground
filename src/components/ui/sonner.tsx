"use client"

import {
  CircleCheckIcon,
  CircleXIcon,
  InfoIcon,
  LoaderCircleIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { useTheme } from "@/components/theme-provider"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme: theme } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "20px",
        } as React.CSSProperties
      }
      icons={{
        success: <CircleCheckIcon className="size-4 text-emerald-600 dark:text-emerald-400" />,
        info: <InfoIcon className="size-4 text-sky-600 dark:text-sky-400" />,
        warning: <TriangleAlertIcon className="size-4 text-amber-600 dark:text-amber-400" />,
        error: <CircleXIcon className="size-4 text-destructive" />,
        loading: <LoaderCircleIcon className="size-4 animate-spin text-muted-foreground" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "cn-toast !rounded-[20px] !border !border-border/60 !bg-popover !px-5 !py-4 !font-sans !text-[15px] !font-medium !text-popover-foreground !shadow-[0_18px_50px_-18px_rgb(0_0_0/0.28)] !gap-2.5",
          title: "!font-medium !leading-snug",
          description: "!mt-1 !text-xs !font-normal !leading-relaxed !text-muted-foreground",
          icon: "!m-0 !size-4 shrink-0",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
