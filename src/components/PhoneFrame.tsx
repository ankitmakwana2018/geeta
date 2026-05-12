import { ReactNode } from "react";

export function PhoneFrame({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative w-[320px] h-[680px] rounded-[44px] bg-foreground/90 p-2 shadow-2xl">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-foreground rounded-b-2xl z-20" />
        <div className="relative w-full h-full rounded-[36px] overflow-hidden bg-background">
          {children}
        </div>
      </div>
      {label && (
        <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-medium">
          {label}
        </span>
      )}
    </div>
  );
}
