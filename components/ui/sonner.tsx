"use client"

import { Toaster as Sonner, type ToasterProps } from "sonner"
import { ErrorIcon, InfoIcon, SpinnerIcon, SuccessIcon, WarningIcon } from "@/components/icons"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: (
          <SuccessIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-4" />
        ),
        warning: (
          <WarningIcon className="size-4" />
        ),
        error: (
          <ErrorIcon className="size-4" />
        ),
        loading: (
          <SpinnerIcon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          // PATRON: square corners and a gold rule, like a site notice.
          toast: "cn-toast !rounded-none !border-l-4 !border-l-gold",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
