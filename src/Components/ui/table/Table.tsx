import {
  CSSProperties,
  HTMLAttributes,
  ReactNode,
  TdHTMLAttributes,
  ThHTMLAttributes,
  useEffect,
  useRef,
} from "react";
import {
  ALIGN_CLASS,
  STICKY_CLASS,
  TABLE_CLASS,
  TableAlign,
  TableDensity,
  TD_CLASS,
  TD_DENSITY,
  TH_CLASS,
  TR_CLASS,
  TR_SELECTED_CLASS,
} from "./styles";

type StickySide = "left" | "right";

/** White surface around a table, its toolbar and its pagination. */
export const TableFrame = ({
  fill = false,
  className = "",
  children,
}: {
  /** Takes the height that is left and lets the table scroll inside. */
  fill?: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={`min-w-0 overflow-hidden rounded-lg border border-line bg-surface shadow-panel ${
      // On a phone the page scrolls, so a short table area never traps the thumb.
      fill ? "flex flex-col max-sm:shrink-0 sm:min-h-0" : ""
    } ${className}`}
  >
    {children}
  </div>
);

/** Scrolls a wide table and tells sticky cells which sides hide content. */
export const TableScroll = ({
  fill = false,
  className = "",
  children,
}: {
  fill?: boolean;
  className?: string;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Written to the DOM directly: scrolling must not re-render every row.
    const update = () => {
      const { scrollLeft, scrollWidth, clientWidth } = element;
      element.toggleAttribute("data-hidden-start", scrollLeft > 1);
      element.toggleAttribute(
        "data-hidden-end",
        scrollLeft + clientWidth < scrollWidth - 1,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    element.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      element.removeEventListener("scroll", update);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`group/table relative overflow-auto ${
        fill ? "sm:min-h-0 sm:flex-1" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
};

export const Table = ({
  label,
  minWidth,
  className = "",
  children,
}: {
  /** Accessible name of the table. */
  label?: string;
  /** Pixels; below this the table scrolls sideways. */
  minWidth?: number;
  className?: string;
  children: ReactNode;
}) => (
  <table
    aria-label={label}
    className={`${TABLE_CLASS} ${className}`}
    style={minWidth ? { minWidth } : undefined}
  >
    {children}
  </table>
);

export const THead = ({ children }: { children: ReactNode }) => (
  <thead>{children}</thead>
);

export const TBody = ({ children }: { children: ReactNode }) => (
  <tbody>{children}</tbody>
);

interface ThProps
  extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "align"> {
  align?: TableAlign;
  sticky?: StickySide;
  width?: number | string;
}

const cellStyle = (
  width: number | string | undefined,
  style: CSSProperties | undefined,
): CSSProperties | undefined =>
  width === undefined ? style : { width, minWidth: width, ...style };

export const Th = ({
  align = "left",
  sticky,
  width,
  className = "",
  style,
  children,
  ...rest
}: ThProps) => (
  <th
    scope="col"
    className={`${TH_CLASS} ${ALIGN_CLASS[align]} ${
      sticky ? `${STICKY_CLASS[sticky]} z-20 !bg-gray-50` : ""
    } ${className}`}
    style={cellStyle(width, style)}
    {...rest}
  >
    {children}
  </th>
);

interface TdProps
  extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "align"> {
  align?: TableAlign;
  sticky?: StickySide;
  density?: TableDensity;
}

export const Td = ({
  align = "left",
  sticky,
  density = "regular",
  className = "",
  children,
  ...rest
}: TdProps) => (
  <td
    className={`${TD_CLASS} ${TD_DENSITY[density]} ${ALIGN_CLASS[align]} ${
      sticky ? `${STICKY_CLASS[sticky]} z-[5]` : ""
    } ${className}`}
    {...rest}
  >
    {children}
  </td>
);

interface TrProps extends HTMLAttributes<HTMLTableRowElement> {
  selected?: boolean;
}

export const Tr = ({ selected, className = "", children, ...rest }: TrProps) => (
  <tr
    className={`${selected ? TR_SELECTED_CLASS : TR_CLASS} ${className}`}
    {...rest}
  >
    {children}
  </tr>
);
