import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "flex h-11 w-full min-w-0 rounded-2xl border-0 bg-[#e8ecf2] px-4 py-2 text-sm text-[#0f172a] placeholder:text-[#94a3b8] shadow-[inset_4px_4px_8px_#c8cfd8,inset_-4px_-4px_8px_#ffffff] transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "focus:shadow-[inset_5px_5px_10px_#c8cfd8,inset_-5px_-5px_10px_#ffffff] focus:ring-2 focus:ring-[#2563eb]/30",
        "aria-invalid:ring-rose-500/20 aria-invalid:ring-2",
        className
      )}
      {...props}
    />
  )
}

export { Input }
