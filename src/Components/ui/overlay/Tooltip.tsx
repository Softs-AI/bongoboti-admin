import {
  cloneElement,
  FocusEvent,
  MouseEvent,
  ReactElement,
  ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

type Side = "top" | "bottom" | "right" | "left";

interface TriggerProps {
  "aria-describedby"?: string;
  onMouseEnter?: (event: MouseEvent<HTMLElement>) => void;
  onMouseLeave?: (event: MouseEvent<HTMLElement>) => void;
  onFocus?: (event: FocusEvent<HTMLElement>) => void;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  onMouseDown?: (event: MouseEvent<HTMLElement>) => void;
}

const GAP = 8;
const EDGE = 8;

const placeBeside = (anchor: DOMRect, tip: DOMRect, side: Side) => {
  const centreX = anchor.left + anchor.width / 2 - tip.width / 2;
  const centreY = anchor.top + anchor.height / 2 - tip.height / 2;
  let top = centreY;
  let left = centreX;
  if (side === "right") left = anchor.right + GAP;
  else if (side === "left") left = anchor.left - tip.width - GAP;
  else {
    const above = anchor.top - tip.height - GAP;
    const below = anchor.bottom + GAP;
    const fitsBelow = below + tip.height < window.innerHeight - EDGE;
    top =
      (side === "top" && above >= EDGE) || (side === "bottom" && !fitsBelow)
        ? above
        : below;
  }
  return {
    top: Math.max(EDGE, Math.min(top, window.innerHeight - tip.height - EDGE)),
    left: Math.max(EDGE, Math.min(left, window.innerWidth - tip.width - EDGE)),
  };
};

/** Short hint on hover and keyboard focus. Never the only place for something needed. */
export const Tooltip = ({
  content,
  side = "top",
  delay = 350,
  disabled = false,
  labelOnly = false,
  children,
}: {
  content: ReactNode;
  side?: Side;
  delay?: number;
  disabled?: boolean;
  /** The tip repeats the trigger's own accessible name, so it isn't announced again. */
  labelOnly?: boolean;
  /** One element that accepts mouse and focus handlers. */
  children: ReactElement<TriggerProps>;
}) => {
  const id = useId();
  const tipRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<number>(undefined);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [position, setPosition] = useState<{ top: number; left: number }>();
  const open = Boolean(anchor) && !disabled && Boolean(content);

  const hide = () => {
    window.clearTimeout(timer.current);
    setAnchor(null);
    setPosition(undefined);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useLayoutEffect(() => {
    if (!open || !anchor || !tipRef.current) return;
    setPosition(
      placeBeside(
        anchor.getBoundingClientRect(),
        tipRef.current.getBoundingClientRect(),
        side,
      ),
    );
  }, [open, anchor, side, content]);

  useEffect(() => {
    if (!open) return;
    const close = () => {
      setAnchor(null);
      setPosition(undefined);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("scroll", close, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", close, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const own = children.props;
  return (
    <>
      {cloneElement(children, {
        "aria-describedby": open && !labelOnly ? id : own["aria-describedby"],
        onMouseEnter: (event) => {
          own.onMouseEnter?.(event);
          const target = event.currentTarget;
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setAnchor(target), delay);
        },
        onMouseLeave: (event) => {
          own.onMouseLeave?.(event);
          hide();
        },
        onFocus: (event) => {
          own.onFocus?.(event);
          if (event.currentTarget.matches(":focus-visible"))
            setAnchor(event.currentTarget);
        },
        onBlur: (event) => {
          own.onBlur?.(event);
          hide();
        },
        onMouseDown: (event) => {
          own.onMouseDown?.(event);
          hide();
        },
      })}
      {open
        ? createPortal(
            <span
              ref={tipRef}
              id={id}
              role="tooltip"
              style={position ?? { top: 0, left: 0, visibility: "hidden" }}
              className="pointer-events-none fixed z-[120] max-w-64 rounded-sm bg-gray-900 px-2 py-1 text-xs font-medium text-white"
            >
              {content}
            </span>,
            document.body,
          )
        : null}
    </>
  );
};
