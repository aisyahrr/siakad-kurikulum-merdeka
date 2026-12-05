import * as TogglePrimitive from "@radix-ui/react-toggle"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-[#475569] hover:text-[#2563eb] transition-all disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-[#e8ecf2] data-[state=on]:text-[#2563eb] data-[state=on]:shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff] [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 focus-visible:ring-2 focus-visible:ring-[#2563eb]/30 outline-none transition-[color,box-shadow] aria-invalid:ring-rose-500/20 aria-invalid:ring-2",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline:
          "bg-[#e8ecf2] shadow-[4px_4px_8px_#c8cfd8,-4px_-4px_8px_#ffffff] hover:bg-[#e8ecf2] hover:text-[#2563eb] active:shadow-[inset_3px_3px_6px_#c8cfd8,inset_-3px_-3px_6px_#ffffff]",
      },
      size: {
        default: "h-9 px-2 min-w-9",
        sm: "h-8 px-1.5 min-w-8",
        lg: "h-10 px-2.5 min-w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> &
  VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
