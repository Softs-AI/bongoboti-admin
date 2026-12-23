import { ReactNode } from "react";

/** The part of a dialog or drawer that scrolls. */
export const OverlayBody = ({
  flush,
  canvas,
  children,
}: {
  flush: boolean;
  canvas: boolean;
  children: ReactNode;
}) => (
  <div
    className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${
      flush ? "" : "p-5"
    } ${canvas ? "flex flex-col gap-5 bg-canvas max-sm:p-4 *:shrink-0" : ""}`}
  >
    {children}
  </div>
);
